from PIL import Image, ImageDraw
import math, os

def make(size, maskable=False):
    S = size * 4
    img = Image.new('RGB', (S, S), (15, 107, 79))
    d = ImageDraw.Draw(img)
    for y in range(S):
        t = y / S
        r = int(15 + (9 - 15) * t)
        g = int(107 + (66 - 107) * t)
        b = int(79 + (48 - 79) * t)
        d.line([(0, y), (S, y)], fill=(r, g, b))
    cx, cy = S // 2, S // 2
    pad = 0.30 if maskable else 0.16
    R = int(S * (0.5 - pad))
    gold = (214, 178, 94)
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=gold)
    off = int(R * 0.42)
    d.ellipse([cx - R + off, cy - R - off // 3, cx + R + off, cy + R - off // 3], fill=(12, 92, 68))
    sr = int(R * 0.30)
    sx, sy = cx + int(R * 0.62), cy - int(R * 0.55)
    pts = []
    for i in range(10):
        ang = math.pi / 2 + i * math.pi / 5
        rr = sr if i % 2 == 0 else sr * 0.45
        pts.append((sx + rr * math.cos(ang), sy - rr * math.sin(ang)))
    d.polygon(pts, fill=gold)
    return img.resize((size, size), Image.LANCZOS)

base = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'www', 'icons')
os.makedirs(base, exist_ok=True)
for s in (192, 512):
    make(s).save(os.path.join(base, 'icon-%d.png' % s))
make(512, maskable=True).save(os.path.join(base, 'icon-maskable-512.png'))
print('icons ok ->', base)
