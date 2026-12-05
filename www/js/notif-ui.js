/* شاشة إعدادات التنبيهات (داخل «مواقيت الصلاة») — فوق AdhkarNotifications */
(function () {
  var A = window.AdhkarNotifications;
  function $(i) { return document.getElementById(i); }
  function native() { return !!(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications); }
  var SOUND_LABEL = { adhan: "أذان", tone: "نغمة قصيرة", silent: "صامت" };

  window.notifUiRender = function () {
    if (!A || !$('nt-enabled')) return;
    var s = A.settings();
    $('nt-enabled').checked = s.enabled !== false;
    $('nt-prayer').checked = s.prayerAlerts !== false;
    $('nt-adhkar').checked = s.adhkarReminders !== false;
    if ($('nt-sound')) $('nt-sound').value = s.sound || 'adhan';
    if ($('nt-pre')) $('nt-pre').value = String(s.preAlert || 0);

    var off = !$('nt-enabled').checked;
    ['nt-prayer', 'nt-adhkar', 'nt-sound', 'nt-pre'].forEach(function (id) {
      if ($(id)) $(id).disabled = off;
    });

    var line;
    if (!native()) {
      line = 'التنبيهات بتشتغل جوه تطبيق الأندرويد بس (مش في المتصفح).';
    } else {
      var r = A.lastResult ? A.lastResult() : null;
      if (r && r.denied) line = 'الإشعارات مرفوضة من إعدادات الموبايل — فعّلها من إعدادات التطبيق.';
      else if (r && r.error) line = 'حصلت مشكلة في الجدولة: ' + r.error;
      else if (off) line = 'التنبيهات متوقفة.';
      else line = 'التنبيهات شغالة — ' + ((r && r.scheduled) || 0) + ' إشعار مجدول لـ٧ أيام، الصوت: ' + (SOUND_LABEL[s.sound] || 'أذان') + '.';
    }
    $('nt-status').textContent = line + ' المدينة: ' + s.city + ' — تتغير بتغيير المدينة فوق.';

    // إذن «في المعاد بالظبط» — يظهر بس على أندرويد ١٢+
    var row = $('nt-perm-row');
    if (row) {
      if (!native() || off || !A.exactAlarmState) { row.style.display = 'none'; }
      else {
        A.exactAlarmState().then(function (st) {
          if (st === 'denied' || st === 'prompt' || st === 'prompt-with-rationale') {
            row.style.display = '';
            if ($('nt-perm-text')) $('nt-perm-text').textContent = 'التنبيه مش مضبوط على المعاد بالظبط — اسمح بالمنبّهات الدقيقة.';
          } else if (st === 'granted') {
            row.style.display = 'none';
          } else {
            row.style.display = 'none';
          }
        });
      }
    }

    var box = $('nt-preview');
    if (!box) return;
    if (s.enabled === false) { box.innerHTML = ''; return; }
    var list = A.buildSchedule(s, 2).slice(0, 5).sort(function (a, b) { return a.schedule.at - b.schedule.at; });
    box.innerHTML = '<div class="muted" style="margin-top:8px">أقرب التنبيهات:</div>' + list.map(function (n) {
      return '<div class="prayer-row"><span>' + n.title + '</span><span class="t">' +
        n.schedule.at.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }) + '</span></div>';
    }).join('');
  };

  window.notifUiSave = function () {
    var s = A.settings();
    A.saveSettings({
      enabled: $('nt-enabled').checked,
      prayerAlerts: $('nt-prayer').checked,
      adhkarReminders: $('nt-adhkar').checked,
      sound: $('nt-sound') ? $('nt-sound').value : (s.sound || 'adhan'),
      preAlert: $('nt-pre') ? Number($('nt-pre').value) || 0 : (s.preAlert || 0),
      lat: s.lat, lon: s.lon, city: s.city
    });
    notifUiRender();
    A.reschedule().then(function () { notifUiRender(); });
  };

  window.notifUiAskExact = function () {
    if (!A || !A.askExactAlarm) return;
    A.askExactAlarm().then(function () {
      setTimeout(function () { notifUiRender(); A.reschedule(); }, 1200);
    });
  };

  window.notifUiTest = function () {
    if (!A || !A.test) return;
    if (!native()) {
      if (window.toast) toast('الإشعار التجريبي بيظهر جوه تطبيق الأندرويد بس.');
      return;
    }
    A.test(10).then(function (r) {
      if (window.toast) {
        if (r && r.error) toast('مشكلة: ' + r.error);
        else toast('هيوصل إشعار صلاة بعد ١٠ ثواني — اقفل الشاشة أو اسحب شريط الإشعارات.');
      }
    });
  };

  // أعد الجدولة وحدّث العرض لما المدينة تتغير
  ['onCityChange', 'applyCustomCoords', 'useMyLocation'].forEach(function (fn) {
    var orig = window[fn]; if (typeof orig !== 'function') return;
    window[fn] = function () {
      var r = orig.apply(this, arguments);
      setTimeout(function () { notifUiRender(); A.reschedule(); }, 1500);
      return r;
    };
  });
})();
