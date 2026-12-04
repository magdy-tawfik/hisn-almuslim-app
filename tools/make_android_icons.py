#!/usr/bin/env python3
"""يبني أيقونات أندرويد (launcher / round / adaptive foreground) وصورة الإشعار
وشاشات البداية من نفس تصميم الأيقونة الأساسي: هلال ونجمة ذهبيين على أخضر زمردي.
"""
import math
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "android", "app", "src", "main", "res")

EMERALD_TOP = (18, 122, 90)
EMERALD_BOTTOM = (8, 58, 44)
GOLD = (232, 196, 106)
WHITE = (255, 255, 255)

SS = 4  # supersampling


def gradient(size, top=EMERALD_TOP, bottom=EMERALD_BOTTOM):
    img = Image.new("RGB", (size, size), top)
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        d.line(
            [(0, y), (size, y)],
            fill=(
                round(top[0] + (bottom[0] - top[0]) * t),
                round(top[1] + (bottom[1] - top[1]) * t),
                round(top[2] + (bottom[2] - top[2]) * t),
            ),
        )
    return img


def draw_glyph(size, color, crescent_only=False, scale=1.0):
    """هلال (ونجمة) بلون واحد على خلفية شفافة."""
    s = size * SS
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    R = s * 0.30 * scale
    cx, cy = s / 2 - s * 0.02 * scale, s / 2 + s * 0.02 * scale
    # الهلال = قرص كبير ناقص قرص مُزاح
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=color + (255,))
    cut = R * 0.86
    ox, oy = cx + R * 0.40 * scale, cy - R * 0.22 * scale
    d.ellipse([ox - cut, oy - cut, ox + cut, oy + cut], fill=(0, 0, 0, 0))
    if not crescent_only:
        star = star_points(cx + R * 0.62 * scale, cy - R * 0.62 * scale, R * 0.30 * scale)
        d.polygon(star, fill=color + (255,))
    return img.resize((size, size), Image.LANCZOS)


def star_points(cx, cy, r, points=5):
    pts = []
    for i in range(points * 2):
        ang = -math.pi / 2 + i * math.pi / points
        rr = r if i % 2 == 0 else r * 0.42
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    return pts


def rounded_mask(size, radius_ratio=0.22):
    s = size * SS
    m = Image.new("L", (s, s), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * radius_ratio), fill=255)
    return m.resize((size, size), Image.LANCZOS)


def circle_mask(size):
    s = size * SS
    m = Image.new("L", (s, s), 0)
    ImageDraw.Draw(m).ellipse([0, 0, s - 1, s - 1], fill=255)
    return m.resize((size, size), Image.LANCZOS)


def write(img, *parts):
    path = os.path.join(RES, *parts)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)
    return path


def launcher(size):
    bg = gradient(size).convert("RGBA")
    bg.alpha_composite(draw_glyph(size, GOLD, scale=0.92))
    bg.putalpha(rounded_mask(size))
    return bg


def launcher_round(size):
    bg = gradient(size).convert("RGBA")
    bg.alpha_composite(draw_glyph(size, GOLD, scale=0.80))
    bg.putalpha(circle_mask(size))
    return bg


def foreground(size):
    """طبقة الـadaptive: المحتوى داخل المنطقة الآمنة (66%)."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    glyph = draw_glyph(size, GOLD, scale=0.60)
    img.alpha_composite(glyph)
    return img


def splash(w, h):
    img = gradient(max(w, h)).resize((w, h), Image.LANCZOS).convert("RGBA")
    g = draw_glyph(min(w, h), GOLD, scale=0.75)
    img.alpha_composite(g, ((w - g.width) // 2, (h - g.height) // 2))
    return img.convert("RGB")


DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}
SPLASH = {"": (480, 320), "port-mdpi": (320, 480), "port-hdpi": (480, 800),
          "port-xhdpi": (720, 1280), "port-xxhdpi": (960, 1600), "port-xxxhdpi": (1280, 1920),
          "land-mdpi": (480, 320), "land-hdpi": (800, 480), "land-xhdpi": (1280, 720),
          "land-xxhdpi": (1600, 960), "land-xxxhdpi": (1920, 1280)}

if __name__ == "__main__":
    made = []
    for name, mult in DENSITIES.items():
        n = round(48 * mult)
        made.append(write(launcher(n), f"mipmap-{name}", "ic_launcher.png"))
        made.append(write(launcher_round(n), f"mipmap-{name}", "ic_launcher_round.png"))
        made.append(write(foreground(round(108 * mult)), f"mipmap-{name}", "ic_launcher_foreground.png"))
        # أيقونة الإشعار: أبيض على شفاف
        made.append(write(draw_glyph(round(24 * mult), WHITE, crescent_only=True, scale=1.05),
                          f"drawable-{name}", "ic_stat_adhkar.png"))
    for folder, (w, h) in SPLASH.items():
        target = "drawable" if folder == "" else f"drawable-{folder}"
        made.append(write(splash(w, h), target, "splash.png"))
    print(f"wrote {len(made)} files")
