#!/usr/bin/env python3
"""يتأكد إن كل آية في قائمة الودجت بتتقرأ كاملة في أصغر خلية (٤×٢).

الحساب تقديري لكنه متحفظ: أصغر خلية ٢٥٠×١١٠dp (زي ما في daily_widget_info.xml)، نصيب الآية
من العرض ≈ ١٨٠dp بعد الحواف وعمود العنوان، وأصغر حجم خط ٩sp في خط Scheherazade متوسط عرض
الحرف فيه ≈ ٤.٢dp، والودجت بيسمح بـ٣ سطور.
"""
import json
import sys

CELL_W_DP = 180.0
CHAR_W_DP = 4.2
MAX_LINES = 3
PER_LINE = int(CELL_W_DP // CHAR_W_DP)
CAPACITY = PER_LINE * MAX_LINES


def main(path='www/data/daily-verses.json'):
    verses = json.load(open(path, encoding='utf-8'))['verses']
    over = [v for v in verses if len(v['t']) > CAPACITY]
    print(f'capacity={CAPACITY} chars ({PER_LINE}/line x {MAX_LINES}), verses={len(verses)}')
    for v in over:
        print('OVER', v['s'], v['n'], len(v['t']))
    if over:
        sys.exit(f'{len(over)} آية أطول من الخلية')
    print('OK — كل الآيات بتتقرأ كاملة')


if __name__ == '__main__':
    main(*sys.argv[1:])
