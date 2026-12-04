/* مصحف الورق: صفحات SVG (٦٠٤) تُحمَّل صفحة صفحة وتُخزَّن للعمل بدون إنترنت. */
(function(){
  var BASES = (window.MUSHAF_LOCAL ? ['data/mushaf/'] : []).concat(['https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/']);
  var CACHE = 'mushaf-pages-v1', W = 345, H = 550;
  var mode = localStorage.getItem('reader_mode2') || 'paper';
  var page = 1, sc = 1, tx = 0, ty = 0, box, vp, stage, pgEl, ovEl, polys = [], loadSeq = 0, pend = null;
  function pad(n){ return ('00' + n).slice(-3); }
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pageOf(s, a){ var p = 1; for (var i = 0; i < 604; i++){ var f = MUSHAF_FIRST[i]; if (f[0] < s || (f[0] === s && f[1] <= a)) p = i + 1; else break; } return p; }
  function getRes(name){
    var i = 0;
    function tryNext(){
      if (i >= BASES.length) return Promise.reject(new Error('offline'));
      var url = BASES[i++] + name;
      return (window.caches ? caches.open(CACHE).then(function(c){ return c.match(url).then(function(hit){
        if (hit) return hit;
        return fetch(url).then(function(r){ if (!r.ok) throw 0; c.put(url, r.clone()); return r; });
      }); }) : fetch(url).then(function(r){ if (!r.ok) throw 0; return r; })).catch(tryNext);
    }
    return tryNext();
  }
  function build(){
    var view = document.getElementById('view-reader'), card = document.getElementById('reader-text').parentNode;
    var tg = document.createElement('div'); tg.className = 'mp-toggle'; tg.id = 'mp-toggle';
    tg.innerHTML = '<button data-m="paper">ورقي</button><button data-m="digital">رقمي</button>';
    var tc = document.getElementById('reader-title').closest('.card'); tc.id = 'reader-title-card';
    var back = view.querySelector(':scope > button.iconbtn'); var bar = document.createElement('div'); bar.className = 'mp-bar'; back.parentNode.insertBefore(bar, back); bar.appendChild(back); bar.appendChild(tg);
    box = document.createElement('div'); box.id = 'mp-box'; box.className = 'card mp-box';
    box.innerHTML = '<div class="mp-vp" id="mp-vp"><div class="mp-stage" id="mp-stage"><svg class="mp-bg" id="mp-bg" viewBox="0 0 345 550"></svg><div class="mp-pg" id="mp-pg"></div><svg class="mp-ov" id="mp-ov" viewBox="0 0 ' + W + ' ' + H + '"></svg></div><div class="mp-msg" id="mp-msg"></div></div>' +
      '<div class="mp-nav"><button id="mp-next" aria-label="الصفحة التالية">‹</button><span id="mp-num"></span><button id="mp-prev" aria-label="الصفحة السابقة">›</button></div>';
    card.parentNode.insertBefore(box, card);
    vp = box.querySelector('#mp-vp'); stage = box.querySelector('#mp-stage'); pgEl = box.querySelector('#mp-pg'); ovEl = box.querySelector('#mp-ov');
    var st = document.createElement('style');
    st.textContent = '.mp-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 8px}.mp-bar .iconbtn{height:34px;min-width:0;font-size:13px}.mp-toggle{display:flex;gap:0;margin:0;background:#e9efe9;border-radius:999px;padding:2px;border:1px solid #d6b25a}.mp-toggle button{border:0;background:none;padding:4px 14px;border-radius:999px;font:inherit;font-size:12.5px;font-weight:700;color:#0e5a49;min-width:54px}.mp-toggle button.on{background:#0e7a63;color:#fff;box-shadow:0 2px 8px rgba(14,122,99,.35)}' +
      '[data-theme="dark"] .mp-toggle{background:#1d2a26}[data-theme="dark"] .mp-toggle button{color:#9ad7c5}' +
      '.mp-box{padding:6px;background:#fffdf6;border:1.5px solid #d9b45a}.mp-vp{position:relative;overflow:hidden;touch-action:pan-y;margin:0 auto;direction:ltr;user-select:none}.mp-stage{position:absolute;left:0;top:0;transform-origin:0 0}' +
      '.mp-pg,.mp-pg svg{width:100%;height:100%;display:block}.mp-ov,.mp-bg{position:absolute;inset:0;width:100%;height:100%}.mp-bg{pointer-events:none}.mp-ov polygon{fill:transparent;cursor:pointer}.mp-ov polygon.on{fill:rgba(14,122,99,.22);stroke:#d9b45a;stroke-width:.8}' +
      '.mp-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#789;font-size:14px;text-align:center;padding:20px;pointer-events:none}' +
      '.mp-nav{display:flex;justify-content:space-between;align-items:center;padding:8px 4px 2px;direction:ltr}.mp-nav button{width:44px;height:38px;border:1.5px solid #d9b45a;background:#fff;border-radius:12px;font-size:20px;color:#0e5a49}#mp-num{font-weight:700;color:#0e5a49}' +
      '[data-theme="dark"] .mp-box{background:#141c19;border-color:#8a6f2a}[data-theme="dark"] .mp-pg{filter:invert(1) hue-rotate(180deg)}[data-theme="dark"] .mp-nav button{background:#1d2a26;color:#9ad7c5}[data-theme="dark"] #mp-num{color:#9ad7c5}' +
      'body.mp-on #reader-text-card,body.mp-on #oa-box{display:none}body.mp-on .qplayer{position:static!important}body.mp-on:not(.mp-pl) #quran-player{display:none}body.mp-on #reader-title-card{display:none}';
    document.head.appendChild(st);
    card.id = 'reader-text-card';
    tg.addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) setMode(b.dataset.m); });
    box.querySelector('#mp-next').onclick = function(){ go(page + 1); };
    box.querySelector('#mp-prev').onclick = function(){ go(page - 1); };
    gestures();
    new MutationObserver(sync).observe(document.getElementById('reader-text'), {subtree: true, attributes: true, attributeFilter: ['class']});
    setMode(mode, true);
  }
  function fit(){
    var w = Math.min(box.clientWidth - 14, 560);
    var s = w / W; vp.style.width = (W * s) + 'px'; vp.style.height = (H * s) + 'px';
    stage.style.width = (W * s) + 'px'; stage.style.height = (H * s) + 'px'; vp._s = s; apply();
  }
  function apply(){ var w = vp.clientWidth, h = vp.clientHeight;
    tx = Math.min(0, Math.max(w - w * sc, tx)); ty = Math.min(0, Math.max(h - h * sc, ty));
    vp.style.touchAction = sc > 1 ? 'none' : 'pan-y';
    stage.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')'; }
  function setMode(m, init){
    mode = m; localStorage.setItem('reader_mode2', m);
    document.body.classList.toggle('mp-on', m === 'paper');
    box.style.display = m === 'paper' ? '' : 'none';
    document.querySelectorAll('#mp-toggle button').forEach(function(b){ b.classList.toggle('on', b.dataset.m === m); });
    if (m === 'paper' && document.getElementById('view-reader').classList.contains('active')){ fit(); go(pageOf(curSurah, 1)); }
  }
  function go(p){
    if (p < 1 || p > 604) return; page = p; sc = 1; tx = ty = 0; apply();
    localStorage.setItem('mushaf_last_page', p); var my = ++loadSeq; document.getElementById('mp-num').textContent = 'صفحة ' + ar(p) + ' / ' + ar(604);
    var msg = document.getElementById('mp-msg'); msg.textContent = 'جارٍ تحميل الصفحة…';
    Promise.all([getRes(pad(p) + '.svg').then(function(r){ return r.text(); }), getRes(pad(p) + '.json').then(function(r){ return r.json(); })]).then(function(a){
      if (my !== loadSeq) return;
      pgEl.innerHTML = a[0]; polys = a[1]; msg.textContent = '';
      var sv = pgEl.querySelector('svg'); if (sv && sv.getAttribute('viewBox')) ovEl.setAttribute('viewBox', sv.getAttribute('viewBox'));
      ovEl.innerHTML = polys.map(function(o, i){ return '<polygon data-s="' + o.surahNumber + '" data-a="' + o.ayahNumber + '" points="' + o.polygon + '"></polygon>'; }).join('');
      decorate();
      sync();
      [p + 1, p - 1].forEach(function(q){ if (q > 0 && q < 605) { getRes(pad(q) + '.svg').catch(function(){}); getRes(pad(q) + '.json').catch(function(){}); } });
      if (pend){ var t = pend; pend = null; tap(t[0], t[1]); }
    }).catch(function(){ if (my === loadSeq) msg.textContent = 'الصفحة دي محتاجة إنترنت أول مرة، وبعدها تفتح بدون نت.'; });
  }
  function decorate(){
    var bg = document.getElementById('mp-bg'), sv = pgEl.querySelector('svg'); bg.innerHTML = '';
    if (!sv) return; var vb = (sv.getAttribute('viewBox') || '0 0 345 550').split(/\s+/).map(Number); bg.setAttribute('viewBox', vb.join(' '));
    if (vb[1] > -10) return; /* الصفحات القصيرة (١ و٢): إطار وشريط اسم السورة */
    try {
      var g = sv.querySelector('#content > g'), m = (sv.querySelector('g[transform^="matrix"]').getAttribute('transform').match(/-?[\d.]+/g) || []).map(Number);
      var tr = (g.getAttribute('transform').match(/-?[\d.]+/g) || [0, 0]).map(Number), bb = g.getBBox();
      var cx = m[0] * (tr[0] + bb.x + bb.width / 2) + m[4], cy = m[3] * (tr[1] + bb.y + bb.height / 2) + m[5];
      var xs = [], ys = []; polys.forEach(function(o){ var n = (o.polygon.match(/-?\d+\.?\d*/g) || []).map(Number); for (var i = 0; i + 1 < n.length; i += 2){ xs.push(n[i]); ys.push(n[i + 1]); } });
      var x0 = Math.min.apply(null, xs) - 10, x1 = Math.max.apply(null, xs) + 10, y0 = cy - 30, y1 = Math.max.apply(null, ys) + 16;
      var gold = '#c49a2e', h = '';
      h += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '" rx="6" fill="none" stroke="' + gold + '" stroke-width="1.6"/>';
      h += '<rect x="' + (x0 + 3) + '" y="' + (y0 + 3) + '" width="' + (x1 - x0 - 6) + '" height="' + (y1 - y0 - 6) + '" rx="4" fill="none" stroke="' + gold + '" stroke-width=".6"/>';
      var bw = Math.min(x1 - x0 - 24, 150), bx = cx - bw / 2;
      h += '<rect x="' + bx + '" y="' + (cy - 14) + '" width="' + bw + '" height="28" rx="9" fill="rgba(13,90,69,.10)" stroke="' + gold + '" stroke-width="1.2"/>';
      h += '<rect x="' + (bx + 3) + '" y="' + (cy - 11) + '" width="' + (bw - 6) + '" height="22" rx="7" fill="none" stroke="' + gold + '" stroke-width=".5"/>';
      [bx - 6, bx + bw + 6].forEach(function(x){ h += '<path d="M' + x + ' ' + (cy - 7) + 'l7 7l-7 7l-7 -7z" fill="' + gold + '" opacity=".85"/>'; });
      bg.innerHTML = h;
    } catch (e) {}
  }
  function activeAyahs(){
    var set = {};
    document.querySelectorAll('#reader-text .ay.tf-on, #reader-text .ay.playing').forEach(function(e){ set[curSurah + ':' + (+e.dataset.i + 1)] = 1; });
    return set;
  }
  function sync(){
    if (!ovEl) return; document.body.classList.toggle('mp-pl', !!document.querySelector('#reader-text .ay.playing')); var set = activeAyahs(), first = null;
    ovEl.querySelectorAll('polygon').forEach(function(p){ var on = !!set[p.dataset.s + ':' + p.dataset.a]; p.classList.toggle('on', on); });
    var tf = document.querySelector('#reader-text .ay.tf-on');
    if (mode === 'paper' && tf && pgEl.innerHTML){ var tp = pageOf(curSurah, +tf.dataset.i + 1); if (tp !== page) go(tp); }
    if (mode === 'paper' && document.body.classList.contains('mp-on')){
      var pl = document.querySelector('#reader-text .ay.playing');
      if (pl){ var ap = pageOf(curSurah, +pl.dataset.i + 1); if (ap !== page && pgEl.innerHTML) go(ap); }
    }
  }
  function tap(s, a){
    if (s !== curSurah){ pend = [s, a]; openSurah(s); setMode('paper'); go(pageOf(s, a)); return; }
    var el = document.querySelector('#reader-text .ay[data-i="' + (a - 1) + '"]'); if (el) el.click();
  }
  function gestures(){
    var ptrs = {}, d0 = 0, s0 = 1, moved = false, sx = 0, sy = 0, lt = 0;
    vp.addEventListener('pointerdown', function(e){ vp.setPointerCapture(e.pointerId); ptrs[e.pointerId] = {x: e.clientX, y: e.clientY}; var k = Object.keys(ptrs);
      if (k.length === 1){ moved = false; sx = e.clientX; sy = e.clientY; } else if (k.length === 2){ var a = ptrs[k[0]], b = ptrs[k[1]]; d0 = Math.hypot(a.x - b.x, a.y - b.y); s0 = sc; moved = true; } });
    vp.addEventListener('pointermove', function(e){ var p = ptrs[e.pointerId]; if (!p) return; var k = Object.keys(ptrs), r = vp.getBoundingClientRect();
      if (k.length === 2){ ptrs[e.pointerId] = {x: e.clientX, y: e.clientY}; var a = ptrs[k[0]], b = ptrs[k[1]], d = Math.hypot(a.x - b.x, a.y - b.y), ns = Math.max(1, Math.min(5, s0 * d / d0));
        var cx = (a.x + b.x) / 2 - r.left, cy = (a.y + b.y) / 2 - r.top; tx = cx - (cx - tx) * ns / sc; ty = cy - (cy - ty) * ns / sc; sc = ns; apply(); return; }
      var dx = e.clientX - p.x, dy = e.clientY - p.y; ptrs[e.pointerId] = {x: e.clientX, y: e.clientY};
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) moved = true;
      if (moved && sc > 1){ tx += dx; ty += dy; apply(); }
      else if (moved && sc === 1 && Math.abs(e.clientX - sx) > 70 && Math.abs(e.clientX - sx) > 2 * Math.abs(e.clientY - sy)){ var dir = e.clientX < sx ? 1 : -1; sx = 1e9; go(page + dir * (document.dir === 'rtl' ? 1 : 1)); } });
    function up(e){ var was = ptrs[e.pointerId]; delete ptrs[e.pointerId]; if (!was || moved || Object.keys(ptrs).length) return;
      var now = Date.now(); if (now - lt < 300){ lt = 0; var r = vp.getBoundingClientRect(); if (sc > 1){ sc = 1; tx = ty = 0; } else { sc = 2.5; tx = (e.clientX - r.left) * (1 - 2.5); ty = (e.clientY - r.top) * (1 - 2.5); } apply(); return; } lt = now;
      var t = document.elementFromPoint(e.clientX, e.clientY); if (t && t.tagName === 'polygon') tap(+t.dataset.s, +t.dataset.a); }
    vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', function(e){ delete ptrs[e.pointerId]; });
  }
  window.mushafOpenPage = function(p){ p = Math.max(1, Math.min(604, p || 1)); setMode('paper'); openSurah(MUSHAF_FIRST[p - 1][0]); fit(); go(p); };
  window.quranHome = function(){ if (mode === 'paper') window.mushafOpenPage(+localStorage.getItem('mushaf_last_page') || 1); else showView('quran'); };
  var os = window.openSurah; window.openSurah = function(n){ var r = os.apply(this, arguments); if (box && mode === 'paper' && !pend){ fit(); go(pageOf(n, 1)); } return r; };
  window.addEventListener('resize', function(){ if (box && mode === 'paper') fit(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
