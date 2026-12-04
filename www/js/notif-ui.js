/* شاشة إعدادات التنبيهات (داخل «مواقيت الصلاة») — فوق AdhkarNotifications */
(function(){
  var A = window.AdhkarNotifications;
  function $(i){ return document.getElementById(i); }
  function native(){ return !!(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications); }
  window.notifUiRender = function(){
    if (!A || !$('nt-enabled')) return;
    var s = A.settings();
    $('nt-enabled').checked = s.enabled !== false;
    $('nt-prayer').checked = s.prayerAlerts !== false;
    $('nt-adhkar').checked = s.adhkarReminders !== false;
    $('nt-prayer').disabled = $('nt-adhkar').disabled = !$('nt-enabled').checked;
    $('nt-status').textContent = (native() ? 'التنبيهات شغالة على الجهاز' : 'التنبيهات بتشتغل داخل تطبيق الأندرويد بس (مش في المتصفح)') + ' — المدينة: ' + s.city + '. تتغير بتغيير المدينة فوق.';
    var box = $('nt-preview');
    if (s.enabled === false){ box.innerHTML = ''; return; }
    var list = A.buildSchedule(s, 2).slice(0, 5).sort(function(a,b){ return a.schedule.at - b.schedule.at; });
    box.innerHTML = '<div class="muted" style="margin-top:8px">أقرب التنبيهات:</div>' + list.map(function(n){
      return '<div class="prayer-row"><span>' + n.title + '</span><span class="t">' + n.schedule.at.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'}) + '</span></div>';
    }).join('');
  };
  window.notifUiSave = function(){
    var s = A.settings();
    A.saveSettings({ enabled: $('nt-enabled').checked, prayerAlerts: $('nt-prayer').checked, adhkarReminders: $('nt-adhkar').checked, lat: s.lat, lon: s.lon, city: s.city });
    notifUiRender();
    A.reschedule();
  };
  // أعد الجدولة وحدّث العرض لما المدينة تتغير
  ['onCityChange','applyCustomCoords','useMyLocation'].forEach(function(fn){
    var orig = window[fn]; if (typeof orig !== 'function') return;
    window[fn] = function(){ var r = orig.apply(this, arguments); setTimeout(function(){ notifUiRender(); A.reschedule(); }, 1500); return r; };
  });
})();
