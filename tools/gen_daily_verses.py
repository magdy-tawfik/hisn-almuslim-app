#!/usr/bin/env python3
"""يولّد قائمة «آية اليوم» للودجت من نص القرآن الموجود في التطبيق.

المصدر الوحيد: كتلة `app-data` داخل www/index.html (نص عثماني من Tanzil).
المخرجات:
  www/data/daily-verses.json   (تقرأه الواجهة عبر fetch، والودجت عبر assets/public بعد cap sync)

الاختيار: قائمة آيات معروفة، تُستبعد الطويلة جدًا حتى تُقرأ في خلية ٤×٢.
"""
import json
import re
import sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
HTML = f'{ROOT}/www/index.html'

# (سورة، آية) — آيات مشهورة للطمأنينة والذكر، مرتبة كبداية القائمة القديمة ثم إضافات
PAIRS = [
    (2, 152), (2, 186), (2, 255), (2, 286), (3, 139), (9, 51), (13, 28), (14, 7),
    (20, 46), (29, 69), (39, 53), (40, 60), (65, 3), (93, 3), (93, 5), (94, 5), (94, 6),
    (2, 45), (2, 153), (2, 216), (2, 261), (3, 159), (3, 173), (3, 200), (6, 17),
    (8, 46), (10, 62), (11, 88), (12, 87), (13, 11), (16, 97), (17, 80), (18, 10),
    (24, 35), (25, 74), (28, 24), (33, 3), (33, 41), (35, 5), (36, 58), (39, 10),
    (40, 44), (41, 30), (48, 4), (49, 13), (55, 13), (57, 4), (59, 22), (61, 13),
    (64, 11), (67, 2), (73, 8), (76, 9), (87, 14), (89, 27), (90, 4), (103, 1),
    (112, 1), (113, 1), (114, 1),
]

MIN_LEN, MAX_LEN = 25, 120  # ١٢٠ حرفًا هي اللي بتتقرأ كاملة في خلية ٤×٢ بأصغر حجم خط


def main():
    html = open(HTML, encoding='utf-8').read()
    m = re.search(r'<script[^>]*id="app-data"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        sys.exit('app-data block not found')
    data = json.loads(m.group(1))
    quran = data['quran']

    verses = []
    for s, a in PAIRS:
        text = quran[s - 1][3][a - 1]
        name = re.sub(r'^سُورَةُ\s*', '', quran[s - 1][1])
        text = re.sub(r'\s+', ' ', text).strip()
        if not (MIN_LEN <= len(text) <= MAX_LEN):
            print(f'skip {s}:{a} len={len(text)}')
            continue
        verses.append({'t': text, 's': name, 'n': a, 'surah': s})

    out = {'note': 'آية اليوم للودجت — تُولَّد من نص القرآن في التطبيق', 'verses': verses}
    for path in (f'{ROOT}/www/data/daily-verses.json',):
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
        print('wrote', path)

    print('verses:', len(verses))
    print('first:', verses[0]['s'], verses[0]['n'], verses[0]['t'][:40])
    print('longest:', max(len(v['t']) for v in verses))


if __name__ == '__main__':
    main()
