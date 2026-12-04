/*
 * الأذان والإشعارات — حصن المسلم
 * ------------------------------------------------------------
 * ١) تنبيه أذان صوتي لكل صلاة (٥ مواعيد) — يشتغل والتطبيق مقفول
 *    عن طريق @capacitor/local-notifications + AlarmManager (exact + allowWhileIdle).
 * ٢) تنبيهات أذكار: الصباح، المساء، النوم — بمواعيد يعدّلها المستخدم من جوه التطبيق.
 * ٣) أدوات صلاحيات: POST_NOTIFICATIONS، SCHEDULE_EXACT_ALARM (أندرويد ١٢+)،
 *    واستثناء من توفير البطارية (Plugin محلي اسمه PowerSave).
 *
 * المواقيت بتتحسب بالكود اللي في index.html نفسه (prayerTimes + currentCity + tzFor)
 * عشان وقت الإشعار يطابق اللي مكتوب في الشاشة بالظبط. لو الكود ده مش موجود
 * (صفحة تانية)، فيه حساب شمسي داخلي بنفس طريقة الهيئة المصرية.
 */
(function () {
  "use strict";

  var K = "adhkar-notif-v2";
  var OLD_K = "adhkar-notif-settings";

  var PRAYERS = [
    ["fajr", "الفجر"],
    ["dhuhr", "الظهر"],
    ["asr", "العصر"],
    ["maghrib", "المغرب"],
    ["isha", "العشاء"]
  ];
  var ADHKAR = [
    ["morning", "أذكار الصباح", "06:30"],
    ["evening", "أذكار المساء", "17:30"],
    ["sleep", "أذكار النوم", "22:30"]
  ];

  var CH_ADHAN = "adhan_v1";
  var CH_ADHKAR = "adhkar_v1";

  function defaults() {
    return {
      enabled: true,
      adhanSound: true,
      prayers: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
      adhkar: {
        morning: { on: true, time: "06:30" },
        evening: { on: true, time: "17:30" },
        sleep: { on: false, time: "22:30" }
      }
    };
  }

  function settings() {
    var s = defaults();
    try {
      var raw = localStorage.getItem(K) || localStorage.getItem(OLD_K);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === "object") {
          if (typeof o.enabled === "boolean") s.enabled = o.enabled;
          if (typeof o.adhanSound === "boolean") s.adhanSound = o.adhanSound;
          if (o.prayers) for (var k in s.prayers) if (typeof o.prayers[k] === "boolean") s.prayers[k] = o.prayers[k];
          if (o.adhkar) for (var a in s.adhkar) {
            if (o.adhkar[a]) {
              if (typeof o.adhkar[a].on === "boolean") s.adhkar[a].on = o.adhkar[a].on;
              if (/^\d\d:\d\d$/.test(o.adhkar[a].time || "")) s.adhkar[a].time = o.adhkar[a].time;
            }
          }
          /* الترحيل من النسخة القديمة: كانت مجرد boolean */
          if (typeof o.adhkarReminders === "boolean" && !o.adhkar) {
            s.adhkar.morning.on = s.adhkar.evening.on = o.adhkarReminders;
          }
        }
      }
    } catch (e) {}
    return s;
  }

  function saveSettings(s) {
    try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {}
  }

  /* ===== الحساب الشمسي الداخلي (احتياطي لو صفحة index مش موجودة) ===== */
  var DEG = Math.PI / 180;
  function fx(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }
  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sunPos(jd) {
    var D = jd - 2451545.0;
    var g = fx(357.529 + 0.98560028 * D, 360);
    var q = fx(280.459 + 0.98564736 * D, 360);
    var L = fx(q + 1.915 * Math.sin(g * DEG) + 0.020 * Math.sin(2 * g * DEG), 360);
    var e = 23.439 - 0.00000036 * D;
    var RA = Math.atan2(Math.cos(e * DEG) * Math.sin(L * DEG), Math.cos(L * DEG)) / DEG;
    return { decl: Math.asin(Math.sin(e * DEG) * Math.sin(L * DEG)) / DEG, eqt: q / 15 - fx(RA / 15, 24) };
  }
  function angleTime(angle, jd, lat, dir) {
    var p = sunPos(jd), noon = fx(12 - p.eqt, 24);
    var t = (1 / 15) * Math.acos((-Math.sin(angle * DEG) - Math.sin(p.decl * DEG) * Math.sin(lat * DEG)) /
      (Math.cos(p.decl * DEG) * Math.cos(lat * DEG))) / DEG;
    return noon + (dir === "ccw" ? -t : t);
  }
  function asrTime(jd, lat) {
    var p = sunPos(jd);
    var angle = -Math.atan(1 / (1 + Math.tan(Math.abs(lat - p.decl) * DEG))) / DEG;
    return angleTime(angle, jd, lat, "cw");
  }
  function ownTimes(date, lat, lon, tz) {
    var jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lon / (15 * 24);
    var adj = tz - lon / 15;
    var raw = {
      fajr: angleTime(19.5, jd, lat, "ccw"),
      sunrise: angleTime(0.833, jd, lat, "ccw"),
      dhuhr: fx(12 - sunPos(jd).eqt, 24) + 1 / 60,
      asr: asrTime(jd, lat),
      maghrib: angleTime(0.833, jd, lat, "cw"),
      isha: angleTime(17.5, jd, lat, "cw")
    };
    var out = {};
    for (var k in raw) {
      var h = fx(raw[k] + adj, 24);
      var hh = Math.floor(h), mm = Math.floor((h - hh) * 60 + 0.5);
      if (mm === 60) { mm = 0; hh = (hh + 1) % 24; }
      out[k] = { h: hh, m: mm, mins: hh * 60 + mm };
    }
    return out;
  }

  /* المواقيت: نستخدم حساب التطبيق نفسه لو موجود (نفس الرقم اللي على الشاشة) */
  function timesFor(date) {
    try {
      if (typeof prayerTimes === "function" && typeof currentCity !== "undefined" && typeof tzFor === "function") {
        return prayerTimes(date.getFullYear(), date.getMonth() + 1, date.getDate(),
          currentCity.lat, currentCity.lon, tzFor(date));
      }
    } catch (e) {}
    return ownTimes(date, 30.0444, 31.2357, 2);
  }

  function cityLabel() {
    try { if (typeof currentCity !== "undefined" && currentCity && currentCity.name) return currentCity.name; } catch (e) {}
    return "القاهرة";
  }

  function at(date, hm) {
    var p = hm.split(":");
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), parseInt(p[0], 10), parseInt(p[1], 10), 0, 0);
  }

  function arTime(t) {
    var h = t.h % 12; if (h === 0) h = 12;
    return h + ":" + (t.m < 10 ? "0" + t.m : t.m) + " " + (t.h < 12 ? "ص" : "م");
  }

  /* ===== بناء الجدول ===== */
  function buildSchedule(s, days) {
    var list = [], now = Date.now(), d, i, day, t, when;
    for (d = 0; d < (days || 7); d++) {
      day = new Date();
      day.setDate(day.getDate() + d);
      t = timesFor(day);
      for (i = 0; i < PRAYERS.length; i++) {
        var key = PRAYERS[i][0], label = PRAYERS[i][1];
        if (!s.prayers[key]) continue;
        when = new Date(day.getFullYear(), day.getMonth(), day.getDate(), t[key].h, t[key].m, 0, 0);
        if (when.getTime() <= now + 30000) continue;
        list.push({
          id: 1000 + d * 10 + i,
          title: "حان وقت صلاة " + label,
          body: "الله أكبر — " + label + " " + arTime(t[key]),
          channelId: CH_ADHAN,
          largeBody: "الله أكبر، الله أكبر. حان وقت صلاة " + label + " في " + cityLabel() + ".",
          summaryText: "مواقيت الصلاة",
          schedule: { at: when, allowWhileIdle: true },
          extra: { type: "prayer", key: key }
        });
      }
      for (i = 0; i < ADHKAR.length; i++) {
        var ak = ADHKAR[i][0], an = ADHKAR[i][1];
        if (!s.adhkar[ak] || !s.adhkar[ak].on) continue;
        when = at(day, s.adhkar[ak].time);
        if (when.getTime() <= now + 30000) continue;
        list.push({
          id: 2000 + d * 10 + i,
          title: an,
          body: ak === "sleep" ? "اقفل يومك بأذكار النوم" : "خد دقيقتين لـ" + an,
          channelId: CH_ADHKAR,
          schedule: { at: when, allowWhileIdle: true },
          extra: { type: "adhkar", key: ak }
        });
      }
    }
    return list;
  }

  /* ===== Capacitor ===== */
  function plugin() {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
  }
  function powerPlugin() {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.PowerSave) || null;
  }
  function isNative() { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }

  function ensureChannels(p) {
    var s = settings();
    var jobs = [];
    jobs.push(p.createChannel({
      id: CH_ADHAN,
      name: "الأذان",
      description: "تنبيه صوتي بمواعيد الصلاة الخمسة",
      sound: s.adhanSound ? "adhan" : undefined,
      importance: 5,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: "#0f6b4f"
    }).catch(function () {}));
    jobs.push(p.createChannel({
      id: CH_ADHKAR,
      name: "تذكير الأذكار",
      description: "أذكار الصباح والمساء والنوم",
      importance: 4,
      visibility: 1,
      vibration: true
    }).catch(function () {}));
    return Promise.all(jobs);
  }

  function ensurePerms(p) {
    return p.checkPermissions().then(function (perm) {
      if (perm && perm.display !== "granted") return p.requestPermissions();
      return perm;
    }).then(function (perm) {
      if (p.checkExactNotificationSetting) {
        return p.checkExactNotificationSetting().then(function (r) {
          if (r && r.exact_alarm && r.exact_alarm !== "granted" && p.changeExactNotificationSetting) {
            return p.changeExactNotificationSetting().catch(function () {});
          }
        }).catch(function () {});
      }
    }).catch(function () {});
  }

  function cancelScheduled(p) {
    return p.getPending().then(function (res) {
      var ids = (res.notifications || []).filter(function (n) { return n.id >= 1000; })
        .map(function (n) { return { id: n.id }; });
      if (ids.length) return p.cancel({ notifications: ids });
    }).catch(function () {});
  }

  function reschedule() {
    var p = plugin();
    if (!p) return Promise.resolve({ mode: "web", scheduled: 0 });
    var s = settings();
    return ensureChannels(p)
      .then(function () { return ensurePerms(p); })
      .then(function () { return cancelScheduled(p); })
      .then(function () {
        if (!s.enabled) return { mode: "native", scheduled: 0 };
        var list = buildSchedule(s, 7);
        if (!list.length) return { mode: "native", scheduled: 0 };
        return p.schedule({ notifications: list }).then(function () {
          return { mode: "native", scheduled: list.length, first: list[0].schedule.at };
        });
      });
  }

  /* إشعار تجريبي بعد ٢٠ ثانية — ده الاختبار الحقيقي على الجهاز */
  function testNotification(seconds) {
    var p = plugin();
    if (!p) return Promise.resolve({ mode: "web" });
    var s = settings();
    return ensureChannels(p).then(function () { return ensurePerms(p); }).then(function () {
      var when = new Date(Date.now() + (seconds || 20) * 1000);
      return p.schedule({
        notifications: [{
          id: 9999,
          title: "تجربة الأذان — " + (s.adhanSound ? "بصوت الأذان" : "بصوت النظام"),
          body: "لو سمعت الصوت، الإشعارات شغالة والتطبيق مقفول كمان.",
          channelId: CH_ADHAN,
          schedule: { at: when, allowWhileIdle: true }
        }]
      }).then(function () { return { mode: "native", at: when }; });
    });
  }

  function pendingCount() {
    var p = plugin();
    if (!p) return Promise.resolve(0);
    return p.getPending().then(function (r) {
      return (r.notifications || []).filter(function (n) { return n.id !== 9999; }).length;
    }).catch(function () { return 0; });
  }

  function batteryStatus() {
    var pp = powerPlugin();
    if (!pp) return Promise.resolve(null);
    return pp.isIgnoring().then(function (r) { return !!(r && r.ignoring); }).catch(function () { return null; });
  }
  function requestBatteryExemption() {
    var pp = powerPlugin();
    if (!pp) return Promise.resolve(false);
    return pp.request().then(function () { return true; }).catch(function () { return false; });
  }

  /* ===== الودجت ===== */
  var WIDGET_ADHKAR = [
    "سبحان الله وبحمده، سبحان الله العظيم",
    "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
    "اللهم صلّ وسلّم على نبينا محمد",
    "أستغفر الله العظيم وأتوب إليه",
    "لا حول ولا قوة إلا بالله",
    "سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر",
    "اللهم إني أسألك العفو والعافية في الدنيا والآخرة",
    "حسبي الله لا إله إلا هو، عليه توكلت وهو رب العرش العظيم",
    "اللهم أعني على ذكرك وشكرك وحسن عبادتك",
    "رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً",
    "لا إله إلا الله، وحده لا شريك له، له الملك وله الحمد، يحيي ويميت وهو حي لا يموت بيده الخير وهو على كل شيء قدير",
    "سبحان الله وبحمده عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته",
    "اللهم صلّ على محمد وعلى آل محمد كما صليت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد",
    "أعوذ بكلمات الله التامات من شر ما خلق",
    "اللهم إني أعوذ بك من الهم والحزن، والعجز والكسل، والبخل والجبن، وضلع الدين وغلبة الرجال",
    "يا حي يا قيوم، برحمتك أستغيث، أصلح لي شأني كله ولا تكلني إلى نفسي",
    "اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت",
    "اللهم اجعلني من التوابين واجعلني من المتطهرين",
    "سبحان الله والحمد لله ولا إله إلا الله والله أكبر، عدد ما خلق، وعدد ما أحيا",
    "اللهم إني أسألك علماً نافعاً ورزقاً طيباً وعملاً متقبلاً",
    "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار",
    "اللهم ثبّت قلبي على دينك",
    "اللهم اغفر لي ولوالديّ وللمؤمنين والمؤمنات",
    "سبحان الذي لا يسهو ولا ينسى، سبحان العليم الحكيم"
  ];

  function widgetPlugin() {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.WidgetBridge) || null;
  }

  function upcoming(n) {
    var now = Date.now(), out = [], d, i, day, t, when;
    for (d = 0; d < 3 && out.length < (n || 8); d++) {
      day = new Date();
      day.setDate(day.getDate() + d);
      t = timesFor(day);
      for (i = 0; i < PRAYERS.length && out.length < (n || 8); i++) {
        when = new Date(day.getFullYear(), day.getMonth(), day.getDate(), t[PRAYERS[i][0]].h, t[PRAYERS[i][0]].m, 0, 0);
        if (when.getTime() > now + 1000) {
          out.push({ name: PRAYERS[i][1], time: arTime(t[PRAYERS[i][0]]), at: when.getTime() });
        }
      }
    }
    return out;
  }

  function nextPrayer() {
    var u = upcoming(1);
    return u.length ? u[0] : null;
  }

  function pushWidget() {
    var w = widgetPlugin();
    if (!w || !w.setData) return Promise.resolve(false);
    var list = upcoming(8);
    if (!list.length) return Promise.resolve(false);
    return w.setData({
      nextName: list[0].name,
      nextTime: list[0].time,
      nextAt: list[0].at,
      list: list,
      adhkar: WIDGET_ADHKAR
    }).then(function () { return true; }).catch(function () { return false; });
  }

  /* ===== الواجهة ===== */
  var CSS = [
    "#ntf-sheet{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.45);display:none;direction:rtl}",
    "#ntf-sheet.open{display:block}",
    "#ntf-sheet .p{position:absolute;inset:auto 0 0 0;max-height:90vh;overflow:auto;background:var(--card,#fff);",
    "  border-radius:22px 22px 0 0;padding:14px 16px calc(20px + env(safe-area-inset-bottom));",
    "  font-family:'Readex Pro',system-ui,sans-serif;color:var(--text,#1d2a24)}",
    "#ntf-sheet .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}",
    "#ntf-sheet h2{font-size:17px;margin:0;color:var(--primary,#0f6b4f)}",
    "#ntf-sheet .x{background:none;border:0;font-size:20px;color:#888;cursor:pointer}",
    "#ntf-sheet .lbl{font-size:12px;color:#8a8a8a;margin:16px 2px 6px;font-weight:600}",
    "#ntf-sheet .r{display:flex;align-items:center;justify-content:space-between;gap:10px;",
    "  padding:10px 0;border-bottom:1px solid rgba(0,0,0,.07)}",
    "#ntf-sheet .r .n{font-size:14px}",
    "#ntf-sheet .r .sub{font-size:11px;color:#8a8a8a;margin-top:2px}",
    "#ntf-sheet .sw{position:relative;width:46px;height:26px;flex:0 0 46px;border-radius:99px;background:#cfd8d3;",
    "  border:0;padding:0;cursor:pointer;transition:background .18s}",
    "#ntf-sheet .sw::after{content:'';position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:50%;",
    "  background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .18s}",
    "#ntf-sheet .sw.on{background:#0f6b4f}",
    "#ntf-sheet .sw.on::after{transform:translateX(-20px)}",
    "#ntf-sheet input[type=time]{border:1px solid rgba(0,0,0,.15);border-radius:10px;padding:6px 8px;",
    "  font-family:inherit;font-size:13px;background:transparent;color:inherit}",
    "#ntf-sheet .btn{width:100%;margin-top:10px;border:1px solid rgba(15,107,79,.35);background:transparent;",
    "  color:#0f6b4f;border-radius:14px;padding:12px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}",
    "#ntf-sheet .btn.main{background:#0f6b4f;color:#fff;border-color:transparent}",
    "#ntf-sheet .note{font-size:11.5px;color:#8a8a8a;line-height:1.6;margin:8px 0 0}",
    "[data-theme=dark] #ntf-sheet .p{background:#121a16;color:#e6efe9}",
    "[data-theme=dark] #ntf-sheet h2{color:#8fd3ae}",
    "[data-theme=dark] #ntf-sheet .r{border-bottom-color:rgba(255,255,255,.08)}",
    "[data-theme=dark] #ntf-sheet .sw{background:#2a3a33}",
    "[data-theme=dark] #ntf-sheet .sw.on{background:#2f7d5f}",
    "[data-theme=dark] #ntf-sheet .btn{color:#8fd3ae;border-color:rgba(143,211,174,.35)}",
    "[data-theme=dark] #ntf-sheet .btn.main{background:#2f7d5f;color:#fff}"
  ].join("\n");

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function buildUI() {
    if (document.getElementById("ntf-sheet")) return;

    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);

    var sheet = el("div");
    sheet.id = "ntf-sheet";
    sheet.innerHTML =
      '<div class="p">' +
      '<div class="hd"><h2>الأذان والإشعارات</h2><button class="x" id="ntf-x" aria-label="إغلاق">✕</button></div>' +
      '<div class="lbl">التنبيهات</div>' +
      '<div id="ntf-body"></div>' +
      '<button class="btn" id="ntf-test">جرّب الأذان دلوقتي (إشعار بعد ٢٠ ثانية)</button>' +
      '<button class="btn" id="ntf-perms">صلاحيات دقيقة: منع توفير البطارية</button>' +
      '<button class="btn main" id="ntf-save">حفظ وإعادة الجدولة</button>' +
      '<p class="note" id="ntf-status"></p>' +
      '<p class="note">التنبيهات بتتجدول على الجهاز نفسه (مش محتاجة نت) وبتتعاد كل مرة تفتح التطبيق. ' +
      'لو قفلت التطبيق من مدير التطبيقات (Force stop) أندرويد بيلغي التنبيهات لحد ما تفتحه تاني.</p>' +
      '</div>';
    document.body.appendChild(sheet);

    var card = el("div", "card");
    card.id = "ntf-card";
    card.innerHTML =
      '<div class="muted" style="font-size:13px" id="ntf-sum">الإشعارات</div>' +
      '<div class="rowbtns" style="margin-top:8px"><button id="ntf-open">الأذان والإشعارات</button></div>';
    var host = document.getElementById("view-prayer");
    if (host) host.appendChild(card);

    sheet.querySelector("#ntf-x").onclick = close;
    sheet.onclick = function (e) { if (e.target === sheet) close(); };
    var openBtn = document.getElementById("ntf-open");
    if (openBtn) openBtn.onclick = open;

    document.getElementById("ntf-test").onclick = function () {
      status("بيتجهّز إشعار تجريبي بعد ٢٠ ثانية… اقفل الشاشة واستنى.");
      testNotification(20).then(function (r) {
        if (r.mode === "web") status("الاختبار بيشتغل على تطبيق أندرويد بس.");
        else status("اتجدول إشعار الساعة " + r.at.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }) +
          ". لو مقفلتش الشاشة، هتلاقيه في شريط الإشعارات.");
      });
    };
    document.getElementById("ntf-perms").onclick = function () {
      requestBatteryExemption().then(function (ok) {
        status(ok ? "افتح الخيار اللي ظهر واختار «السماح» عشان أندرويد ما يقفلش التنبيهات." :
          "الخيار ده متاح على تطبيق أندرويد بس.");
      });
    };
    document.getElementById("ntf-save").onclick = function () {
      saveSettings(readUI());
      reschedule().then(function (r) {
        status(r.mode === "web" ? "الإعدادات اتحفظت. الجدولة بتشتغل على تطبيق أندرويد." :
          (r.scheduled ? "اتجدول " + r.scheduled + " تنبيه للأيام السبعة الجاية." : "الإشعارات متقفلة حاليًا."));
        refreshSummary();
      });
    };
    document.getElementById("ntf-body").addEventListener("click", function (e) {
      var sw = e.target.closest(".sw");
      if (sw) { sw.classList.toggle("on"); saveSettings(readUI()); }
    });
    document.getElementById("ntf-body").addEventListener("change", function (e) {
      if (e.target.type === "time") saveSettings(readUI());
    });
  }

  function status(t) {
    var s = document.getElementById("ntf-status");
    if (s) s.textContent = t || "";
  }

  function row(name, sub, on, attrs) {
    return '<div class="r"><div><div class="n">' + name + "</div>" +
      (sub ? '<div class="sub">' + sub + "</div>" : "") + "</div>" +
      '<button class="sw' + (on ? " on" : "") + '" ' + (attrs || "") + "></button></div>";
  }

  function renderBody() {
    var s = settings(), h = "";
    h += row("تشغيل الإشعارات", "الأذان وتذكيرات الأذكار", s.enabled, 'data-k="enabled"');
    h += '<div class="lbl">الصلوات</div>';
    for (var i = 0; i < PRAYERS.length; i++) {
      var t = timesFor(new Date())[PRAYERS[i][0]];
      h += row(PRAYERS[i][1], arTime(t), s.prayers[PRAYERS[i][0]], 'data-k="prayer:' + PRAYERS[i][0] + '"');
    }
    h += '<div class="lbl">صوت الأذان</div>';
    h += row("تشغيل صوت الأذان", s.adhanSound ? "أذان كامل عند كل صلاة" : "نغمة النظام الافتراضية", s.adhanSound, 'data-k="adhanSound"');
    h += '<div class="lbl">تذكيرات الأذكار</div>';
    for (var j = 0; j < ADHKAR.length; j++) {
      var a = ADHKAR[j];
      h += '<div class="r"><div><div class="n">' + a[1] + "</div></div>" +
        '<div style="display:flex;align-items:center;gap:8px">' +
        '<input type="time" data-t="' + a[0] + '" value="' + s.adhkar[a[0]].time + '">' +
        '<button class="sw' + (s.adhkar[a[0]].on ? " on" : "") + '" data-k="adhkar:' + a[0] + '"></button></div></div>';
    }
    document.getElementById("ntf-body").innerHTML = h;
  }

  function readUI() {
    var s = settings();
    var nodes = document.querySelectorAll("#ntf-body .sw");
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute("data-k"), on = nodes[i].classList.contains("on");
      if (!k) continue;
      if (k === "enabled") s.enabled = on;
      else if (k === "adhanSound") s.adhanSound = on;
      else if (k.indexOf("prayer:") === 0) s.prayers[k.slice(7)] = on;
      else if (k.indexOf("adhkar:") === 0) s.adhkar[k.slice(7)].on = on;
    }
    var ts = document.querySelectorAll("#ntf-body input[type=time]");
    for (var j = 0; j < ts.length; j++) {
      var key = ts[j].getAttribute("data-t");
      if (key && /^\d\d:\d\d$/.test(ts[j].value)) s.adhkar[key].time = ts[j].value;
    }
    return s;
  }

  function refreshSummary() {
    var s = settings(), el2 = document.getElementById("ntf-sum");
    if (!el2) return;
    if (!s.enabled) { el2.textContent = "الإشعارات مقفولة — اضغط للتفعيل"; return; }
    var n = 0;
    for (var k in s.prayers) if (s.prayers[k]) n++;
    var a = [];
    for (var j = 0; j < ADHKAR.length; j++) if (s.adhkar[ADHKAR[j][0]].on) a.push(ADHKAR[j][1].replace("أذكار ", ""));
    el2.textContent = "مفعّلة — " + (n ? n + " صلوات" : "مفيش صلوات") +
      (a.length ? " + " + a.join(" و") : "") + (s.adhanSound ? " — بصوت الأذان" : "");
  }

  function open() {
    renderBody();
    refreshSummary();
    status("");
    document.getElementById("ntf-sheet").classList.add("open");
  }
  function close() {
    document.getElementById("ntf-sheet").classList.remove("open");
  }

  var api = {
    prayerTimes: timesFor,
    settings: settings,
    saveSettings: saveSettings,
    buildSchedule: buildSchedule,
    reschedule: reschedule,
    pushWidget: pushWidget,
    nextPrayer: nextPrayer,
    upcoming: upcoming,
    testNotification: testNotification,
    pendingCount: pendingCount,
    batteryStatus: batteryStatus,
    requestBatteryExemption: requestBatteryExemption,
    open: open
  };
  window.AdhkarNotifications = api;

  function boot() {
    buildUI();
    refreshSummary();
    reschedule();
    pushWidget();
    batteryStatus().then(function (ok) {
      if (ok === false) {
        var b = document.getElementById("ntf-perms");
        if (b) b.textContent = "صلاحيات دقيقة: توفير البطارية لسه شغال (اضغط للسماح)";
      }
    });
  }
  if (document.readyState === "complete" || document.readyState === "interactive") setTimeout(boot, 0);
  else document.addEventListener("DOMContentLoaded", boot);
})();
