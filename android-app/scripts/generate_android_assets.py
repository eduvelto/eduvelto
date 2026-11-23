#!/usr/bin/env python3
"""Generate Eduvelto Android launcher icons + splash screens from the
approved emblem (eduvelto-app-icon-512.png, navy #0A1F44 + gold).

Replaces ALL Capacitor default (teal) assets:
- mipmap-*/ic_launcher.png (legacy square icon)
- mipmap-*/ic_launcher_round.png (circular icon)
- mipmap-*/ic_launcher_foreground.png (adaptive-icon foreground: emblem
  on transparent, 72dp safe zone of the 108dp canvas)
- drawable*/splash.png (navy background, emblem centred)
- drawable-v24/ic_launcher_foreground.xml -> plain navy square (unused
  by the adaptive icon, which references @mipmap; replaced so no teal
  vector survives anywhere)
- values/colors.xml ic_launcher_background -> #0A1F44

Source of truth: brand-assets/final/eduvelto-app-icon-512.png (approved
emblem). NEVER the old green logo-mark.
"""
import os
from PIL import Image, ImageDraw, ImageOps

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # android-app/
RES = os.path.join(APP, "android", "app", "src", "main", "res")
SRC = "/home/hatch/workspace/eduorbit/brand-assets/final/eduvelto-app-icon-512.png"
NAVY = (10, 31, 68, 255)  # #0A1F44

emblem = Image.open(SRC).convert("RGBA")

# --- launcher icons -------------------------------------------------------
# densities: (folder suffix, px size)
DENSITIES = [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]
for suffix, size in DENSITIES:
    d = os.path.join(RES, f"mipmap-{suffix}")
    # legacy square icon: emblem scaled to fill the canvas (source already
    # has its own padding; keep full-bleed like the PWA icon)
    emblem.resize((size, size), Image.LANCZOS).save(os.path.join(d, "ic_launcher.png"))
    # round icon: circular crop of the emblem
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size, size), fill=255)
    circ = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    circ.paste(emblem.resize((size, size), Image.LANCZOS), (0, 0), mask)
    circ.save(os.path.join(d, "ic_launcher_round.png"))
    # adaptive foreground: 108dp canvas, emblem inside the 72dp safe zone
    # (canvas px = size * 108/48 at this density)
    canvas = int(size * 108 / 48)
    safe = int(size * 72 / 48)
    fg = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    fg.paste(emblem.resize((safe, safe), Image.LANCZOS),
             ((canvas - safe) // 2, (canvas - safe) // 2))
    fg.save(os.path.join(d, "ic_launcher_foreground.png"))

# --- splash screens --------------------------------------------------------
# (folder, width, height) — Capacitor template sizes
SPLASHES = [
    ("drawable-land-mdpi", 480, 320), ("drawable-land-hdpi", 800, 480),
    ("drawable-land-xhdpi", 1280, 720), ("drawable-land-xxhdpi", 1600, 960),
    ("drawable-land-xxxhdpi", 1920, 1280),
    ("drawable-port-mdpi", 320, 480), ("drawable-port-hdpi", 480, 800),
    ("drawable-port-xhdpi", 720, 1280), ("drawable-port-xxhdpi", 960, 1600),
    ("drawable-port-xxxhdpi", 1280, 1920),
    ("drawable", 480, 320),
]
for folder, w, h in SPLASHES:
    img = Image.new("RGBA", (w, h), NAVY)
    side = int(min(w, h) * 0.5)
    img.paste(emblem.resize((side, side), Image.LANCZOS),
              ((w - side) // 2, (h - side) // 2))
    img.convert("RGB").save(os.path.join(RES, folder, "splash.png"))

# --- background colour + stray vector --------------------------------------
colors_path = os.path.join(RES, "values", "ic_launcher_background.xml")
colors = open(colors_path).read()
import re
colors = re.sub(r'(<color name="ic_launcher_background">)#?[0-9A-Fa-f]{6,8}(</color>)',
                r'\g<1>#0A1F44\g<2>', colors)
open(colors_path, "w").write(colors)

vector_path = os.path.join(RES, "drawable-v24", "ic_launcher_foreground.xml")
open(vector_path, "w").write(
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<vector xmlns:android="http://schemas.android.com/apk/res/android"\n'
    '    android:width="108dp" android:height="108dp"\n'
    '    android:viewportWidth="108" android:viewportHeight="108">\n'
    '    <path android:fillColor="#0A1F44" android:pathData="M0,0h108v108H0z"/>\n'
    '</vector>\n')

print("icons + splash generated from", SRC)
