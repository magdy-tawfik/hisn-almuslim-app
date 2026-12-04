/* المصحف — شريط الجزء. بيقرا رقم الصفحة المعروض بس، ومش بيلمس منطق التصفح. */
(function () {
  var JUZ = [1,22,42,62,82,102,121,141,161,181,201,221,241,261,281,301,321,341,361,381,401,421,441,461,481,501,521,541,561,581,601];
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function toNum(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var k = AR.indexOf(s[i]);
      out += k > -1 ? String(k) : (/\d/.test(s[i]) ? s[i] : '');
    }
    return parseInt(out, 10) || 0;
  }
  function juzOf(p) {
    var j = 1;
    for (var i = 0; i < JUZ.length; i++) { if (p >= JUZ[i]) j = i + 1; }
    return j;
  }
  function toAr(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function chip() {
    var head = document.querySelector('header');
    var pn = document.getElementById('pagenum');
    if (!head || !pn) return;
    var el = document.getElementById('juz-chip');
    if (!el) {
      el = document.createElement('div');
      el.id = 'juz-chip';
      var label = document.getElementById('page-label');
      if (label && label.parentNode === head) head.insertBefore(el, label.nextSibling);
      else head.appendChild(el);
    }
    var p = toNum(pn.textContent);
    if (p > 0) el.textContent = 'الجزء ' + toAr(juzOf(p));
  }
  function watchPlayer() {
    var pl = document.getElementById('player');
    if (!pl) return;
    var sync = function () {
      document.body.classList.toggle('player-open', !pl.hasAttribute('hidden'));
    };
    sync();
    if (window.MutationObserver) new MutationObserver(sync).observe(pl, { attributes: true, attributeFilter: ['hidden'] });
  }
  function boot() {
    watchPlayer();
    chip();
    var pn = document.getElementById('pagenum');
    if (pn && window.MutationObserver) {
      new MutationObserver(chip).observe(pn, { childList: true, characterData: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
