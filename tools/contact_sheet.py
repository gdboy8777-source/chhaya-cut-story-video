#!/usr/bin/env python3
"""Packs build/stills/*.jpg into labelled contact sheets (3 x 4 per sheet) → build/sheets/sheet_XX.jpg"""
import glob, os
from PIL import Image, ImageDraw
files = sorted(glob.glob("build/stills/f_*.jpg"))
os.makedirs("build/sheets", exist_ok=True)
per = 12
for k in range(0, len(files), per):
    grp = files[k:k + per]
    W, H = 640, 360
    sheet = Image.new("RGB", (W * 3, H * 4), (20, 14, 28))
    for i, fn in enumerate(grp):
        im = Image.open(fn).convert("RGB").resize((W, H))
        d = ImageDraw.Draw(im)
        fr = int(os.path.basename(fn)[2:7])
        d.rectangle([0, 0, 230, 34], fill=(0, 0, 0))
        d.text((8, 8), f"frame {fr}  ({fr/30:.1f}s)", fill=(255, 255, 255))
        sheet.paste(im, ((i % 3) * W, (i // 3) * H))
    sheet.save(f"build/sheets/sheet_{k // per:02d}.jpg", quality=80)
print("sheets:", len(files) // per + 1)
