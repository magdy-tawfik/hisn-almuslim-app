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
 *
 * إشعارات الصلاة:
 *  - إشعار في معاد كل صلاة بالظبط (exact alarm) على نفس مواقيت التطبيق.
 *  - صوت الأذان من قناة إشعار مخصصة (res/raw/adhan.ogg) أو نغمة قصيرة أو صامت.
 *  - زرار «+٥ دقايق» جوه الإشعار يعيد التنبيه بعد ٥ دقايق.
 *  - تنبيه اختياري قبل الصلاة بـ٥ أو ١٠ دقايق.
 *  - الجدولة ٧ أيام قدام، وبتتعاد لوحدها كل مرة التطبيق يفتح،
 *    والبلجن بيرجّع الإشعارات المجدولة بعد إعادة تشغيل الموبايل (Boot).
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

  // ---- قنوات الإشعار في أندرويد: الصوت بيتحدد لكل قناة (أندرويد ٨+) ----
  var CHANNELS = {
    adhan:  { id: "prayer-adhan-v1",  name: "أذان الصلاة",     description: "إشعار وقت الصلاة بصوت الأذان", sound: "adhan.ogg", importance: 4 },
    tone:   { id: "prayer-tone-v1",   name: "تنبيه الصلاة",    description: "إشعار وقت الصلاة بنغمة قصيرة", sound: "tone.ogg",  importance: 4 },
    silent: { id: "prayer-silent-v1", name: "تنبيه صامت",      description: "إشعار وقت الصلاة بدون صوت",   sound: null,        importance: 3 },
    pre:    { id: "prayer-pre-v1",    name: "تنبيه قبل الصلاة", description: "تذكير قبل الصلاة بدقائق",     sound: "tone.ogg",  importance: 3 },
    adhkar: { id: "adhkar-v1",        name: "تذكير الأذكار",    description: "أذكار الصباح والمساء",        sound: "tone.ogg",  importance: 3 }
  };
  var ACTION_TYPE = "prayer-actions";
  var SNOOZE_MIN = 5;

  var STORE_KEY = "adhkar-notif-settings";

  function settings() {
    var s = {
      enabled: true, prayerAlerts: true, adhkarReminders: true,
      sound: "adhan", preAlert: 0,
      lat: 30.0444, lon: 31.2357, city: "القاهرة"
    };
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

  function soundKey(s) { return CHANNELS[s && s.sound] ? s.sound : "adhan"; }
  function preMinutes(s) { return (s && (s.preAlert === 5 || s.preAlert === 10)) ? s.preAlert : 0; }

  // أرقام عربية-هندية زي باقي التطبيق
  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }

  function fmtTime(d) {
    try { return d.toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" }); }
    catch (e) { return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); }
  }

  // أول صلاة جاية من النهارده (للاختبار وللعرض)
  function nextPrayer(s) {
    var t = prayerTimes(new Date(), s.lat, s.lon, -new Date().getTimezoneOffset() / 60);
    var now = Date.now();
    for (var i = 0; i < PRAYERS.length; i++) {
      if (t[PRAYERS[i].key].getTime() > now) return { label: PRAYERS[i].label, at: t[PRAYERS[i].key] };
    }
    var tm = prayerTimes(new Date(Date.now() + 86400000), s.lat, s.lon, -new Date(Date.now() + 86400000).getTimezoneOffset() / 60);
    return { label: PRAYERS[0].label, at: tm.fajr };
  }

  function ensureChannels(p) {
    if (!p) return Promise.resolve();
    var jobs = [];
    if (typeof p.createChannel === "function") {
      Object.keys(CHANNELS).forEach(function (k) {
        var c = CHANNELS[k];
        var opt = { id: c.id, name: c.name, description: c.description, importance: c.importance, vibration: true, lights: true };
        if (c.sound) opt.sound = c.sound;
        jobs.push(p.createChannel(opt).catch(function () {}));
      });
    }
    if (typeof p.registerActionTypes === "function") {
      jobs.push(p.registerActionTypes({
        types: [{
          id: ACTION_TYPE,
          actions: [
            { id: "snooze", title: "+٥ دقايق" },
            { id: "dismiss", title: "تم" }
          ]
        }]
      }).catch(function () {}));
    }
    return Promise.all(jobs);
  }

  function ensurePermission(p) {
    return p.checkPermissions().then(function (perm) {
      if (perm && perm.display === "granted") return perm;
      return p.requestPermissions();
    }).catch(function () { return null; });
  }

  function buildSchedule(s, days) {
    var list = [];
    var now = Date.now();
    var ch = CHANNELS[soundKey(s)].id;
    var pre = preMinutes(s);
    for (var d = 0; d < (days || 7); d++) {
      var day = new Date();
      day.setDate(day.getDate() + d);
      var t = prayerTimes(day, s.lat, s.lon, -day.getTimezoneOffset() / 60);
      if (s.prayerAlerts !== false) PRAYERS.forEach(function (p, i) {
        var at = t[p.key];
        if (at.getTime() > now) {
          list.push({
            id: 100 + d * 10 + i,
            title: "حان وقت صلاة " + p.label,
            body: p.label + " " + fmtTime(at) + " · " + s.city,
            channelId: ch,
            actionTypeId: ACTION_TYPE,
            schedule: { at: at, allowWhileIdle: true, isExactNotification: true }
          });
        }
        if (pre) {
          var preAt = new Date(at.getTime() - pre * 60000);
          if (preAt.getTime() > now) {
            list.push({
              id: 300 + d * 10 + i,
              title: "باقي " + arNum(pre) + " دقايق على " + p.label,
              body: p.label + " " + fmtTime(at) + " · استعد للصلاة",
              channelId: CHANNELS.pre.id,
              actionTypeId: ACTION_TYPE,
              schedule: { at: preAt, allowWhileIdle: true, isExactNotification: true }
            });
          }
        }
      });
      if (s.adhkarReminders) {
        var morning = new Date(t.sunrise.getTime() + 60 * 60000);
        var evening = new Date(t.asr.getTime() + 60 * 60000);
        if (morning.getTime() > now) {
          list.push({
            id: 500 + d * 2, title: "أذكار الصباح", body: "ابدأ يومك بأذكار الصباح",
            channelId: CHANNELS.adhkar.id,
            schedule: { at: morning, allowWhileIdle: true, isExactNotification: true }
          });
        }
        if (evening.getTime() > now) {
          list.push({
            id: 501 + d * 2, title: "أذكار المساء", body: "لا تنسَ أذكار المساء",
            channelId: CHANNELS.adhkar.id,
            schedule: { at: evening, allowWhileIdle: true, isExactNotification: true }
          });
        }
      }
    }
    return list;
  }

  var last = { mode: "web", scheduled: 0, at: 0 };

  function reschedule() {
    var p = plugin();
    var s = settings();
    if (!p) { last = { mode: "web", scheduled: 0, at: Date.now() }; return Promise.resolve(last); }
    return ensureChannels(p).then(function () {
      var clear = (typeof p.cancelAll === "function") ? p.cancelAll() : p.cancel({ notifications: [] });
      return clear.catch(function () {});
    }).then(function () {
      if (!s.enabled) { last = { mode: "native", scheduled: 0, off: true, at: Date.now() }; return null; }
      return ensurePermission(p).then(function (perm) {
        if (perm && perm.display && perm.display !== "granted") {
          last = { mode: "native", scheduled: 0, denied: true, at: Date.now() };
          return null;
        }
        var list = buildSchedule(s, 7);
        return p.schedule({ notifications: list }).then(function (r) {
          last = { mode: "native", scheduled: list.length, warning: (r && r.warning) || null, at: Date.now() };
          return last;
        });
      });
    }).catch(function (e) {
      last = { mode: "native", scheduled: 0, error: String((e && e.message) || e), at: Date.now() };
      return last;
    });
  }

  // ---- إذن «التنبيه في المعاد بالظبط» (أندرويد ١٢+) ----
  function exactAlarmState() {
    var p = plugin();
    if (!p || typeof p.checkExactNotificationSetting !== "function") return Promise.resolve("n/a");
    return p.checkExactNotificationSetting()
      .then(function (r) { return (r && r.exact_alarm) || "unknown"; })
      .catch(function () { return "unknown"; });
  }

  function askExactAlarm() {
    var p = plugin();
    if (!p || typeof p.changeExactNotificationSetting !== "function") return Promise.resolve(false);
    return p.changeExactNotificationSetting()
      .then(function () { return true; })
      .catch(function () { return false; });
  }

  // ---- زرار «+٥ دقايق» جوه الإشعار ----
  var wired = false;
  function wire() {
    var p = plugin();
    if (!p || wired || typeof p.addListener !== "function") return;
    wired = true;
    try {
      p.addListener("localNotificationActionPerformed", function (ev) {
        var n = (ev && ev.notification) || {};
        if (!ev || ev.actionId !== "snooze") return;
        var at = new Date(Date.now() + SNOOZE_MIN * 60000);
        p.schedule({
          notifications: [{
            id: 9000 + ((n.id || 0) % 900),
            title: n.title || "تذكير بالصلاة",
            body: "باقي " + SNOOZE_MIN + " دقايق · " + (n.body || ""),
            channelId: n.channelId || CHANNELS.adhan.id,
            actionTypeId: ACTION_TYPE,
            schedule: { at: at, allowWhileIdle: true, isExactNotification: true }
          }]
        }).catch(function () {});
      });
    } catch (e) {}
  }

  // إشعار تجريبي بعد ثوانٍ (بيستخدم اسم الصلاة الجاية وشكل الإشعار الحقيقي)
  function test(seconds) {
    var p = plugin();
    var s = settings();
    if (!p) return Promise.resolve({ mode: "web" });
    var np = nextPrayer(s);
    return ensureChannels(p).then(function () {
      return ensurePermission(p);
    }).then(function () {
      return p.schedule({
        notifications: [{
          id: 9999,
          title: "حان وقت صلاة " + np.label,
          body: np.label + " " + fmtTime(np.at) + " · " + s.city,
          channelId: CHANNELS[soundKey(s)].id,
          actionTypeId: ACTION_TYPE,
          schedule: { at: new Date(Date.now() + (seconds || 10) * 1000), allowWhileIdle: true, isExactNotification: true }
        }]
      });
    }).then(function () { return { mode: "native", scheduled: 1 }; })
      .catch(function (e) { return { mode: "native", error: String((e && e.message) || e) }; });
  }

  var api = {
    prayerTimes: prayerTimes,
    settings: settings,
    saveSettings: saveSettings,
    reschedule: reschedule,
    buildSchedule: buildSchedule,
    channels: CHANNELS,
    nextPrayer: nextPrayer,
    exactAlarmState: exactAlarmState,
    askExactAlarm: askExactAlarm,
    test: test,
    lastResult: function () { return last; }
  };
  window.AdhkarNotifications = api;

  // جدولة تلقائية عند كل فتح للتطبيق (المواقيت تتغير يوميًا) + ربط زرار التأجيل
  function boot() { wire(); reschedule(); }
  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);
})();
