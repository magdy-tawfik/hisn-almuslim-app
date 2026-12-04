/*
 * تنبيهات الأذكار والصلوات — Hisn al-Muslim app
 * ------------------------------------------------------------
 * يعمل في وضعين:
 *  1) داخل تطبيق Capacitor على أندرويد: يستخدم @capacitor/local-notifications
 *     لجدولة تنبيهات محلية حقيقية (تعمل بدون إنترنت وبدون سيرفر).
 *  2) في المتصفح: لا يجدول شيئًا (لا يوجد API موثوق للتنبيهات المجدولة).
 *
 * المواقيت تُحسب على الجهاز (خوارزمية شمسية قياسية) بنفس طريقة
 * الهيئة المصرية العامة للمساحة: الفجر 19.5°، العشاء 17.5°، العصر قياسي.
 */
(function () {
  "use strict";

  var DEG = Math.PI / 180;

  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }
  function fixAngle(a) { return fix(a, 360); }
  function fixHour(a) { return fix(a, 24); }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  // declination (degrees) and equation of time (hours)
  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * Math.sin(g * DEG) + 0.020 * Math.sin(2 * g * DEG));
    var e = 23.439 - 0.00000036 * D;
    var RA = Math.atan2(Math.cos(e * DEG) * Math.sin(L * DEG), Math.cos(L * DEG)) / DEG;
    RA = fixHour(RA / 15);
    var eqt = q / 15 - RA;
    var decl = Math.asin(Math.sin(e * DEG) * Math.sin(L * DEG)) / DEG;
    return { decl: decl, eqt: eqt };
  }

  function sunAngleTime(angle, jd, lat, direction) {
    var p = sunPosition(jd);
    var noon = fixHour(12 - p.eqt);
    var t = (1 / 15) * Math.acos(
      (-Math.sin(angle * DEG) - Math.sin(p.decl * DEG) * Math.sin(lat * DEG)) /
      (Math.cos(p.decl * DEG) * Math.cos(lat * DEG))
    ) / DEG;
    return noon + (direction === "ccw" ? -t : t);
  }

  function asrTime(jd, lat, factor) {
    var p = sunPosition(jd);
    var angle = -Math.atan(1 / (factor + Math.tan(Math.abs(lat - p.decl) * DEG))) / DEG;
    return sunAngleTime(angle, jd, lat, "cw");
  }

  // params: Egyptian General Authority of Survey
  var METHOD = { fajr: 19.5, isha: 17.5, asrFactor: 1, maghribMinutes: 0 };

  function localPrayerTimes(date, lat, lon, tzOffsetHours, params) {
    params = params || METHOD;
    var jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lon / (15 * 24);
    var adjust = tzOffsetHours - lon / 15;
    var times = {};
    times.fajr = sunAngleTime(params.fajr, jd, lat, "ccw");
    times.sunrise = sunAngleTime(0.833, jd, lat, "ccw");
    times.dhuhr = fixHour(12 - sunPosition(jd).eqt); // الزوال بدون زيادة (مطابق لقايمة المواقيت)
    times.asr = asrTime(jd, lat, params.asrFactor);
    times.maghrib = sunAngleTime(0.833, jd, lat, "cw") + params.maghribMinutes / 60;
    times.isha = sunAngleTime(params.isha, jd, lat, "cw");
    var out = {};
    Object.keys(times).forEach(function (k) {
      var h = fixHour(times[k] + adjust);
      out[k] = new Date(date.getFullYear(), date.getMonth(), date.getDate(),
        Math.floor(h), Math.round((h % 1) * 60), 0, 0);
    });
    return out;
  }

  // لو حاسبة المواقيت الرئيسية في الصفحة موجودة نستخدمها حرفيًا، فيطابق التنبيه قايمة المواقيت بالدقيقة.
  function prayerTimes(date, lat, lon, tzOffsetHours, params) {
    var appFn = window.prayerTimes;
    if (!params && typeof appFn === "function") {
      try {
        var r = appFn(date.getFullYear(), date.getMonth() + 1, date.getDate(), lat, lon, tzOffsetHours);
        if (r && r.fajr && typeof r.fajr.h === "number") {
          var out = {};
          ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"].forEach(function (k) {
            out[k] = new Date(date.getFullYear(), date.getMonth(), date.getDate(), r[k].h, r[k].m, 0, 0);
          });
          return out;
        }
      } catch (e) {}
    }
    return localPrayerTimes(date, lat, lon, tzOffsetHours, params);
  }

  var PRAYERS = [
    { key: "fajr", label: "الفجر" },
    { key: "dhuhr", label: "الظهر" },
    { key: "asr", label: "العصر" },
    { key: "maghrib", label: "المغرب" },
    { key: "isha", label: "العشاء" }
  ];

  var STORE_KEY = "adhkar-notif-settings";

  function settings() {
    var s = { enabled: true, prayerAlerts: true, adhkarReminders: true, lat: 30.0444, lon: 31.2357, city: "القاهرة" };
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) { var o = JSON.parse(raw); for (var k in o) s[k] = o[k]; }
    } catch (e) {}
    // المدينة المختارة في شاشة المواقيت هي المرجع (مفتاح adhkar_city)
    try {
      var c = JSON.parse(localStorage.getItem("adhkar_city") || "null");
      if (c && typeof c.lat === "number" && typeof c.lon === "number") { s.lat = c.lat; s.lon = c.lon; s.city = c.name; }
    } catch (e) {}
    return s;
  }

  function saveSettings(s) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function plugin() {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
  }

  function buildSchedule(s, days) {
    var list = [];
    var now = Date.now();
    var id = 100;
    for (var d = 0; d < (days || 7); d++) {
      var day = new Date();
      day.setDate(day.getDate() + d);
      var t = prayerTimes(day, s.lat, s.lon, -day.getTimezoneOffset() / 60);
      if (s.prayerAlerts !== false) PRAYERS.forEach(function (p) {
        if (t[p.key].getTime() > now) {
          list.push({
            id: id++,
            title: "حان وقت صلاة " + p.label,
            body: "الله أكبر — " + p.label + " " + t[p.key].toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }),
            schedule: { at: t[p.key], allowWhileIdle: true }
          });
        }
      });
      if (s.adhkarReminders) {
        var morning = new Date(t.sunrise.getTime() + 60 * 60000);
        var evening = new Date(t.asr.getTime() + 60 * 60000);
        if (morning.getTime() > now) {
          list.push({ id: id++, title: "أذكار الصباح", body: "ابدأ يومك بأذكار الصباح", schedule: { at: morning, allowWhileIdle: true } });
        }
        if (evening.getTime() > now) {
          list.push({ id: id++, title: "أذكار المساء", body: "لا تنسَ أذكار المساء", schedule: { at: evening, allowWhileIdle: true } });
        }
      }
    }
    return list;
  }

  function reschedule() {
    var p = plugin();
    if (!p) return Promise.resolve({ mode: "web", scheduled: 0 });
    var s = settings();
    return p.cancel({ notifications: [] }).catch(function () {}).then(function () {
      if (!s.enabled) return { mode: "native", scheduled: 0 };
      var list = buildSchedule(s, 7);
      return p.checkPermissions().then(function (perm) {
        if (perm.display !== "granted") return p.requestPermissions();
        return perm;
      }).then(function (perm) {
        if (perm && perm.display && perm.display !== "granted") return { mode: "native", scheduled: 0, denied: true };
        return p.schedule({ notifications: list }).then(function () {
          return { mode: "native", scheduled: list.length };
        });
      });
    });
  }

  var api = {
    prayerTimes: prayerTimes,
    settings: settings,
    saveSettings: saveSettings,
    reschedule: reschedule,
    buildSchedule: buildSchedule
  };
  window.AdhkarNotifications = api;

  // جدولة تلقائية عند كل فتح للتطبيق (المواقيت تتغير يوميًا)
  if (document.readyState === "complete") reschedule();
  else window.addEventListener("load", function () { reschedule(); });
})();
