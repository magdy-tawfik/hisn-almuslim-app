#!/usr/bin/env python3
"""مواقيت الفجر للقاهرة — نفس خوارزمية التطبيق (www/js/notifications.js).

يطبع متغيّرات جاهزة لـ $GITHUB_ENV:
  FAJR_LOCAL / FAJR_UTC / STAMP (توقيت الجهاز = الفجر بتوقيت UTC ناقص ١٠٠ ثانية)

الاستخدام: python3 tools/fajr_ci.py >> "$GITHUB_ENV"
"""
import datetime
import math

DEG = math.pi / 180
LAT, LON = 30.0444, 31.2357      # القاهرة — نفس الافتراضي في التطبيق
FAJR_ANGLE = 19.5                # الهيئة المصرية العامة للمساحة
CAIRO_OFFSET = 2                 # UTC+2 (بدون توقيت صيفي في ديسمبر)


def fix(a, b):
    a = a - b * math.floor(a / b)
    return a + b if a < 0 else a


def julian(y, m, d):
    if m <= 2:
        y -= 1
        m += 12
    a = math.floor(y / 100)
    b = 2 - a + math.floor(a / 4)
    return math.floor(365.25 * (y + 4716)) + math.floor(30.6001 * (m + 1)) + d + b - 1524.5


def sun(jd):
    d = jd - 2451545.0
    g = fix(357.529 + 0.98560028 * d, 360)
    q = fix(280.459 + 0.98564736 * d, 360)
    l = fix(q + 1.915 * math.sin(g * DEG) + 0.020 * math.sin(2 * g * DEG), 360)
    e = 23.439 - 0.00000036 * d
    ra = math.degrees(math.atan2(math.cos(e * DEG) * math.sin(l * DEG), math.cos(l * DEG)))
    ra = fix(ra / 15, 24)
    eqt = q / 15 - ra
    decl = math.degrees(math.asin(math.sin(e * DEG) * math.sin(l * DEG)))
    return decl, eqt


def fajr_hours(date):
    jd = julian(date.year, date.month, date.day) - LON / (15 * 24)
    decl, eqt = sun(jd)
    noon = fix(12 - eqt, 24)
    t = math.degrees(math.acos(
        (-math.sin(FAJR_ANGLE * DEG) - math.sin(decl * DEG) * math.sin(LAT * DEG)) /
        (math.cos(decl * DEG) * math.cos(LAT * DEG))
    )) / 15
    return fix(noon - t + (CAIRO_OFFSET - LON / 15), 24)


def main():
    cairo = datetime.datetime.utcnow() + datetime.timedelta(hours=CAIRO_OFFSET)
    h = fajr_hours(cairo)
    minutes = int(round((h % 1) * 60))
    hours = int(h)
    if minutes == 60:
        hours, minutes = (hours + 1) % 24, 0
    local = datetime.datetime(cairo.year, cairo.month, cairo.day, hours, minutes)
    utc = local - datetime.timedelta(hours=CAIRO_OFFSET)
    stamp = utc - datetime.timedelta(seconds=100)
    print("FAJR_LOCAL=" + local.strftime("%Y-%m-%d %H:%M"))
    print("FAJR_UTC=" + utc.strftime("%Y-%m-%d %H:%M"))
    print("STAMP=" + stamp.strftime("%m%d%H%M%Y.00"))


if __name__ == "__main__":
    main()
