/* مشغل السورة: شريط رفيع فوق التاب بار، ما يغطّي الآيات. الكامل يفتح بشيت. */
(function(){
  function el(id){ return document.getElementById(id); }
  function close(){
    var p = el('quran-player'), b = el('qp-backdrop');
    if (p) p.classList.remove('qp-open');
    if (b) b.classList.remove('on');
    var m = document.querySelector('.qp-more'); if (m) m.setAttribute('aria-expanded', 'false');
  }
  window.qpSheetToggle = function(){
    var p = el('quran-player'), b = el('qp-backdrop'); if (!p) return;
    var open = !p.classList.contains('qp-open');
    p.classList.toggle('qp-open', open);
    if (b) b.classList.toggle('on', open);
    var m = document.querySelector('.qp-more'); if (m) m.setAttribute('aria-expanded', open ? 'true' : 'false');
    place();
  };
  function place(){
    var nav = document.querySelector('nav.nav5'), p = el('quran-player'), d = el('qp-dock');
    if (!nav || !p) return;
    var nh = nav.offsetHeight || 0, bot = nh + 6;
    document.documentElement.style.setProperty('--qp-bot', bot + 'px');
    if (d) document.documentElement.style.setProperty('--qp-dock-h', (bot + p.offsetHeight + 4) + 'px');
  }
  window.qpPlace = place;
  var sv = window.showView;
  if (typeof sv === 'function') window.showView = function(v){ if (v !== 'reader') close(); else setTimeout(place, 30); return sv.apply(this, arguments); };
  window.addEventListener('resize', place);
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(place, 300); });
})();
