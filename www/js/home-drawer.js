/* الرئيسية المقفولة: القرآن، المصحف الورقي، الأذكار، المواقيت والقبلة. الباقي في درج جانبي. */
(function(){
  var KEEP = ["showView('quran')", "location.href='mushaf.html'", "showView('hisn')", "showView('prayer')", "location.href='qibla.html'"];
  var GROUPS = [
    ['الأذكار والعبادة', ["openSection('morning')", "openSection('evening')", "openSection('salawat')", 'afterPrayerOpen()', 'situOpen()', 'dailyVerseOpen()', 'openFriday()', 'wirdOpen()', 'tasbihOpen()', 'comfortOpen()', 'fiqhOpen()', 'umrahOpen()', 'wordsOpen()']],
    ['الأدعية', ['qduaOpen()', 'openDuas()', 'mawaqifOpen()', "ruqyahOpen('menu')"]],
    ['تعلّم وتابع', ['asmaOpen()', 'siraOpen()', 'hifzOpen()', "showView('dalail')", "showView('calendar')", 'statsOpen()']]
  ];
  var dr, bd;
  function open(){ dr.classList.add('open'); bd.classList.add('open'); document.body.classList.add('dr-lock'); }
  function close(){ dr.classList.remove('open'); bd.classList.remove('open'); document.body.classList.remove('dr-lock'); }
  function build(){
    var home = document.getElementById('view-home'); if (!home || document.getElementById('hd-drawer')) return;
    var all = [].slice.call(home.querySelectorAll('button.tile'));
    var by = {}; all.forEach(function(b){ by[b.getAttribute('onclick')] = b; });
    // بلاطة القرآن الكريم تفتح المصحف الورقي (أو آخر صفحة)؛ بلاطة المصحف القديمة تُحذف
    var qb = by["showView('quran')"], mb = by["location.href='mushaf.html'"];
    if (mb){ mb.remove(); delete by["location.href='mushaf.html'"]; }
    if (qb){ qb.setAttribute('onclick', 'quranHome()'); by['quranHome()'] = qb; delete by["showView('quran')"];
      var t = qb.querySelector('.tile-sub'); if (t) t.textContent = 'المصحف الورقي — ٦٠٤ صفحة، ويكمل من آخر صفحة'; }
    var keep = ['quranHome()', "showView('hisn')", "showView('prayer')", "location.href='qibla.html'"];
    // شبكة صغيرة للمواقيت والقبلة
    var grid = document.createElement('div'); grid.className = 'tile-grid hd-two';
    var anchor = by["showView('hisn')"];
    ['showView(\'prayer\')', "location.href='qibla.html'"].forEach(function(k){ if (by[k]) grid.appendChild(by[k]); });
    if (anchor) anchor.parentNode.insertBefore(grid, anchor.nextSibling);
    // الدرج
    bd = document.createElement('div'); bd.id = 'hd-backdrop'; bd.onclick = close;
    dr = document.createElement('aside'); dr.id = 'hd-drawer'; dr.setAttribute('aria-label', 'القائمة');
    var h = '<div class="hd-head"><b>كل الأقسام</b><button class="hd-x" aria-label="إغلاق">✕</button></div><div class="hd-body"><button class="hd-search" onclick="openGlobalSearch()">🔍 بحث في الآيات والأذكار</button>';
    dr.innerHTML = h + '<button class="hd-search" onclick="location.href=\'hadith.html\'">📖 الحديث — الأربعون النووية والقدسية والكتب الستة</button>'+pinBtn()+'</div>';
    var body = dr.querySelector('.hd-body'), used = {};
    GROUPS.forEach(function(g){
      var sec = document.createElement('div'); sec.className = 'hd-sec'; sec.innerHTML = '<h4>' + g[0] + '</h4>';
      g[1].forEach(function(k){ if (by[k]){ sec.appendChild(by[k]); used[k] = 1; } });
      if (sec.children.length > 1) body.appendChild(sec);
    });
    var rest = all.filter(function(b){ var k = b.getAttribute('onclick'); return !used[k] && keep.indexOf(k) < 0 && k !== 'openGlobalSearch()'; });
    var gs = by['openGlobalSearch()']; if (gs) gs.style.display = 'none';
    if (rest.length){ var s2 = document.createElement('div'); s2.className = 'hd-sec'; s2.innerHTML = '<h4>أقسام أخرى</h4>'; rest.forEach(function(b){ s2.appendChild(b); }); body.appendChild(s2); }
    var idx = document.createElement('div'); idx.className = 'hd-sec'; idx.innerHTML = '<h4>القرآن</h4><div class="hd-row"><button onclick="showView(\'quran\')">فهرس السور (٢٦٦٦ ← النص)</button></div>'.replace(' (٢٦٦٦ ← النص)', ''); body.insertBefore(idx, body.children[1]);
    var tools = document.createElement('div'); tools.className = 'hd-sec'; tools.innerHTML = '<h4>المظهر</h4><div class="hd-row"><button data-b="night-btn">🌙 وضع الليل الهادئ</button><button data-b="theme-btn">◐ فاتح / داكن</button></div>';
    body.appendChild(tools);
    document.body.appendChild(bd); document.body.appendChild(dr);
    dr.addEventListener('click', function(e){
      if (e.target.closest('.hd-x')) return close();
      var tb = e.target.closest('[data-b]'); if (tb){ var o = document.getElementById(tb.dataset.b); if (o) o.click(); return; }
      if (e.target.closest('button.tile, .hd-search')) setTimeout(close, 0);
    });
    var x0 = null; dr.addEventListener('pointerdown', function(e){ x0 = e.clientX; });
    dr.addEventListener('pointermove', function(e){ if (x0 !== null && e.clientX - x0 > 70){ x0 = null; close(); } });
    dr.addEventListener('pointerup', function(){ x0 = null; });
    // زر القائمة في الرأس
    var hdr = document.querySelector('header'), nb = document.getElementById('night-btn');
    var mbn = document.createElement('button'); mbn.className = 'iconbtn'; mbn.id = 'menu-btn'; mbn.setAttribute('aria-label', 'القائمة');
    mbn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    mbn.onclick = open; (nb ? nb.parentNode : hdr).insertBefore(mbn, nb || null);
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
  }
  window.hdOpen = open; window.hdClose = close;
  if (document.readyState === 'complete') build(); else window.addEventListener('load', function(){ setTimeout(build, 50); });

  /* زرار تثبيت ودجت آية اليوم: على أندرويد بينده الجسر الأصلي، وعلى الويب بيشرح الخطوات. */
  function pinBtn(){
    return '<button class="hd-search" onclick="(function(){try{if(window.HisnWidget&&HisnWidget.pinAyahWidget())return;}catch(e){}alert(\'اضغط مطوّلاً على الشاشة الرئيسية ← الودجتات ← حصن المسلم ← آية اليوم\');})()">📌 ثبّت ودجت آية اليوم</button>';
  }
})();
