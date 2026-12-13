#!/usr/bin/env python3
"""Build the Khmer PNG vocabulary and the layout manifest.

Run from the project root:
    python3 scripts/build-assets.py
"""

from __future__ import annotations

import json
import math
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "default.s" / "khmer"
FONT_R = ROOT / "scripts" / "fonts" / "Suwannaphum-Regular.ttf"
FONT_B = ROOT / "scripts" / "fonts" / "Suwannaphum-Bold.ttf"
VOCAB = json.loads((ROOT / "scripts" / "vocabulary.json").read_text(encoding="utf-8"))

SS = 4

SCREEN_W = 390
SCREEN_H = 450
MARGIN = 21
GRID_W = 348
GRID_GAP = 1.6
ROW_W = 348
ROW_H = 62

INK = (242, 233, 216, 255)
MUTED = (145, 164, 152, 255)
GOLD = (216, 179, 106, 255)
GREEN = (126, 168, 153, 255)
RED = (224, 112, 92, 255)
BLUE = (143, 182, 230, 255)
WHITE = (255, 255, 255, 255)
DARK = (8, 17, 13, 172)

MANIFEST: dict[str, dict[str, float]] = {}


def khmer_num(value: int) -> str:
    digits = "០១២៣៤៥៦៧៨៩"
    return "".join(digits[int(ch)] for ch in str(value))


