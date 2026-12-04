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
            x1,y1,x2,y2=map(int,b.groups())
        if x2-x1>4 and y2-y1>4 and y2>24: print((x1+x2)//2,(y1+y2)//2); break
PY
)
  echo "tap '$1' -> ${XY:-NOT FOUND}"
  [ -n "$XY" ] && adb shell input tap $XY
}
stap() { for k in 1 2 3 4; do tap "$1" "$2$k"; [ -n "$XY" ] && return; adb shell input swipe 160 500 160 160 300; sleep 1; done; }
shot() { adb exec-out screencap -p > "$1.png"; }
tap "Don.t allow|لا تسمح" notif; sleep 2
for i in 1 2 3 4; do tap "^التالي|^ابدأ|^تخطي|^تخطّي" ob$i; sleep 1; done
sleep 2; shot home
tap "المزيد" more; sleep 2; shot more
stap "آيات تريح القلب" comfort; sleep 3; shot comfort
adb shell am start -n com.magdy.hisnalmuslim/.MainActivity >/dev/null 2>&1; sleep 3
stap "المصحف" mushaf; sleep 7; shot mushaf
tap "القراء" recs; sleep 2; shot recsheet
tap "العفاسي|مشاري" reciter; sleep 3; shot reciter
tap "تشغيل" play; sleep 12; shot playing
tap "فتح المشغل" expand; sleep 2; shot expanded
sleep 6; shot expanded2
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
            x1,y1,x2,y2=map(int,b.groups())
        if x2-x1>4 and y2-y1>4 and y2>24: print((x1+x2)//2,(y1+y2)//2); break
PY
)
  echo "tap '$1' -> ${XY:-NOT FOUND}"
  [ -n "$XY" ] && adb shell input tap $XY
}
stap() { for k in 1 2 3 4; do tap "$1" "$2$k"; [ -n "$XY" ] && return; adb shell input swipe 160 500 160 160 300; sleep 1; done; }
shot() { adb exec-out screencap -p > "$1.png"; }
tap "Don.t allow|لا تسمح" notif; sleep 2
for i in 1 2 3 4; do tap "^التالي|^ابدأ|^تخطي|^تخطّي" ob$i; sleep 1; done
sleep 2; shot home
tap "المزيد" more; sleep 2; shot more
tap "آيات تريح القلب" comfort; sleep 3; shot comfort
adb shell input keyevent 4; sleep 1
tap "الرئيسية" backhome; sleep 1
tap "المصحف" mushaf; sleep 6; shot mushaf
tap "القراء" recs; sleep 2; shot recsheet
tap "العفاسي|مشاري" reciter; sleep 3; shot reciter
tap "تشغيل" play; sleep 12; shot playing
tap "فتح المشغل" expand; sleep 2; shot expanded
sleep 6; shot expanded2
adb exec-out screencap -p > smoke.png
adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull /sdcard/u.xml ui-last.xml >/dev/null 2>&1
adb logcat -d > logcat.txt
echo "pid: $(adb shell pidof $PKG)"
if grep -q "FATAL EXCEPTION" logcat.txt; then echo "FAIL: FATAL EXCEPTION"; grep -A12 "FATAL EXCEPTION" logcat.txt | head -40; exit 1; fi
if [ -z "$(adb shell pidof $PKG)" ]; then echo "FAIL: التطبيق مش شغال"; exit 1; fi
echo "OK: التطبيق شغال ومفيش FATAL EXCEPTION"
