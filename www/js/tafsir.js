/* لوحة التفسير تحت الآية: ميسّر (مدمج أوفلاين) + السعدي + ابن كثير (تنزيل اختياري مرة واحدة) */
(function(){
  var TABS = [['muyassar', 'الميسّر', true], ['saadi', 'السعدي', false], ['ibnkathir', 'ابن كثير', false]];
  var mem = {}, cur = { s: 0, i: 0, tab: 'muyassar' };
  var css = document.createElement('style');
  css.textContent = '#tf-sheet{position:fixed;left:0;right:0;bottom:0;height:38vh;max-height:92vh;background:var(--card,#fff);color:var(--text,#111);border-radius:22px 22px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.25);z-index:60;display:none;flex-direction:column;transition:height .18s ease}' +
    '#tf-sheet.open{display:flex}#tf-grip{padding:10px 0 6px;touch-action:none;cursor:grab}#tf-grip i{display:block;width:44px;height:5px;border-radius:3px;background:#9aa;margin:0 auto}' +
    '#tf-head{display:flex;align-items:center;gap:6px;padding:0 14px 8px}#tf-head .tabs{display:flex;gap:6px;flex:1}' +
    '#tf-head button{border:1px solid var(--line,#ccd);background:transparent;color:inherit;border-radius:14px;padding:6px 12px;font:inherit;font-size:14px}' +
    '#tf-head button.on{background:#0e7a63;color:#fff;border-color:#0e7a63}#tf-body{flex:1;overflow:auto;padding:4px 18px 28px;font-size:18px;line-height:2;white-space:pre-wrap;overscroll-behavior:contain}' +
    '#tf-title{font-size:13px;color:#789;padding:0 18px}.ay.tf-on{background:rgba(14,122,99,.18);border-radius:6px}body.tf-open #view-reader{padding-bottom:42vh}';
  document.head.appendChild(css);
  var sh = document.createElement('div'); sh.id = 'tf-sheet';
  sh.innerHTML = '<div id="tf-grip"><i></i></div><div id="tf-head"><div class="tabs"></div><button id="tf-play" aria-label="تشغيل الآية">▶</button><button id="tf-x" aria-label="إغلاق">✕</button></div><div id="tf-title"></div><div id="tf-body"></div>';
  document.body.appendChild(sh);
  function pad(n){ return ('00' + n).slice(-3); }
  function loadSet(tab, s){
    var k = tab + s; if (mem[k]) return Promise.resolve(mem[k]);
    return fetch('data/tafsir/' + tab + '/' + pad(s) + '.json').then(function(r){ if (!r.ok) throw 0; return r.json(); }).then(function(j){ return mem[k] = j; });
  }
  function installed(tab){ return true; }
  function tabs(){
    sh.querySelector('.tabs').innerHTML = TABS.map(function(t){ return '<button data-t="' + t[0] + '" class="' + (cur.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('');
  }
  function show(){
    var b = document.getElementById('tf-body'); tabs();
    document.getElementById('tf-title').textContent = 'سورة ' + (window.surahName ? window.surahName(cur.s) : DATA.quran[cur.s - 1][1]) + ' — آية ' + arNum(cur.i + 1);
    if (!installed(cur.tab)){
      b.innerHTML = '<div style="text-align:center;padding:24px"><button id="tf-dl" style="background:#0e7a63;color:#fff;border:0;border-radius:14px;padding:12px 22px;font:inherit">نزّل التفسير</button><div id="tf-st" style="margin-top:10px;color:#789;font-size:14px"></div></div>';
      document.getElementById('tf-dl').onclick = download; return;
    }
    b.textContent = '…';
    loadSet(cur.tab, cur.s).then(function(j){ var k = cur.i + 1, t = j[String(k)], pre = ''; while (!t && k > 1){ k--; t = j[String(k)]; pre = 'تفسير الآيات من ' + arNum(k) + ' إلى ' + arNum(cur.i + 1) + ':\n\n'; } b.textContent = t ? pre + t : 'لا يوجد تفسير لهذه الآية.'; b.scrollTop = 0; })
      .catch(function(){ b.innerHTML = '<div style="text-align:center;padding:24px;color:#789">التفسير غير متاح الآن، جرّب بعد الاتصال بالإنترنت.</div>'; });
  }
  function download(){
    var tab = cur.tab, st = document.getElementById('tf-st'), n = 0, ok = true;
    document.getElementById('tf-dl').disabled = true;
    caches.open('tafsir-' + tab).then(function(c){
      var seq = Promise.resolve();
      for (var s = 1; s <= 114; s++) (function(s){ seq = seq.then(function(){
        return fetch('data/tafsir/' + tab + '/' + pad(s) + '.json').then(function(r){ if (!r.ok) throw 0; return c.put('data/tafsir/' + tab + '/' + pad(s) + '.json', r.clone()); })
          .then(function(){ st.textContent = arNum(++n) + ' / ' + arNum(114); }); }); })(s);
      return seq;
    }).then(function(){ localStorage.setItem('tafsir_dl_' + tab, '1'); show(); })
      .catch(function(){ st.textContent = 'تعذّر التنزيل، تأكد من الإنترنت وحاول تاني.'; document.getElementById('tf-dl').disabled = false; });
  }
  function open(i){
    var s = curSurah; cur.s = s; cur.i = i;
    document.querySelectorAll('#reader-text .ay.tf-on').forEach(function(e){ e.classList.remove('tf-on'); });
    var el = document.querySelector('#reader-text .ay[data-i="' + i + '"]'); if (el) el.classList.add('tf-on');
    sh.style.height = '38vh'; sh.classList.add('open'); document.body.classList.add('tf-open'); show();
    if (el) setTimeout(function(){ var r = el.getBoundingClientRect(), lim = innerHeight * 0.58; if (r.bottom > lim || r.top < 250) scrollBy(0, r.top - 270); }, 60);
  }
  function close(){ sh.classList.remove('open'); document.body.classList.remove('tf-open'); document.querySelectorAll('.ay.tf-on').forEach(function(e){ e.classList.remove('tf-on'); }); }
  document.getElementById('reader-text').addEventListener('click', function(e){
    var a = e.target.closest('.ay'); if (!a) return; e.stopImmediatePropagation(); open(+a.dataset.i);
  }, true);
  sh.addEventListener('click', function(e){
    var t = e.target.closest('button'); if (!t) return;
    if (t.id === 'tf-x') close(); else if (t.id === 'tf-play') playAyah(cur.i); else if (t.dataset.t){ cur.tab = t.dataset.t; show(); }
  });
  var y0 = null, h0 = 0, grip = document.getElementById('tf-grip');
  grip.addEventListener('pointerdown', function(e){ y0 = e.clientY; h0 = sh.offsetHeight; sh.style.transition = 'none'; grip.setPointerCapture(e.pointerId); });
  grip.addEventListener('pointermove', function(e){ if (y0 === null) return; sh.style.height = Math.max(120, Math.min(innerHeight * 0.92, h0 + (y0 - e.clientY))) + 'px'; });
  function end(e){ if (y0 === null) return; var d = y0 - e.clientY; y0 = null; sh.style.transition = '';
    var h = sh.offsetHeight; if (h < innerHeight * 0.22 || d < -90) close(); else sh.style.height = (h > innerHeight * 0.6 ? '88vh' : '38vh'); }
  grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
  var sv = window.showView; window.showView = function(v){ if (v !== 'reader') close(); return sv.apply(this, arguments); };
  var os = window.openSurah; window.openSurah = function(n){ close(); return os.apply(this, arguments); };
})();
