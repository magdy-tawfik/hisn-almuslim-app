/* ٣.٠: مشغل صغير ثابت تحت — بيظهر طول ما فيه سورة شغالة أو متوقفة مؤقتًا،
   وبيختفي في شاشة القارئ وفي المشغل الكامل. الضغط عليه بيفتح المشغل الكامل. */
(function () {
  var S = function (p, w) {
    return '<svg viewBox="0 0 24 24" width="' + (w || 20) + '" height="' + (w || 20) +
      '" fill="currentColor" stroke="none">' + p + '</svg>';
  };
  var PLAY = S('<path d="M8 5.5v13l11-6.5z"/>', 18);
  var PAUSE = S('<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>', 18);
  var CLOSE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  var bar = null, tick = null;

  function st() { return (window.__qState && window.__qState()) || { playing: false, surah: null, index: -1, audio: null, name: '', total: 0 }; }
  function ar(s) { return String(s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function view() { var v = document.querySelector('.view.active'); return v ? v.id.replace('view-', '') : ''; }
  function name(n) { return window.surahName ? window.surahName(n) : (n || ''); }

  function build() {
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'qmini';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'المشغل الصغير');
    bar.innerHTML =
      '<button class="qm-play" type="button" aria-label="تشغيل/إيقاف">' + PLAY + '</button>' +
      '<button class="qm-body" type="button">' +
        '<span class="qm-t" id="qm-title">سورة —</span>' +
        '<span class="qm-s" id="qm-sub">المنشاوي المرتل</span>' +
      '</button>' +
      '<button class="qm-x" type="button" aria-label="إغلاق المشغل">' + CLOSE + '</button>' +
      '<span class="qm-prog"><i id="qm-fill"></i></span>';
    document.body.appendChild(bar);

    bar.querySelector('.qm-play').onclick = function (e) {
      e.stopPropagation();
      if (window.toggleSurahAudio) window.toggleSurahAudio();
      setTimeout(sync, 120);
    };
    bar.querySelector('.qm-body').onclick = function () {
      if (window.pfullOpen) window.pfullOpen();
    };
    bar.querySelector('.qm-x').onclick = function (e) {
      e.stopPropagation();
      if (window.stopQuranAudio) window.stopQuranAudio();
      sync();
    };
  }

  function sync() {
    build();
    var s = st();
    var v = view();
    var show = s.surah != null && v !== 'reader' && !document.body.classList.contains('pf-open');
    bar.classList.toggle('on', show);
    document.body.classList.toggle('qmini-on', show);
    if (!show) return;

    var t = document.getElementById('qm-title');
    if (t) t.textContent = 'سورة ' + name(s.surah);
    var sub = document.getElementById('qm-sub');
    if (sub) {
      var parts = ['المنشاوي المرتل'];
      if (s.total) parts.push('الآية ' + ar((s.index >= 0 ? s.index : 0) + 1) + ' من ' + ar(s.total));
      sub.textContent = parts.join(' · ');
    }
    var p = bar.querySelector('.qm-play');
    if (p) p.innerHTML = s.playing ? PAUSE : PLAY;
    bar.classList.toggle('playing', !!s.playing);

    var f = document.getElementById('qm-fill');
    var a = s.audio;
    if (f) {
      var pct = (a && isFinite(a.duration) && a.duration > 0) ? (a.currentTime / a.duration) * 100 : 0;
      f.style.width = Math.max(0, Math.min(100, pct)) + '%';
    }
  }

  function init() {
    build();
    if (tick) clearInterval(tick);
    tick = setInterval(sync, 700);
    // أول رسم بعد فتح شاشة
    var origShow = window.showView;
    if (typeof origShow === 'function') {
      window.showView = function () {
        var r = origShow.apply(this, arguments);
        setTimeout(sync, 200);
        return r;
      };
    }
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
