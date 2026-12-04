"""Render public/og.png, the card social networks show for a shared link.

The card is the site itself: the same frame, the same planet, the same type. It
is drawn from a running dev server so it can never drift from the real thing.

    pnpm dev
    uv run --with playwright --with pillow scripts/share-card.py

Playwright needs a browser once: `uv run --with playwright playwright install chromium`.
"""

import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

WIDTH, HEIGHT = 1200, 630
OUT = Path(__file__).resolve().parent.parent / "public" / "og.png"

# Strip the interface, keep the frame and the planet, and set the type that a
# card needs: a name big enough to read in a chat preview.
CARD = """
    for (const selector of ['header', '.mt-4', '.mt-5', '.mt-8', 'nav[aria-label=Pages]', 'main', 'footer', '[class*="origin-bottom-left"]'])
        document.querySelectorAll(selector).forEach((node) => node.remove());
    document.querySelector('canvas').style.opacity = '1';

    const card = document.createElement('div');
    card.style.cssText = 'position:fixed;inset:0;z-index:15;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:0 76px 0 620px';
    card.innerHTML = `
      <p style="margin:0 0 26px;font-family:var(--font-mono);font-size:19px;letter-spacing:0.02em;color:var(--muted)">~/about-me.md</p>
      <h1 style="margin:0;font-weight:200;font-size:92px;line-height:0.95;letter-spacing:-0.03em;color:var(--ink)">Juan&nbsp;Manuel</h1>
      <p style="margin:22px 0 0;font-size:29px;color:var(--ink)">Software Developer</p>
      <p style="margin:44px 0 0;font-family:var(--font-mono);font-size:19px;line-height:1.9;color:var(--muted)">
        Backend systems &middot; Formula SAE telemetry<br>Python &middot; TypeScript &middot; embedded
      </p>`;
    document.body.appendChild(card);
"""


def main(url: str) -> None:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        # Twice the size, then downscaled: the planet's dots are one pixel wide,
        # and supersampling is what keeps them from crawling.
        context = browser.new_context(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=2)
        context.add_init_script("try { sessionStorage.setItem('intro-seen', '1') } catch {}")
        page = context.new_page()
        page.goto(url, wait_until="networkidle")
        page.wait_for_timeout(1500)
        page.evaluate(CARD)
        page.wait_for_timeout(2500)
        shot = page.screenshot()
        browser.close()

    Image.open(io.BytesIO(shot)).resize((WIDTH, HEIGHT), Image.LANCZOS).save(OUT, optimize=True)
    print(f"{OUT.relative_to(Path.cwd())}  {WIDTH}x{HEIGHT}  {OUT.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5173/")
