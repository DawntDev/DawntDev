const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/motion-features-D5vhPEss.js","assets/jsx-runtime-CBTEnbER.js","assets/motion-B-SeAsZH.js","assets/AnimatePresence-ChuBsKGn.js","assets/get-value-transition-1ledotu4.js","assets/resolve-elements-B77bWpQo.js"])))=>i.map(i=>d[i]);
import{Q as e,R as t,X as n,_ as r,g as i,n as a,o,s,t as c}from"./jsx-runtime-CBTEnbER.js";import{n as l,t as u}from"./lib-D6tC1ZfJ.js";import{i as d,m as f,o as p,r as m}from"./errorBoundaries-meQzitJb.js";import{Qt as h,_ as g,c as _,i as v,n as y,p as b,u as x,v as S,y as C}from"./motion-B-SeAsZH.js";import{i as w,t as T}from"./AnimatePresence-ChuBsKGn.js";import{a as E,i as D,n as O,o as k,r as A,t as j}from"./theme-v_jJ12GF.js";import{t as M}from"./page-transition-lzrWBjXs.js";import{b as N,o as P}from"./schema-DKcWzVo3.js";import{c as F,i as ee,l as te,n as ne,r as I,t as re,u as ie}from"./shape-D0LJCtjE.js";var L=c(),R=e(n(),1);function ae({children:e,features:t,strict:n=!1}){let[,r]=(0,R.useState)(!z(t)),i=(0,R.useRef)(void 0);if(!z(t)){let{renderer:e,...n}=t;i.current=e,g(n)}return(0,R.useEffect)(()=>{z(t)&&t().then(({renderer:e,...t})=>{g(t),i.current=e,r(!0)})},[]),(0,L.jsx)(S.Provider,{value:{renderer:i.current,strict:n},children:e})}function z(e){return typeof e==`function`}function B({children:e,...t}){let n=(0,R.useContext)(C);t={...n,...t},t.transition=w(t.transition,n.transition),t.isStatic=h(()=>t.isStatic);let r=(0,R.useMemo)(()=>t,[JSON.stringify(t.transition),t.transformPagePoint,t.reducedMotion,t.skipAnimations,t.isValidProp]);return(0,L.jsx)(C.Provider,{value:r,children:e})}var V=`/assets/NeueMontreal-Normal-8gtBOkHq.woff2`,H=`/assets/NeueMontreal-SemiBold-glb1G6y0.woff2`;function U(){let[e,t]=(0,R.useState)(!0);return(0,R.useEffect)(()=>{document.documentElement.dataset.intro===`seen`&&t(!1);try{sessionStorage.setItem(`intro-seen`,`1`)}catch{}},[]),e?(0,L.jsxs)(`div`,{"aria-hidden":`true`,className:`intro pointer-events-none fixed inset-0 z-50 flex flex-wrap content-center justify-center gap-x-2 bg-paper px-6 text-center text-3xl text-ink`,onAnimationEnd:e=>e.target===e.currentTarget&&t(!1),children:[(0,L.jsx)(`span`,{className:`overflow-hidden`,children:(0,L.jsx)(`span`,{className:`intro-line block font-normal`,children:x.name})}),(0,L.jsx)(`span`,{className:`overflow-hidden`,children:(0,L.jsx)(`span`,{className:`intro-line intro-line-2 block font-extralight`,children:x.role})})]}):null}var W={seed:2.4,relief:.62,frequency:1.55,warp:.35,spin:.025,drift:.02,bpm:0,pulse:0,energy:0};function G(e,t=!1){if(e.status===`offline`)return W;let n=K(e.track.id),r=e.features??oe(n);return{seed:n%6e3/1e3,relief:.45+r.energy*.55,frequency:1+r.danceability*.9+(1-r.acousticness)*.3,warp:.15+(1-r.valence)*.7,spin:.02+r.tempo/200*(t?.06:.02),drift:t?.04+r.energy*.08:.02,bpm:t?r.tempo:0,pulse:t?.4+r.danceability*.6:0,energy:t?r.energy:0}}function oe(e){let t=t=>(e>>>t&255)/255;return{tempo:80+t(0)*80,energy:t(8),valence:t(16),danceability:t(24),acousticness:1-t(4),loudness:-18+t(12)*14}}function K(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}var q=(0,R.createContext)(null);function J({children:e}){let[t,n]=(0,R.useState)({status:`offline`}),[r,i]=(0,R.useState)(null),a=(0,R.useRef)(!1);(0,R.useEffect)(()=>{let e=new AbortController,t=async()=>{try{let t=await fetch(`/api/now-playing`,{signal:e.signal});if(!t.ok)return;let r=await t.json();a.current=r.status!==`offline`,n(r)}catch{}},r=()=>{!a.current&&document.visibilityState===`visible`&&t()};return t(),document.addEventListener(`visibilitychange`,r),()=>{e.abort(),document.removeEventListener(`visibilitychange`,r)}},[]);let o=t.status===`offline`?null:t.track.id,s=!!(r?.playing&&r.trackId===o),c=(0,R.useMemo)(()=>{let e=G(t,s),n=s&&r?{...r,bpm:e.bpm}:null;return{nowPlaying:t,params:e,beat:n,boost:s?.6:0,listening:s,setEmbedClock:i}},[t,r,s]);return(0,L.jsx)(q,{value:c,children:e})}function Y(){let e=(0,R.use)(q);if(!e)throw Error(`useNowPlaying must be used inside NowPlayingProvider`);return e}var se=[`light`,`dark`],X=`flex items-center gap-x-1 uppercase underline-offset-4 hover:underline`;function ce(){let[e,t]=(0,R.useState)(null),[n,r]=(0,R.useState)(null);return(0,R.useEffect)(()=>{let e=document.documentElement,n=()=>{t(e.classList.contains(`dark`)?`dark`:`light`),r(A())};n();let i=new MutationObserver(n);i.observe(e,{attributeFilter:[`class`,`data-motion`]});let a=window.matchMedia(`(prefers-color-scheme: dark)`),o=()=>{D()||j(a.matches?`dark`:`light`,{persist:!1})};return a.addEventListener(`change`,o),()=>{i.disconnect(),a.removeEventListener(`change`,o)}},[]),{theme:e,paused:n}}function le({className:e}){let{theme:t,paused:n}=ce();return(0,L.jsxs)(`div`,{className:e,children:[(0,L.jsx)(`div`,{role:`group`,"aria-label":`Color theme`,className:`flex gap-x-4`,children:se.map(e=>(0,L.jsx)(`button`,{type:`button`,onClick:()=>j(e),"aria-pressed":t?t===e:void 0,className:`${X} ${e===`light`?`before:content-['■'] dark:before:content-['□']`:`before:content-['□'] dark:before:content-['■']`}`,children:e},e))}),(0,L.jsx)(`button`,{type:`button`,onClick:()=>E(!A()),"aria-pressed":n===null?void 0:!n,className:`${X} before:content-['■'] motion-paused:before:content-['□']`,children:`motion`})]})}function ue({className:e=``}){let{theme:t,paused:n}=ce();return(0,L.jsxs)(`div`,{className:`flex shrink-0 items-center gap-3 font-mono text-[11px] text-muted ${e}`,children:[(0,L.jsxs)(`button`,{type:`button`,onClick:()=>{let e=document.documentElement.classList.contains(`dark`);j(e?`light`:`dark`)},"aria-label":t?`Switch to ${t===`dark`?`light`:`dark`} theme`:`Toggle color theme`,className:`${X} min-h-10 px-1 transition-colors hover:text-ink before:content-['□'] dark:before:content-['■']`,children:[(0,L.jsx)(`span`,{className:`dark:hidden`,children:`light`}),(0,L.jsx)(`span`,{className:`hidden dark:inline`,children:`dark`})]}),(0,L.jsx)(`button`,{type:`button`,onClick:()=>E(!A()),"aria-pressed":n===null?void 0:!n,className:`${X} min-h-10 px-1 transition-colors hover:text-ink before:content-['■'] motion-paused:before:content-['□']`,children:`motion`})]})}function de({className:e}){let{pathname:t}=i();return(0,L.jsx)(`nav`,{"aria-label":`Pages`,className:e,children:(0,L.jsx)(`ul`,{translate:`no`,className:`grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[13px] sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2 md:flex-col md:text-sm`,children:_.map(e=>{let n=t===e.to||(e.holds?.includes(t)??!1);return(0,L.jsx)(`li`,{children:(0,L.jsxs)(u,{to:e.to,prefetch:`intent`,"aria-current":n?`page`:void 0,className:`relative block py-1 pl-[2ch] text-muted transition-colors duration-150 hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink md:py-0`,children:[n?(0,L.jsx)(b.span,{layoutId:`file-cursor`,transition:v,"aria-hidden":`true`,className:`absolute left-0`,children:`>`}):null,e.label]})},e.to)})})})}var Z=null;function fe(){return Z??=new Promise((e,t)=>{window.onSpotifyIframeApiReady=e;let n=document.createElement(`script`);n.src=`https://open.spotify.com/embed/iframe-api/v1`,n.async=!0,n.onerror=()=>{Z=null,n.remove(),t(Error(`Could not load the Spotify player.`))},document.body.append(n)}),Z}var pe=[.23,1,.32,1];function me(){let{nowPlaying:e,listening:t,setEmbedClock:n}=Y(),[r,i]=(0,R.useState)(!1),[a,o]=(0,R.useState)(null),s=(0,R.useRef)(null),c=(0,R.useRef)(null),l=(0,R.useRef)(null),u=(0,R.useRef)(null),d=e.status===`offline`?null:e.track,f=d?.id??null;(0,R.useEffect)(()=>{l.current=f},[f]),(0,R.useEffect)(()=>{if(!r||!f)return;let e=`spotify:track:${f}`;if(c.current){u.current!==f&&(c.current.loadUri(e),u.current=f),c.current.play();return}let t=!1;return fe().then(r=>{if(t||!s.current)return;let i=document.createElement(`div`);s.current.replaceChildren(i),r.createController(i,{uri:e,width:`100%`,height:80},e=>{if(t)return e.destroy();c.current=e,u.current=f,e.addListener(`ready`,()=>e.play()),e.addListener(`playback_update`,({data:e})=>{n({trackId:l.current??``,playing:!e.isPaused&&!e.isBuffering,positionMs:e.position,at:performance.now()})})})}).catch(e=>o(e.message)),()=>{t=!0}},[r,f,n]),(0,R.useEffect)(()=>()=>c.current?.destroy(),[]),(0,R.useEffect)(()=>{f||(c.current?.destroy(),c.current=null,u.current=null,i(!1))},[f]);let p=()=>{c.current?.pause(),i(!1)};return(0,R.useEffect)(()=>{if(!r)return;let e=e=>{e.key===`Escape`&&(c.current?.pause(),i(!1))};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[r]),d?(0,L.jsxs)(`div`,{className:`static flex min-w-0 items-center md:relative`,children:[(0,L.jsx)(T,{mode:`wait`,initial:!1,children:(0,L.jsxs)(b.button,{type:`button`,onClick:()=>r?p():i(!0),"aria-expanded":r,"aria-controls":`spotify-player`,"aria-label":r?`Close Spotify player: ${d.name}`:`Play ${d.name} by ${d.artists.join(`, `)}`,className:`-my-1.5 flex min-w-0 items-center gap-2 py-1.5 text-left underline-offset-4 transition-transform duration-150 ease-out hover:underline active:scale-[0.98] md:my-0 md:py-0`,initial:{opacity:0,transform:`translateY(4px)`},animate:{opacity:1,transform:`translateY(0px)`},exit:{opacity:0,transform:`translateY(-4px)`},transition:{duration:.2,ease:pe},children:[(0,L.jsx)(N,{"aria-hidden":!0,className:t?`shrink-0 text-spotify`:`shrink-0`}),(0,L.jsx)(he,{active:t}),(0,L.jsx)(`span`,{className:`hidden shrink-0 text-muted sm:inline`,children:`On repeat`}),(0,L.jsxs)(`span`,{className:`truncate`,children:[(0,L.jsx)(`span`,{className:`font-semibold`,children:d.name}),` `,(0,L.jsx)(`span`,{className:`text-muted`,children:d.artists.join(`, `)})]})]},d.id)}),(0,L.jsx)(b.div,{id:`spotify-player`,role:`dialog`,"aria-label":`Spotify player: ${d.name}`,inert:!r,className:`absolute inset-x-0 bottom-full mb-3 origin-bottom md:inset-x-auto md:left-0 md:w-[min(22rem,calc(100vw-2*var(--spacing-gutter)))] md:origin-bottom-left`,initial:!1,animate:r?{opacity:1,transform:`scale(1)`}:{opacity:0,transform:`scale(0.96)`},transition:{duration:r?.2:.15,ease:pe},style:{pointerEvents:r?`auto`:`none`},children:a?(0,L.jsxs)(`p`,{className:`border border-line bg-paper p-3`,children:[a,` `,(0,L.jsx)(`a`,{className:`underline`,href:d.url,target:`_blank`,rel:`noreferrer`,children:`Open in Spotify`})]}):(0,L.jsx)(`div`,{ref:s,className:`h-20 overflow-hidden rounded-xl bg-ink/5`})})]}):null}function he({active:e}){return(0,L.jsxs)(`span`,{"aria-hidden":!0,"data-active":e,className:`equalizer flex h-2.5 shrink-0 items-end gap-px`,children:[(0,L.jsx)(`span`,{}),(0,L.jsx)(`span`,{}),(0,L.jsx)(`span`,{})]})}var ge=`#version 300 es
precision highp float;

#define RIPPLES 3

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
}`,_e=`#version 300 es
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
}`,ve=2,ye=.24,be=.2,xe=.68,Q=[.64,1.27],Se=[.7,1.4],Ce=12,we=6.5,Te=2.4,Ee=.38,De=.62,Oe={x:.42,y:.42,scale:.72},ke={x:.46,y:.42,scale:.95},Ae=.95,je=1.05,$=.3,Me=1.3,Ne=49,Pe=7.7,Fe=.1,Ie=200,Le=Object.keys(W),Re=[`uViewport`,`uCenter`,`uRadius`,`uDotSize`,`uRotation`,`uTime`,`uFlow`,`uSeed`,`uRelief`,`uFrequency`,`uWarp`,`uEnergy`,`uKick`,`uRippleOrigin`,`uRippleStrength`,`uBeatPhase`,`uMorph`,`uCarRotation`,`uCarScale`,`uFade`,`uHighlight`,`uHighlightMode`,`uInk`];function ze({params:e,beat:t,boost:n,className:r}){let i=(0,R.useRef)(null),a=(0,R.useRef)({params:e,beat:t,boost:n}),o=(0,R.useRef)(()=>{});return(0,R.useEffect)(()=>{a.current={params:e,beat:t,boost:n},o.current()},[e,t,n]),(0,R.useEffect)(()=>{let e=i.current;if(!e)return;let t=!1,n=()=>{},r=requestAnimationFrame(()=>{if(t)return;let r=e.getContext(`webgl2`,{alpha:!0,antialias:!1,premultipliedAlpha:!0,powerPreference:`low-power`,failIfMajorPerformanceCaveat:!0});if(!r)return;let i=Ye(r);if(!i)return;r.useProgram(i),r.clearColor(0,0,0,0),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA);let s=Object.fromEntries(Re.map(e=>[e,r.getUniformLocation(i,e)])),c=r.createVertexArray(),l=r.createBuffer(),u=r.createBuffer(),d=r.createBuffer();r.bindVertexArray(c);for(let[e,t,n]of[[0,3,l],[1,3,u],[2,2,d]])r.bindBuffer(r.ARRAY_BUFFER,n),r.enableVertexAttribArray(e),r.vertexAttribPointer(e,t,r.FLOAT,!1,0,0);let f=0,p=0,m=new Float32Array,h=null,g={radius:1,height:1},_=new DOMRect,v=Math.min(window.devicePixelRatio||1,ve),y=window.matchMedia(`(prefers-reduced-motion: reduce)`),b={...a.current.params},x={position:null,phase:0,beat:-1},S={position:0,velocity:0,push:0,pushAge:1/0},C=new Float32Array(9),w=new Float32Array(3),T=Je(),E=0,D=0,O=.8,k=.6,j=0,M=0,N=0,P=new Float32Array([0,0,0,1]),F=0,L=0,R=()=>{let{width:t,height:n}=e;if(t===0||n===0)return;let i=Math.min(t,n),a=i*xe,o=Be(re(),i,v,a,_,g),c=i*ye+(o.x-i*ye)*M,l=i*be+(o.y-i*be)*M;r.viewport(0,0,t,n),r.clear(r.COLOR_BUFFER_BIT),r.uniform2f(s.uViewport,t,n),r.uniform2f(s.uCenter,c,l),r.uniform1f(s.uRadius,a),r.uniform1f(s.uDotSize,Te*v),r.uniformMatrix3fv(s.uRotation,!1,Ke(O)),r.uniform1f(s.uTime,E),r.uniform1f(s.uFlow,D),r.uniform1f(s.uSeed,b.seed),r.uniform1f(s.uRelief,b.relief),r.uniform1f(s.uFrequency,b.frequency),r.uniform1f(s.uWarp,b.warp),r.uniform1f(s.uEnergy,b.energy),r.uniform1f(s.uKick,S.position),r.uniform3fv(s.uRippleOrigin,C),r.uniform1fv(s.uRippleStrength,w),r.uniform1f(s.uBeatPhase,x.phase),r.uniform1f(s.uMorph,M),r.uniformMatrix3fv(s.uCarRotation,!1,Ke(k,$,0)),r.uniform1f(s.uCarScale,o.scale),r.uniform4f(s.uFade,o.x*M,o.y*M,i*(Q[0]+(Se[0]-Q[0])*M),i*(Q[1]+(Se[1]-Q[1])*M)),r.uniform4fv(s.uHighlight,P),r.uniform2f(s.uHighlightMode,L,F),r.uniform3fv(s.uInk,T);let u=M>.5?`car`:`planet`;e.dataset.shape!==u&&(e.dataset.shape=u),r.drawArrays(r.POINTS,0,p)},ae=(e,t)=>{let{params:n,beat:r,boost:i}=a.current,o=1-Math.exp(-e*1.4);for(let e of Le)b[e]+=(n[e]-b[e])*o;let s=Ue(r,t),c=s===null||x.position===null?1/0:s-x.position;Math.abs(c)<2?x.position+=e*r.bpm/60+c*Math.min(1,e*1.5):x.position=s;let l=x.position;if(l===null){for(let t=0;t<3;t++)w[t]*=Math.exp(-e*2);x.beat=-1}else{let e=Math.floor(l);if(x.phase=l-e,e!==x.beat){let t=e%4==0?1:.6,n=Math.min(1,b.pulse*(1+i))*t;S.push=n,S.pushAge=0,C.copyWithin(3,0,6),w.copyWithin(1,0,2),We(e+b.seed,C),w[0]=n,x.beat=e}}let u=Math.ceil(e*240);for(let t=0;t<u;t++){let t=e/u,n=S.pushAge<Fe?S.push*Ie*Math.sin(Math.PI*S.pushAge/Fe):0;S.pushAge+=t,S.velocity+=(n-Ne*S.position-Pe*S.velocity)*t,S.position+=S.velocity*t}E+=e*(.4+b.energy*.6),D+=e*b.drift,O+=e*b.spin,j+=ie(),k+=e*(.14+j),j*=Math.exp(-e*2.4);let d=ne();d&&(P.set(d.anchor),P[3]=d.radius,F=+!!d.mirror),L+=(+!!d-L)*(1-Math.exp(-e*6));let f=e/Me;M=N>M?Math.min(N,M+f):Math.max(N,M-f)},z=0,B=performance.now(),V=e=>{z=requestAnimationFrame(V),!(e-B<(b.bpm>0||M!==N?0:40))&&(ae(Math.min((e-B)/1e3,.1),e),B=e,R())},H=()=>y.matches||A(),U=()=>{cancelAnimationFrame(z),document.visibilityState!==`hidden`&&(H()?(Object.assign(b,a.current.params),S.position=S.velocity=0,S.pushAge=1/0,w.fill(0),M=N,R()):(B=performance.now(),z=requestAnimationFrame(V)))};o.current=()=>{H()&&U()};let W=()=>{let e=new Float32Array(p*3),t=new Float32Array(p*2),n=h?h.length/3:0,i=new Uint32Array(p);for(let e=0;e<p;e++)i[e]=e;let a=2654435769;for(let e=p-1;e>0;e--){a=Math.imul(a,1664525)+1013904223>>>0;let t=a%(e+1);[i[e],i[t]]=[i[t],i[e]]}for(let r=0;r<p;r++){let o=i[r];if(n===0)e.set(m.subarray(o*3,o*3+3),o*3);else{let t=r%n*3;e[o*3]=h[t],e[o*3+1]=h[t+1],e[o*3+2]=h[t+2]}t[o*2]=+(r<n),a=Math.imul(a,1664525)+1013904223>>>0,t[o*2+1]=(a>>>8)/16777215}r.bindBuffer(r.ARRAY_BUFFER,u),r.bufferData(r.ARRAY_BUFFER,e,r.STATIC_DRAW),r.bindBuffer(r.ARRAY_BUFFER,d),r.bufferData(r.ARRAY_BUFFER,t,r.STATIC_DRAW)},G=()=>{if(I()===`planet`){N=0,U();return}if(h){N=1,U();return}ee().then(e=>{h=e,g=Ve(e),W(),N=+(I()===`car`),U()},()=>{})},oe=te(G),K=new ResizeObserver(()=>{_=e.getBoundingClientRect();let{width:t,height:n}=_;if(t===0||n===0)return;v=Math.min(window.devicePixelRatio||1,ve),e.width=Math.round(t*v),e.height=Math.round(n*v);let i=Math.min(t,n)*xe,a=Math.max(40,Math.min(240,Math.round(Math.PI*i/Ce)));a!==f&&(f=a,m=He(f,2*Math.PI*i/we),p=m.length/3,r.bindBuffer(r.ARRAY_BUFFER,l),r.bufferData(r.ARRAY_BUFFER,m,r.STATIC_DRAW),W()),R()});K.observe(e);let q=new MutationObserver(()=>{T=Je(),U()});q.observe(document.documentElement,{attributeFilter:[`class`,`data-motion`]}),y.addEventListener(`change`,U),document.addEventListener(`visibilitychange`,U);let J=e=>{e.preventDefault(),cancelAnimationFrame(z)};e.addEventListener(`webglcontextlost`,J),G(),U(),n=()=>{cancelAnimationFrame(z),o.current=()=>{},K.disconnect(),q.disconnect(),oe(),y.removeEventListener(`change`,U),document.removeEventListener(`visibilitychange`,U),e.removeEventListener(`webglcontextlost`,J),r.deleteBuffer(l),r.deleteBuffer(u),r.deleteBuffer(d),r.deleteVertexArray(c),r.deleteProgram(i)}});return()=>{t=!0,cancelAnimationFrame(r),n()}},[]),(0,L.jsx)(`canvas`,{ref:i,"aria-hidden":`true`,className:r})}function Be(e,t,n,r,i,a){let o=i.width>i.height?Oe:ke;if(!e)return{x:t*o.x,y:t*o.y,scale:o.scale};let s=Math.min(e.width/a.radius,e.height/a.height)*n;return{x:(e.x+e.width/2-i.left)*n,y:(i.bottom-e.y-e.height/2)*n,scale:s*Ae/(2*je*r)}}function Ve(e){let t=0,n=0,r=0;for(let i=0;i<e.length;i+=3)t=Math.max(t,Math.abs(e[i])),n=Math.max(n,Math.hypot(e[i],e[i+2])),r=Math.max(r,Math.abs(e[i+1]));return{radius:t,height:r*Math.cos($)+n*Math.abs(Math.sin($))}}function He(e,t){let n=[];for(let r=0;r<e;r++){let i=((r+.5)/e-.5)*Math.PI,a=Math.cos(i),o=Math.max(3,Math.round(t*a)),s=r%2*.5;for(let e=0;e<o;e++){let t=(e+s)/o*Math.PI*2;n.push(a*Math.cos(t),Math.sin(i),a*Math.sin(t))}}return new Float32Array(n)}function Ue(e,t){if(!e?.playing||e.bpm<=0)return null;let n=e.positionMs+(t-e.at);return Math.max(0,n)/(6e4/e.bpm)}function We(e,t){let n=t=>Ge(Math.sin(e*12.9898+t*78.233)*43758.5453),r=n(1)*.8,i=n(2)*.8,a=Math.hypot(r,i);a>.85&&(r*=.85/a,i*=.85/a),t[0]=r,t[1]=i,t[2]=Math.sqrt(1-r*r-i*i)}function Ge(e){return e-Math.floor(e)}function Ke(e,t=Ee,n=De){let r=Math.cos(n),i=Math.sin(n),a=Math.cos(t),o=Math.sin(t),s=Math.cos(e),c=Math.sin(e),l=[r,i,0,-i,r,0,0,0,1],u=[1,0,0,0,a,o,0,-o,a],d=[s,0,-c,0,1,0,c,0,s];return new Float32Array(qe(qe(l,u),d))}function qe(e,t){let n=Array(9);for(let r=0;r<3;r++)for(let i=0;i<3;i++)n[r*3+i]=e[i]*t[r*3]+e[3+i]*t[r*3+1]+e[6+i]*t[r*3+2];return n}function Je(){return document.documentElement.classList.contains(`dark`)?[242/255,242/255,242/255]:[10/255,10/255,10/255]}function Ye(e){let t=(t,n)=>{let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(console.error(e.getShaderInfoLog(r)),e.deleteShader(r),null)},n=t(e.VERTEX_SHADER,ge),r=t(e.FRAGMENT_SHADER,_e);if(!n||!r)return null;let i=e.createProgram();return e.attachShader(i,n),e.attachShader(i,r),e.linkProgram(i),e.deleteShader(n),e.deleteShader(r),e.getProgramParameter(i,e.LINK_STATUS)?i:(console.error(e.getProgramInfoLog(i)),null)}var Xe=22;function Ze({command:e}){let[t,n]=(0,R.useState)(e),r=(0,R.useRef)(e);(0,R.useEffect)(()=>{let t=e=>{r.current=e,n(e)};if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){t(e);return}let i=window.setInterval(()=>{let n=r.current;if(n===e)return window.clearInterval(i);let a=Qe(n,e);t(n.length>a?n.slice(0,Math.max(a,n.length-2)):e.slice(0,n.length+1))},Xe);return()=>window.clearInterval(i)},[e]);let[i=``,...a]=t.split(` `);return(0,L.jsxs)(`p`,{"aria-hidden":`true`,translate:`no`,className:`flex items-baseline gap-2 font-mono text-xs md:text-sm`,children:[(0,L.jsx)(`span`,{className:`text-muted`,children:`▶`}),(0,L.jsxs)(`span`,{children:[(0,L.jsx)(`span`,{className:`font-semibold`,children:i}),a.length>0?` ${a.join(` `)}`:null,(0,L.jsx)(`span`,{className:`ml-0.5 inline-block h-[1em] w-[0.6ch] translate-y-[0.15em] animate-caret bg-ink`})]})]})}function Qe(e,t){let n=0;for(;n<e.length&&n<t.length&&e[n]===t[n];)n++;return n}var $e=`a[href='/motorsports'], a[href$='#unam-motorsports-daq']`;function et({command:e,children:t}){let{pathname:n,hash:r}=i(),a=n===`/`;return(0,R.useEffect)(()=>{F(n===`/motorsports`||n===`/projects`&&r===`#unam-motorsports-daq`?`car`:`planet`)},[n,r]),(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(tt,{}),(0,L.jsxs)(`div`,{onClickCapture:e=>{e.target?.closest?.($e)&&F(`car`)},onPointerOverCapture:e=>{e.target?.closest?.($e)&&ee().catch(()=>{})},className:`relative flex min-h-dvh flex-col p-frame`,children:[(0,L.jsx)(`a`,{href:`#content`,className:`sr-only focus:not-sr-only focus:absolute focus:top-frame focus:left-frame focus:z-30`,children:`Skip to content`}),(0,L.jsxs)(`header`,{className:`relative z-10 flex items-start justify-between gap-4`,children:[(0,L.jsxs)(`div`,{children:[a?(0,L.jsx)(`h1`,{className:`-ml-[0.06em] text-[1.875rem] leading-none font-extralight tracking-tight md:text-4xl xl:text-6xl`,children:x.name}):(0,L.jsx)(u,{to:`/`,className:`-ml-[0.06em] block text-[1.875rem] leading-none font-extralight tracking-tight md:text-4xl xl:text-6xl`,children:x.name}),(0,L.jsx)(`p`,{className:`mt-1.5 text-xs text-muted md:mt-2 md:text-ink`,children:x.role})]}),(0,L.jsx)(ue,{className:`-mt-1.5 md:hidden`})]}),(0,L.jsx)(`div`,{className:`relative z-10 mt-4 md:mt-8`,children:(0,L.jsx)(Ze,{command:e})}),(0,L.jsxs)(`div`,{className:`relative z-10 mt-5 grid flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-7 md:mt-8 md:grid-cols-[11rem_minmax(0,1fr)] md:grid-rows-none md:gap-10 lg:grid-cols-[14rem_minmax(0,1fr)]`,children:[(0,L.jsx)(de,{className:`min-w-0 self-start border-y border-line py-2.5 md:border-0 md:py-0`}),(0,L.jsx)(`main`,{id:`content`,className:`min-w-0 pb-4 md:pb-8`,children:(0,L.jsx)(M,{children:t},n)})]}),(0,L.jsxs)(`footer`,{className:`relative z-10 mt-12 flex items-center gap-3 border-t border-line pt-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-xs md:fixed md:inset-x-gutter md:bottom-0 md:z-30 md:mt-0 md:h-gutter md:gap-4 md:border-0 md:p-0`,children:[(0,L.jsxs)(`p`,{suppressHydrationWarning:!0,className:`shrink-0 font-semibold text-muted`,children:[`© DawntDev `,new Date().getFullYear()]}),(0,L.jsx)(me,{})]})]}),(0,L.jsx)(`div`,{"aria-hidden":`true`,className:`pointer-events-none fixed inset-0 z-20 border-(length:--spacing-gutter) border-paper`}),(0,L.jsx)(`div`,{"aria-hidden":`true`,className:`pointer-events-none fixed inset-gutter z-20 border border-ink`}),(0,L.jsx)(le,{className:`fixed bottom-gutter left-gutter z-30 hidden origin-bottom-left -rotate-90 gap-x-8 text-xs whitespace-nowrap md:flex`})]})}function tt(){let{params:e,beat:t,boost:n}=Y();return(0,L.jsx)(ze,{params:e,beat:t,boost:n,className:`pointer-events-none fixed inset-x-gutter bottom-gutter z-0 h-[min(96vw,50vh)] w-[min(96vw,50vh)] opacity-28 transition-opacity duration-700 ease-out data-[shape=car]:opacity-32 md:h-[min(66vw,94vh)] md:w-[calc(100vw-var(--spacing-frame))] md:opacity-65 md:data-[shape=car]:opacity-85`})}var nt=()=>!1,rt=()=>[{rel:`icon`,href:`/favicon.ico`,sizes:`48x48`},{rel:`icon`,href:`/icon.svg`,type:`image/svg+xml`},{rel:`apple-touch-icon`,href:`/apple-touch-icon.png`},{rel:`alternate`,type:`text/plain`,href:`/llms.txt`,title:`LLM summary`},{rel:`preload`,href:V,as:`font`,type:`font/woff2`,crossOrigin:`anonymous`},{rel:`preload`,href:H,as:`font`,type:`font/woff2`,crossOrigin:`anonymous`}];function it({children:e}){return(0,L.jsxs)(`html`,{lang:`en`,suppressHydrationWarning:!0,children:[(0,L.jsxs)(`head`,{children:[(0,L.jsx)(`meta`,{charSet:`utf-8`}),(0,L.jsx)(`meta`,{name:`viewport`,content:`width=device-width, initial-scale=1`}),(0,L.jsx)(`meta`,{name:`color-scheme`,content:`light dark`}),(0,L.jsx)(`meta`,{name:`theme-color`,media:`(prefers-color-scheme: light)`,content:`#fafafa`}),(0,L.jsx)(`meta`,{name:`theme-color`,media:`(prefers-color-scheme: dark)`,content:`#0a0a0a`}),(0,L.jsx)(`script`,{dangerouslySetInnerHTML:{__html:O}}),(0,L.jsx)(d,{}),(0,L.jsx)(m,{})]}),(0,L.jsxs)(`body`,{children:[e,(0,L.jsx)(l,{}),(0,L.jsx)(p,{})]})]})}var at=()=>new Promise(e=>{let t=[`pointerdown`,`pointermove`,`keydown`,`touchstart`,`focusin`],n=()=>{for(let e of t)window.removeEventListener(e,n,!0);f(()=>import(`./motion-features-D5vhPEss.js`).then(t=>e(t.default)),__vite__mapDeps([0,1,2,3,4,5]))};for(let e of t)window.addEventListener(e,n,{capture:!0,passive:!0,once:!0})}),ot=o(function({loaderData:e}){let{pathname:t}=i(),n=(0,R.useSyncExternalStore)(k,A,()=>!1),o=r().map(e=>e.handle).findLast(e=>e?.command),s=typeof o?.command==`function`?o.command(t):o?.command??`ls`;return(0,L.jsx)(ae,{features:at,strict:!0,children:(0,L.jsx)(B,{reducedMotion:n?`always`:`user`,transition:{duration:.24,ease:y},children:(0,L.jsxs)(J,{children:[(0,L.jsx)(`script`,{type:`application/ld+json`,dangerouslySetInnerHTML:{__html:JSON.stringify(P(e.origin)).replace(/</g,`\\u003c`)}}),(0,L.jsx)(U,{}),(0,L.jsx)(et,{command:s,children:(0,L.jsx)(a,{})})]})})})}),st=s(function({error:e}){let n=`Something broke`,r=`An unexpected error occurred. Reloading the page usually helps.`;return t(e)&&(n=`${e.status}`,r=e.statusText||r),(0,L.jsxs)(`main`,{className:`mx-auto max-w-3xl p-frame font-mono text-sm`,children:[(0,L.jsx)(`h1`,{className:`text-2xl`,children:n}),(0,L.jsx)(`p`,{className:`mt-4 text-muted`,children:r}),(0,L.jsx)(`a`,{href:`/`,className:`mt-6 inline-block underline`,children:`cd ~`}),null]})});export{st as ErrorBoundary,it as Layout,ot as default,rt as links,nt as shouldRevalidate};