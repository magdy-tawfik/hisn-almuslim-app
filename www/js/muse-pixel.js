/* شاشات ميوز بالبكسل — طبقة عرض فوق منطق التطبيق الحالي */
(function () {
  var U = function (n) { return 'calc(' + n + ' * var(--u))'; };
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function curK() { return (new Date().getHours() >= 15) ? 'evening' : 'morning'; }
  function listItems() { return SECTIONS[curK()].items(); }
  function prog(k) { return (typeof progress !== 'undefined' && progress && progress[k]) || {}; }
  function doneOf(k, i, it) {
    var need = it.r || 1, p = prog(k), rem = (p[i] == null) ? need : p[i];
    return Math.max(0, Math.min(need, need - rem));
  }
  function pctOf(done, need) { return need ? Math.round(done / need * 100) : 0; }

  /* ---------------- قائمة الأذكار ---------------- */
  function listHTML() {
    var k = curK(), its = listItems(), n = its.length;
    var cards = its.map(function (it, i) {
      var need = it.r || 1, done = doneOf(k, i, it), pct = pctOf(done, need), full = done >= need;
      return '<div class="mp-cd" style="top:' + U(i * 15.6) + '" onclick="openSection(\'' + k + '\')">' +
        '<div class="mp-gl"></div><div class="mp-st"></div>' +
        '<img class="mp-md" src="assets/muse-pixel/medallion.png" alt="">' +
        '<div class="mp-bd">' +
          '<div class="mp-dk">' + it.t + '</div>' +
          '<div class="mp-ds">' + (it.note ? it.note : ar(need) + ' مرة') + '</div>' +
        '</div>' +
        '<div class="mp-bg"><span class="num">' + ar(need) + '</span>' +
          '<span class="of">' + ar(done) + ' / ' + ar(need) + '</span>' +
          '<span class="pct">' + (full ? 'مكتمل' : '٪' + ar(pct)) + '</span></div>' +
        '<div class="mp-br"><i style="width:' + Math.max(2, pct) + '%"></i></div>' +
      '</div>';
    }).join('');
    var h = 24.8 + n * 15.6 + 9;
    return '<div class="mpx mpx-list" style="height:' + U(h) + '">' +
      '<div class="mp-pn"></div>' +
      '<h1 class="mp-tt">الأذكار</h1>' +
      '<p class="mp-sb">' + (k === 'evening' ? 'الأذكار المسائية' : 'الأذكار الصباحية') + ' - ' + ar(n) + ' أذكار</p>' +
      '<div class="mp-cds">' + cards + '</div>' +
    '</div>';
  }

  function buildHome() {
    var el = document.getElementById('ms-home');
    if (!el) return;
    el.innerHTML = listHTML();
  }

  /* ---------------- شاشة الذكر ---------------- */
  var idxMap = {};
  function dItems() { return sectionInfo(curSection).items(); }
  function dIdx() {
    var n = dItems().length, i = idxMap[curSection] || 0;
    if (i > n - 1) i = n - 1; if (i < 0) i = 0;
    idxMap[curSection] = i; return i;
  }
  function ringSVG(pct) {
    var C = 2 * Math.PI * 71, dash = (C * pct / 100).toFixed(1);
    return '<svg viewBox="0 0 150 150">' +
      '<circle cx="75" cy="75" r="71" fill="none" stroke="rgba(226,192,132,.20)" stroke-width="1.6"/>' +
      '<circle cx="75" cy="75" r="71" fill="none" stroke="url(#mpxg)" stroke-width="2.6" stroke-linecap="round" ' +
      'stroke-dasharray="' + dash + ' ' + C.toFixed(1) + '" transform="rotate(-90 75 75)" ' +
      'style="filter:drop-shadow(0 0 3px rgba(252,232,185,.95))"/>' +
      '<defs><linearGradient id="mpxg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#fffaea"/><stop offset=".5" stop-color="#f0d9a8"/><stop offset="1" stop-color="#c8a466"/>' +
      '</linearGradient></defs></svg>';
  }
  function detailHTML() {
    var info = sectionInfo(curSection), its = dItems(), i = dIdx(), it = its[i];
    var need = it.r || 1, rem = remaining(curSection, i, need), done = need - rem;
    var pct = pctOf(done, need), full = rem === 0;
    var scale = 1;
    try { scale = parseFloat(localStorage.getItem('ms:scale') || '1') || 1; } catch (e) {}
    return '<div class="mpx mpx-detail" style="height:' + U(102.4) + '">' +
      '<div class="mp-pn"></div>' +
      '<h1 class="mp-tt">' + info.title + '</h1>' +
      '<div class="mp-cd" onclick="mpxTap()">' +
        '<div class="mp-gl"></div>' +
        '<div class="mp-dk" style="font-size:' + U(3.9 * scale) + '">' + it.t + '</div>' +
        '<div class="mp-ds">' + (it.note ? it.note : ar(need) + ' مرة') + '</div>' +
        '<div class="mp-rg">' + ringSVG(pct) +
          '<div class="mp-rn">' + ar(done) + ' / ' + ar(need) + '</div>' +
          '<div class="mp-rc">تم الذكر</div>' +
        '</div>' +
        '<div class="mp-tr"><i style="width:' + Math.max(2, pct) + '%"></i></div>' +
        '<div class="mp-tl l">' + ar(done) + '</div>' +
        '<div class="mp-tl r">' + ar(need) + '</div>' +
      '</div>' +
      '<div class="mp-bt primary" onclick="mpxNext()">التالي</div>' +
      '<div class="mp-bt ghost" onclick="mpxReset()">إعادة</div>' +
    '</div>';
  }
  function renderDetail() {
    var list = document.getElementById('sec-list');
    if (!list || !curSection) return;
    list.innerHTML = detailHTML();
    var old = document.querySelector('#view-section > .card'); if (old) old.style.display = 'none';
    var back = document.querySelector('#view-section > .iconbtn'); if (back) back.style.display = 'none';
  }

  window.mpxTap = function () { tapDhikr(dIdx()); };
  window.mpxNext = function () { var n = dItems().length; idxMap[curSection] = Math.min(n - 1, dIdx() + 1); renderDetail(); };
  window.mpxReset = function () { resetDhikr(dIdx()); };

  /* ---------------- التركيب ---------------- */
  window.renderSection = renderDetail;
  window.msHomeRefresh = buildHome;
  window.mpxBuildHome = buildHome;
  var _show = window.showView;
  window.showView = function (v) {
    var r = _show.apply(this, arguments);
    if (v === 'home') buildHome();
    return r;
  };
  try { (0, eval)('renderSection = window.renderSection; showView = window.showView;'); } catch (e) {}
  document.documentElement.classList.add('mpx-on');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(buildHome, 900); });
  else setTimeout(buildHome, 900);
})();
