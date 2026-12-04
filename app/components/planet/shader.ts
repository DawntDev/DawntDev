// Classic Perlin noise 3D by Stefan Gustavson (MIT), via ashima/webgl-noise.
const noise = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec3 fade(vec3 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

float cnoise(vec3 P) {
    vec3 Pi0 = floor(P);
    vec3 Pi1 = Pi0 + vec3(1.0);
    Pi0 = mod289(Pi0);
    Pi1 = mod289(Pi1);
    vec3 Pf0 = fract(P);
    vec3 Pf1 = Pf0 - vec3(1.0);
    vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
    vec4 iy = vec4(Pi0.yy, Pi1.yy);
    vec4 iz0 = Pi0.zzzz;
    vec4 iz1 = Pi1.zzzz;

    vec4 ixy = permute(permute(ix) + iy);
    vec4 ixy0 = permute(ixy + iz0);
    vec4 ixy1 = permute(ixy + iz1);

    vec4 gx0 = ixy0 * (1.0 / 7.0);
    vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
    gx0 = fract(gx0);
    vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
    vec4 sz0 = step(gz0, vec4(0.0));
    gx0 -= sz0 * (step(0.0, gx0) - 0.5);
    gy0 -= sz0 * (step(0.0, gy0) - 0.5);

    vec4 gx1 = ixy1 * (1.0 / 7.0);
    vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
    gx1 = fract(gx1);
    vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
    vec4 sz1 = step(gz1, vec4(0.0));
    gx1 -= sz1 * (step(0.0, gx1) - 0.5);
    gy1 -= sz1 * (step(0.0, gy1) - 0.5);

    vec3 g000 = vec3(gx0.x, gy0.x, gz0.x);
    vec3 g100 = vec3(gx0.y, gy0.y, gz0.y);
    vec3 g010 = vec3(gx0.z, gy0.z, gz0.z);
    vec3 g110 = vec3(gx0.w, gy0.w, gz0.w);
    vec3 g001 = vec3(gx1.x, gy1.x, gz1.x);
    vec3 g101 = vec3(gx1.y, gy1.y, gz1.y);
    vec3 g011 = vec3(gx1.z, gy1.z, gz1.z);
    vec3 g111 = vec3(gx1.w, gy1.w, gz1.w);

    vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
    g000 *= norm0.x;
    g010 *= norm0.y;
    g100 *= norm0.z;
    g110 *= norm0.w;
    vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
    g001 *= norm1.x;
    g011 *= norm1.y;
    g101 *= norm1.z;
    g111 *= norm1.w;

    float n000 = dot(g000, Pf0);
    float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
    float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
    float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
    float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
    float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
    float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
    float n111 = dot(g111, Pf1);

    vec3 fadeXyz = fade(Pf0);
    vec4 nZ = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fadeXyz.z);
    vec2 nYz = mix(nZ.xy, nZ.zw, fadeXyz.y);
    return 2.2 * mix(nYz.x, nYz.y, fadeXyz.x);
}

float fbm(vec3 p) {
    float sum = 0.0;
    float amplitude = 0.55;
    for (int i = 0; i < 3; i++) {
        sum += amplitude * cnoise(p);
        p = p * 2.03 + vec3(1.7, 9.2, 3.4);
        amplitude *= 0.5;
    }
    return sum;
}
`;

export const RIPPLES = 3;

export const vertexShader = /* glsl */ `#version 300 es
precision highp float;

#define RIPPLES ${RIPPLES}

layout(location = 0) in vec3 aPosition; // unit sphere, laid out in rows of latitude
layout(location = 1) in vec3 aTarget;   // where this dot lands on the car
layout(location = 2) in vec2 aMorph;    // x: dot is part of the car, y: when it leaves, 0..1

