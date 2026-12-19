#!/usr/bin/env python3
"""Eduvelto OG image (1200x630) — 23 Nov 2026, feature/seo-50-100-pages.

Purpose-built social-preview image for Open Graph / Twitter cards
(SEO-009: the old og:image was public/logo.png, 2729x912, 386 KB,
with no width/height tags). Navy background, white symbol +
wordmark (the old logo lockup carries the retired slogan, Phase 3.5
18 Dec 2026), current tagline, eduvelto.com in gold. No claims, no numbers.

Re-run: ~/workspace/.venv-img/bin/python scripts/build-og-image.py
Inputs: brand-assets/final/eduvelto-symbol-white-transparent.png
Output: public/og-image.jpg (quality 88).
"""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
NAVY = (10, 31, 68)
GOLD = (245, 166, 35)
WHITE = (255, 255, 255)

BN_FONT = "/usr/share/fonts/truetype/noto/NotoSansBengali-Bold.ttf"
LATIN_FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

img = Image.new("RGB", (W, H), NAVY)
draw = ImageDraw.Draw(img)

logo = Image.open(
    "../brand-assets/final/eduvelto-symbol-white-transparent.png"
).convert("RGBA")
# Symbol + wordmark, centred as one lockup (no retired slogan).
lh = 190
lw = round(lh * logo.width / logo.height)
logo = logo.resize((lw, lh), Image.LANCZOS)
f_word = ImageFont.truetype(LATIN_FONT, 92)
word = "Eduvelto"
ww = draw.textlength(word, font=f_word)
x0 = (W - (lw + 28 + ww)) / 2
img.paste(logo, (round(x0), 92), logo)
draw.text((x0 + lw + 28, 138), word, font=f_word, fill=WHITE)

tagline = "Learn Without Limits, Grow Beyond Horizons"
f_tag = ImageFont.truetype(LATIN_FONT, 40)
tw = draw.textlength(tagline, font=f_tag)
draw.text(((W - tw) / 2, 400), tagline, font=f_tag, fill=WHITE)

site = "eduvelto.com"
f_site = ImageFont.truetype(LATIN_FONT, 34)
sw = draw.textlength(site, font=f_site)
draw.text(((W - sw) / 2, 478), site, font=f_site, fill=GOLD)

# Gold bar at the bottom, as on the FB cover v3.
draw.rectangle([0, H - 10, W, H], fill=GOLD)

img.save("public/og-image.jpg", "JPEG", quality=88)
print("wrote public/og-image.jpg", img.size)
