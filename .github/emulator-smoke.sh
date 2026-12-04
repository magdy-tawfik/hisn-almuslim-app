#!/bin/bash
PKG=com.magdy.hisnalmuslim
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1
adb logcat -c
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1
sleep 25
adb exec-out screencap -p > smoke.png
# بحث في شجرة الواجهة عن نص وضغطه (غير قاتل لو ما لقاش)
tap() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  adb pull /sdcard/ui.xml "ui-$2.xml" >/dev/null 2>&1
  XY=$(python3 - "$1" "ui-$2.xml" <<'PY'
import re,sys
pat,f=sys.argv[1],sys.argv[2]
try: s=open(f,encoding='utf-8').read()
except Exception: sys.exit()
for m in re.finditer(r'<node[^>]*>',s):
    n=m.group(0)
    t=re.search(r'text="([^"]*)"',n); d=re.search(r'content-desc="([^"]*)"',n)
    txt=(t.group(1) if t else '')+' '+(d.group(1) if d else '')
    if re.search(pat,txt):
        b=re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',n)
        if b:
            x1,y1,x2,y2=map(int,b.groups()); print((x1+x2)//2,(y1+y2)//2); break
PY
)
  echo "tap '$1' -> ${XY:-NOT FOUND}"
  [ -n "$XY" ] && adb shell input tap $XY
}
tap "Don.t allow|لا تسمح" notif; sleep 2
adb exec-out screencap -p > home.png
tap "المزيد" more; sleep 2
adb exec-out screencap -p > more.png
tap "آيات تريح القلب" comfort; sleep 3
adb exec-out screencap -p > comfort.png
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb pull /sdcard/ui.xml ui-last.xml >/dev/null 2>&1
adb logcat -d > logcat.txt
echo "pid: $(adb shell pidof $PKG)"
if grep -q "FATAL EXCEPTION" logcat.txt; then echo "FAIL: FATAL EXCEPTION"; grep -A12 "FATAL EXCEPTION" logcat.txt | head -40; exit 1; fi
if [ -z "$(adb shell pidof $PKG)" ]; then echo "FAIL: التطبيق مش شغال"; exit 1; fi
echo "OK: التطبيق شغال ومفيش FATAL EXCEPTION"