uniform vec2 uViewport;    // device pixels
uniform vec2 uCenter;      // planet center in device pixels, origin bottom-left
uniform float uRadius;     // planet radius in device pixels
uniform float uDotSize;    // device pixels
uniform mat3 uRotation;    // axial tilt and spin
uniform float uTime;       // seconds, runs faster while music plays
uniform float uFlow;       // slow drift of the terrain
uniform float uSeed;       // unique per song
uniform float uRelief;     // energy: terrain height
uniform float uFrequency;  // danceability and acousticness: terrain detail
uniform float uWarp;       // inverse valence: how turbulent the terrain is
uniform float uEnergy;     // how hard the beat shakes the surface
uniform float uKick;       // bounce of the surface after each beat, about -0.2..1
uniform vec3 uRippleOrigin[RIPPLES]; // where the last beats' ripples started, newest first, view space
uniform float uRippleStrength[RIPPLES];
uniform float uBeatPhase;            // 0..1 through the current beat
uniform float uMorph;                // 0 planet, 1 car
uniform mat3 uCarRotation;
uniform float uCarScale;
uniform vec4 uFade;          // xy: where the shape is solid, device pixels; zw: where it starts and finishes dissolving
uniform vec4 uHighlight;     // xyz: a point on the car, w: how far the light reaches
uniform vec2 uHighlightMode; // x: how lit, 0..1, y: mirror to the other side of the car

out float vAlpha;
out float vSize;

${noise}

const float CAMERA = 4.0; // camera distance in planet radii
const vec3 LIGHT = vec3(0.47, 0.7, 0.54);

// A ring that leaves its origin on the beat, grows in, and fades out as it spreads.
float ripple(vec3 view, vec3 origin, float age) {
    float d = acos(clamp(dot(view, origin), -1.0, 1.0)) - age * 0.5;
    float fade = max(1.0 - age / float(RIPPLES), 0.0);
    return exp(-d * d * 22.0) * smoothstep(0.0, 0.5, age) * fade * fade;
}

// Slides a point along the surface, away from a ripple's origin. Points right at the
// origin stay put, so the drop does not punch a hole in the grid.
vec3 push(vec3 p, vec3 origin, float amount) {
    float radius = length(p);
    vec3 toward = origin - p * (dot(p, origin) / (radius * radius));
    float reach = length(toward);
    if (reach < 1e-4) return p;
    return normalize(p - toward * (amount * smoothstep(0.0, 0.3, reach) / reach)) * radius;
}

