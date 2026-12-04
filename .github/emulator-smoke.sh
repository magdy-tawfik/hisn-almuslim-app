#!/bin/bash
PKG=com.magdy.hisnalmuslim
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1
adb logcat -c
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1
sleep 25
adb exec-out screencap -p > smoke.png
adb logcat -d > logcat.txt
echo "pid: $(adb shell pidof $PKG)"
if grep -q "FATAL EXCEPTION" logcat.txt; then echo "FAIL: FATAL EXCEPTION"; grep -A12 "FATAL EXCEPTION" logcat.txt | head -40; exit 1; fi
if [ -z "$(adb shell pidof $PKG)" ]; then echo "FAIL: التطبيق مش شغال بعد 25 ثانية"; exit 1; fi
echo "OK: التطبيق شغال ومفيش FATAL EXCEPTION"