def lerp(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def save(im: Image.Image, key: str, w: int, h: int, b: float = 0):
    im.save(OUT / f"{key}.png", optimize=True)
    MANIFEST[key] = {"w": w, "h": h, "b": b}


def text_image(key: str, text: str, size: float, color, font_path=FONT_R):
    px = max(1, round(size * SS))
    font = ImageFont.truetype(
        str(font_path), px, layout_engine=ImageFont.Layout.RAQM
    )
    ascent, descent = font.getmetrics()
    width = int(font.getlength(text)) + 2 * SS
    height = ascent + descent + 2 * SS
    canvas = Image.new("RGBA", (max(width, 1), max(height, 1)), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    draw.text((SS, SS + ascent), text, font=font, fill=color, anchor="ls")

    bbox = canvas.getbbox()
    if not bbox:
        raise ValueError(f"empty glyphs for {key}")
    left = max(0, bbox[0] - SS)
    top = max(0, bbox[1] - SS)
    right = min(canvas.width, bbox[2] + SS)
    bottom = min(canvas.height, bbox[3] + SS)
    crop = canvas.crop((left, top, right, bottom))

    baseline = (SS + ascent) - top
    out_w = max(1, round(crop.width / SS))
    out_h = max(1, round(crop.height / SS))
    out = crop.resize((out_w, out_h), Image.LANCZOS)
    save(out, key, out_w, out_h, round(baseline / SS, 1))


def rounded_image(key: str, w: int, h: int, radius: int, fill, outline=None, line=1):
    scale = SS
    im = Image.new("RGBA", (w * scale, h * scale), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    draw.rounded_rectangle(
        [0, 0, w * scale - 1, h * scale - 1],
        radius=radius * scale,
        fill=fill,
        outline=outline,
        width=line * scale if outline else 1,
    )
    out = im.resize((w, h), Image.LANCZOS)
    save(out, key, w, h)


def make_bg():
    sw, sh = 156, 180
    c1, c2, c3 = (26, 51, 40), (11, 23, 17), (5, 11, 8)
    px = []
    for y in range(sh):
        for x in range(sw):
            dx = x / sw - 0.5
            dy = (y / sh - 0.42) * 0.9
            d = min(1.0, math.sqrt(dx * dx + dy * dy) / 0.62)
            if d < 0.58:
                c = lerp(c1, c2, d / 0.58)
            else:
                c = lerp(c2, c3, (d - 0.58) / 0.42)
            px.append(c)
    im = Image.new("RGB", (sw, sh))
    im.putdata(px)
    out = im.resize((SCREEN_W, SCREEN_H), Image.LANCZOS)
    save(out, "bg", SCREEN_W, SCREEN_H)


def make_moon(size=48):
    scale = SS
    n = size * scale
    out = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    pix = out.load()
    cx = cy = (n - 1) / 2
    r = n / 2
    for y in range(n):
        for x in range(n):
            dx = (x - cx) / r
            dy = (y - cy) / r
            d = math.sqrt(dx * dx + dy * dy)
            if d > 1:
                continue
            base = lerp((141, 103, 39), (216, 179, 106), min(1, (1 - d) / 0.55))
            hx = (x - n * 0.38) / (n * 0.45)
            hy = (y - n * 0.34) / (n * 0.45)
            hi = max(0.0, 1.0 - math.sqrt(hx * hx + hy * hy))
            col = lerp(base, (240, 208, 138), hi * 0.75)
            pix[x, y] = (col[0], col[1], col[2], 255)
    out = out.resize((size, size), Image.LANCZOS)
    save(out, "moon", size, size)


def make_arrow(key: str, up: bool):
    scale = SS
    w, h = 12, 8
    im = Image.new("RGBA", (w * scale, h * scale), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    if up:
        pts = [(w * scale / 2, 1 * scale), (w * scale - 1 * scale, h * scale - 1 * scale), (1 * scale, h * scale - 1 * scale)]
    else:
        pts = [(1 * scale, 1 * scale), (w * scale - 1 * scale, 1 * scale), (w * scale / 2, h * scale - 1 * scale)]
    draw.polygon(pts, fill=GOLD)
    out = im.resize((w, h), Image.LANCZOS)
    save(out, key, w, h)


def make_dot(size=5):
    n = size * SS
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    draw.ellipse([0, 0, n - 1, n - 1], fill=(78, 155, 118, 255))
    out = im.resize((size, size), Image.LANCZOS)
    save(out, "dot", size, size)


def make_weekdays():
    size = 13.0
    font = ImageFont.truetype(
        str(FONT_R), round(size * SS), layout_engine=ImageFont.Layout.RAQM
    )
    ascent, descent = font.getmetrics()
    height = ascent + descent + 2 * SS
    canvas = Image.new("RGBA", (GRID_W * SS, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    col_w = GRID_W / 7
    for i, text in enumerate(VOCAB["weekdays"]):
        cx = (i + 0.5) * col_w
        draw.text((cx * SS, SS + ascent), text, font=font, fill=MUTED, anchor="ms")

    bbox = canvas.getbbox()
    if not bbox:
        raise ValueError("empty weekday strip")
    top = max(0, bbox[1] - SS)
    bottom = min(canvas.height, bbox[3] + SS)
    out = canvas.crop((0, top, canvas.width, bottom))
    out_w = GRID_W
    out_h = max(1, round(out.height / SS))
    out = out.resize((out_w, out_h), Image.LANCZOS)
    save(out, "weekdays", out_w, out_h)


def make_icon():
    im = Image.open(ROOT / "icon.png").convert("RGB")
    if im.size != (240, 240):
        im = im.resize((240, 240), Image.LANCZOS)
    im.save(ROOT / "icon.png", optimize=True)


def build_text():
    for n in range(1, 16):
        num = khmer_num(n)
        key = f"{n:02d}"
        text_image(f"ld_w{key}", num + VOCAB["status"]["waxing"], 15.0, GOLD)
        text_image(f"ld_n{key}", num + VOCAB["status"]["waning"], 15.0, GREEN)

    for event_id, event in VOCAB["events"].items():
        color = WHITE if event["type"] == "observance" else INK
        text_image(event_id, event["text"], 14.0, color)

    text_image("list_title", VOCAB["labels"]["list_title"], 26.0, GOLD, FONT_B)
    text_image("empty", VOCAB["labels"]["empty"], 14.0, INK)

    for n in range(1, 10):
        text = VOCAB["labels"]["count"].replace("{n}", khmer_num(n))
        text_image(f"count{n}", text, 12.0, MUTED)


def main():
    if not FONT_R.exists() or not FONT_B.exists():
        raise SystemExit("Suwannaphum fonts are missing from scripts/fonts")

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True, exist_ok=True)

    make_bg()
    make_moon()
    make_arrow("arrow_up", True)
    make_arrow("arrow_down", False)
    make_dot()
    make_weekdays()
    save(Image.new("RGBA", (4, 4), (0, 0, 0, 0)), "tap", 4, 4)
    rounded_image("row_bg", ROW_W, ROW_H, 8, (18, 38, 29, 160), (216, 179, 106, 31))
    rounded_image("today_bg", 64, 24, 12, (14, 32, 24, 180), (216, 179, 106, 97))

    build_text()
    make_icon()
    shutil.copyfile(ROOT / 'icon.png', OUT.parent / 'icon.png')

    lines = ["export const MANIFEST = {"]
    for key in sorted(MANIFEST):
        entry = MANIFEST[key]
        lines.append(
            f"  {key}: {{ w: {entry['w']}, h: {entry['h']}, b: {entry['b']} }},"
        )
    lines.append("}")
    (ROOT / "utils" / "khmer" / "manifest.js").write_text(
        "\n".join(lines) + "\n", encoding="utf-8"
    )

    print(f"wrote {len(MANIFEST)} images to {OUT}")
    print(f"wrote {ROOT / 'utils' / 'khmer' / 'manifest.js'}")
    print(f"wrote {ROOT / 'icon.png'}")


if __name__ == "__main__":
    main()