void main() {
    vec3 n = aPosition;
    vec3 view = uRotation * n;
    vec3 seed = vec3(uSeed, -0.5 * uSeed, 0.25 * uSeed);

    // The song's terrain: a fixed shape per track, drifting slowly.
    vec3 q = n * uFrequency + seed;
    float warp = cnoise(q * 0.6 + vec3(0.0, 0.0, uFlow));
    float terrain = fbm(q + warp * uWarp + vec3(uFlow, 0.0, 0.0)) * uRelief;

    // Big slow waves roll across the planet all the time; the kick makes them heave,
    // and each beat sends a ripple out from its own spot.
    float swell = cnoise(n * 1.2 + seed + vec3(0.0, uTime * 0.3, 0.0));
    float roll = cnoise(n * 1.9 + vec3(uTime * 0.45, uSeed, -uTime * 0.25));
    float ring[RIPPLES];
    float rings = 0.0;
    for (int i = 0; i < RIPPLES; i++) {
        if (uRippleStrength[i] > 0.001) {
            ring[i] = ripple(view, uRippleOrigin[i], uBeatPhase + float(i)) * uRippleStrength[i];
            rings += ring[i];
        } else {
            ring[i] = 0.0;
        }
    }

    float height = terrain * 0.06
        + swell * (0.015 + 0.08 * uKick)
        + roll * 0.02 * (1.0 + uEnergy)
        + rings * (0.06 + 0.06 * uEnergy);

    // The waves also bend the rows sideways, which is what makes them read on the
    // face of the planet and not only at the rim.
    vec3 north = vec3(0.0, 1.0, 0.0) - n * n.y;
    north *= inversesqrt(max(dot(north, north), 1e-6));
    float bend = terrain * 0.05 + roll * (0.03 + 0.04 * uEnergy) + swell * 0.04 * uKick;
    vec3 local = normalize(n + north * bend) * (1.0 + height);

    vec3 p = uRotation * local;
    for (int i = 0; i < RIPPLES; i++) {
        if (ring[i] > 0.001) p = push(p, uRippleOrigin[i], ring[i] * 0.06);
    }

    // Morph into the car: every dot leaves at its own moment and arcs outward on the
    // way, so the planet unwinds into the shape instead of sliding into it.
    float flight = uMorph <= 0.0 ? 0.0 : smoothstep(aMorph.y * 0.45, aMorph.y * 0.45 + 0.55, uMorph);
    if (flight > 0.0) {
        // The car keeps the beat too, breathing a little on every kick.
        vec3 car = uCarRotation * (aTarget * uCarScale * (1.0 + uKick * 0.02));
        p = mix(p, car, flight) + view * sin(flight * 3.14159) * 0.18;
    }

    float perspective = CAMERA / (CAMERA - p.z);
    vec2 screen = uCenter + p.xy * perspective * uRadius;
    gl_Position = vec4(screen / uViewport * 2.0 - 1.0, 0.0, 1.0);

    // Halftone: crests get bigger, brighter dots; the far side stays a faint ghost.
    float lift = clamp(0.5 + terrain + roll * 0.25 + swell * uKick * 0.6 + rings * 0.9, 0.0, 1.0);
    float facing = smoothstep(-0.2, 0.3, view.z);
    // Rows crowd together toward the rim; thin them out there before they turn into moire.
    float grazing = mix(0.3, 1.0, smoothstep(0.05, 0.5, view.z));
    float lit = smoothstep(-0.5, 0.9, dot(view, normalize(LIGHT)));
    float shade = mix(0.06, 1.0, facing) * mix(0.25, 1.0, lit) * (0.2 + 0.8 * lift) * grazing;
    float weight = mix(0.7, 1.0, facing) * (0.35 + 1.0 * lift);

    // The car has no surface normals, so depth alone shades it: near dots read solid,
    // far ones sink back. Dots the car has no room for fade out as they fly.
    if (flight > 0.0) {
        float depth = smoothstep(-0.8, 0.8, p.z);
        shade = mix(shade, mix(0.2, 1.0, depth) * aMorph.x, flight);
        weight = mix(weight, 0.5 + 0.5 * depth, flight);

        // One subsystem at a time: its dots brighten, the rest of the car steps back.
        vec3 toPart = aTarget - uHighlight.xyz;
        if (uHighlightMode.y > 0.5) toPart.z = abs(aTarget.z) - abs(uHighlight.z);
        float part = (1.0 - smoothstep(uHighlight.w * 0.55, uHighlight.w, length(toPart)))
            * uHighlightMode.x * flight;
        shade = shade * mix(1.0, 0.35, uHighlightMode.x * flight) * (1.0 + 2.6 * part);
        weight *= 1.0 + 0.9 * part;
    }

    float size = uDotSize * perspective * weight;
    vSize = max(size, 1.0);
    gl_PointSize = vSize;
    // The shape dissolves as it reaches away from where it sits, so it never ends
    // on the hard edge of the canvas.
    float reach = 1.0 - smoothstep(uFade.z, uFade.w, distance(screen, uFade.xy));
    // Dots smaller than a pixel fade instead of flickering.
    vAlpha = shade * min(size, 1.0) * reach;
}`;

export const fragmentShader = /* glsl */ `#version 300 es
precision mediump float;

uniform vec3 uInk;

in float vAlpha;
in float vSize;

out vec4 fragColor;

void main() {
    // Round dot with a one pixel soft edge.
    float distance = length(gl_PointCoord - 0.5) * vSize;
    float alpha = vAlpha * clamp(vSize * 0.5 - distance + 0.5, 0.0, 1.0);
    if (alpha < 0.004) discard;
    fragColor = vec4(uInk * alpha, alpha);
}`;
