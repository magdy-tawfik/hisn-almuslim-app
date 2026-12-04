#!/bin/bash
# smoke على المحاكي: يفتح التطبيق، المصحف الورقي، اختيار قارئ، تشغيل، ويصوّر كل خطوة.
# كل أمر adb بمهلة، ولو الجهاز وقع بنخرج فورًا بدل ما الرن يعلّق ٤٠ دقيقة.
PKG=com.magdy.hisnalmuslim
ad() { timeout 90 adb "$@"; }
dead() {
  echo "FAIL: المحاكي فصل/وقع قبل خطوة: $1"
  ad logcat -d 2>/dev/null | tail -200 > logcat-dead.txt
  ad shell pidof $PKG 2>/dev/null | head -1 > pid-dead.txt
  exit 2
}
alive() { ad get-state >/dev/null 2>&1 && [ "$(ad get-state 2>/dev/null)" = "device" ]; }

ad install -r android/app/build/outputs/apk/release/app-release.apk || exit 1
ad logcat -c
( timeout 1500 adb logcat -v time > logcat-live.txt 2>&1 & )
echo "net: $(ad shell ping -c 1 -W 3 8.8.8.8 2>&1 | tail -2 | tr '\n' ' ')"
echo "dns: $(ad shell ping -c 1 -W 3 api.quran.com 2>&1 | tail -2 | tr '\n' ' ')"
ad shell pm grant $PKG android.permission.POST_NOTIFICATIONS 2>&1 | head -1
echo "mem0: $(ad shell cat /proc/meminfo | grep -E 'MemTotal|MemAvailable' | tr '\n' ' ')"
ad shell monkey -p $PKG -c android.intent.category.LAUNCHER 1
sleep 25
alive || dead "تشغيل التطبيق"
ad exec-out screencap -p > smoke.png
XY=""
tap() {  # يضغط على أول عنصر ظاهر يطابق النمط؛ غير قاتل لو ما لقاش
  ad shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  ad pull /sdcard/ui.xml "ui-$2.xml" >/dev/null 2>&1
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
            if x2-x1>4 and y2-y1>4 and y1<585 and y2>40: print((x1+x2)//2,(y1+y2)//2); break
PY
)
  echo "tap '$1' -> ${XY:-NOT FOUND}"
  [ -n "$XY" ] && ad shell input tap $XY
}
stap() { for k in 1 2 3 4 5; do tap "$1" "$2$k"; [ -n "$XY" ] && return; ad shell input swipe 160 480 160 200 300; sleep 1; done; }
shot() { ad exec-out screencap -p > "$1.png"; }
restart() { ad shell am force-stop $PKG; sleep 1; ad shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 8; }
for i in 1 2 3 4; do tap "^التالي|^ابدأ|^تخطي|^تخطّي" ob$i; sleep 1; done
sleep 2; shot home
alive || dead "الشاشة الرئيسية"
ad shell input tap 48 606 2>/dev/null; sleep 2; shot drawer
stap "^المصحف" index; sleep 6; shot quranlist
alive || dead "فتح المصحف من الدرج"
sleep 6; shot mushafpage
alive || dead "صفحة المصحف الورقي"
echo "mem1: $(ad shell cat /proc/meminfo | grep -E 'MemAvailable' | tr '\n' ' ')"
ad shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; ad pull /sdcard/u.xml ui-mushafpage.xml >/dev/null 2>&1
tap "^القراء|اختيار القارئ" recs; sleep 2; shot recsheet
tap "^أحمد بن علي العجمي" reciter; sleep 3; shot reciter
alive || dead "اختيار القارئ"
ad shell input tap 133 573 2>/dev/null; sleep 25; shot playing
alive || dead "التشغيل"
sleep 8; shot playing2
ad shell input tap 133 573 2>/dev/null; sleep 20; shot playing3
ad shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; ad pull /sdcard/u.xml ui-last.xml >/dev/null 2>&1
ad logcat -d > logcat.txt
ad logcat -d -s chromium:* 2>/dev/null | tail -80 > console.txt
echo "pid: $(ad shell pidof $PKG)"
if grep -q "FATAL EXCEPTION" logcat.txt; then echo "FAIL: FATAL EXCEPTION"; grep -A12 "FATAL EXCEPTION" logcat.txt | head -40; exit 1; fi
if [ -z "$(ad shell pidof $PKG)" ]; then echo "FAIL: التطبيق مش شغال"; exit 1; fi
echo "OK: التطبيق شغال ومفيش FATAL EXCEPTION"
