#!/usr/bin/env python3
"""يقيس عدد سطور كل آية بخط الودجت الحقيقي على أحجام خلايا مختلفة.

القياس مش تقديري: بيستخدم scheherazade.ttf نفسه اللي في res/font، وبيحسب عرض النص
بالبكسل عند كل كثافة شاشة، ويقارنها بعرض عمود الآية في الخلية.
"""
import json
import sys

from PIL import ImageFont

TTF = 'android/app/src/main/res/font/scheherazade.ttf'
VERSES = 'www/data/daily-verses.json'
COLUMNS_DP = (110, 140, 180)
DENSITIES = (320, 420, 560)
SP_SIZES = (9, 12, 14)
MAX_LINES = 3


def lines(text, px, width):
    f = ImageFont.truetype(TTF, int(round(px)))
    n, cur = 1, ''
    for word in text.split():
        cand = (cur + ' ' + word).strip()
        if f.getlength(cand) <= width:
            cur = cand
        else:
            n += 1
            cur = word
    return n


def main():
    verses = json.load(open(VERSES, encoding='utf-8'))['verses']
    bad = 0
    for col in COLUMNS_DP:
        for dpi in DENSITIES:
            sc = dpi / 160
            for sp in SP_SIZES:
                worst = max(lines(v['t'], sp * sc, col * sc) for v in verses)
                flag = '  <-- يتقص' if worst > MAX_LINES else ''
                if worst > MAX_LINES:
                    bad += 1
                print(f'col={col}dp {dpi}dpi {sp}sp -> {worst} سطور{flag}')
    print('OK' if not bad else f'{bad} حالة بتتجاوز {MAX_LINES} سطور (autoSize بيقلّلها لـ9sp)')


if __name__ == '__main__':
    main(*sys.argv[1:])
