/* عداد التسبيح: يحفظ العدّ محليًا، ويهتز عند كل ضغطة (إن دعم الجهاز)، ويعمل دون إنترنت. */
(function(){
  var KEY = 'tasbih:v1';
  var DHIKR = ['سُبْحَانَ اللَّهِ','الْحَمْدُ لِلَّهِ','اللَّهُ أَكْبَرُ','لَا إِلَهَ إِلَّا اللَّهُ','أَسْتَغْفِرُ اللَّهَ','اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ'];
  var TARGETS = [33, 100, 1000, 0];
  var st, el;
  function load(){ try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ st = {}; }
    st.d = st.d || 0; st.c = st.c || {}; st.t = (st.t === undefined) ? 33 : st.t; st.v = (st.v === undefined) ? true : st.v; st.tot = st.tot || 0; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e){} }
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function beads(c, tgt){ var N = 33, cx = 150, cy = 140, r = 118, on = tgt ? (c % tgt === 0 && c ? N : Math.floor((c % tgt) / tgt * N)) : (c % N), g = '';
    for (var i = 0; i < N; i++){ var a = -Math.PI / 2 + i / N * Math.PI * 2, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), lit = i < on; g += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="12" fill="url(#' + (lit ? 'bl' : 'bd') + ')" stroke="' + (lit ? '#b25e0a' : '#e8c58e') + '" stroke-width="1"/><circle cx="' + (x - 3.5).toFixed(1) + '" cy="' + (y - 4).toFixed(1) + '" r="3.2" fill="#fff" opacity="' + (lit ? .8 : .5) + '"/>'; }
    return '<div class="d1-beads" onclick="tasbihTap()"><svg viewBox="0 0 300 330"><defs><radialGradient id="bl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#f08a14"/><stop offset="1" stop-color="#b25e0a"/></radialGradient><radialGradient id="bd" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff0d0"/><stop offset="1" stop-color="#f1cf9a"/></radialGradient></defs>' + g + '<path d="M150 258v22" stroke="#c9922a" stroke-width="3"/><path d="M150 280c-10 4-14 22-12 40h24c2-18-2-36-12-40z" fill="#d9a233"/><path d="M142 296h16M141 306h18" stroke="#b97d16" stroke-width="1.5"/></svg>' +
      '<div class="num"><b id="tb-n" data-n="' + c + '">' + String(c) + '</b><span>' + (tgt ? 'من ' + ar(tgt) + ' مرة' : 'مرة') + '</span></div></div>'; }
  var prev = null;
  function render(){
    var c = st.c[st.d] || 0, tgt = st.t, pct = tgt ? Math.min(100, c / tgt * 100) : 0;
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card" style="text-align:center"><h2>عداد التسبيح</h2>' +
      '<p class="dhikr-text" style="margin:8px 0">' + DHIKR[st.d] + '</p>' +
      beads(c, tgt) +
      '<div id="tasbih-bead-wrap"><button class="d1-btn" onclick="tasbihTap()">سبّح</button><button class="d1-btn white" onclick="tasbihReset()">↺ إعادة البدء</button></div>' +
      (tgt ? '<div class="progress"><i style="width:' + pct + '%"></i></div>' : '') +
      '<div class="muted">إجمالي ما سبّحت: <span id="tb-tot">' + ar(st.tot) + '</span></div></div>' +
      '<div class="card"><div class="muted" style="margin-bottom:6px">اختر الذكر</div><div class="rowbtns" style="flex-wrap:wrap">' +
      DHIKR.map(function(t, i){ return '<button' + (i === st.d ? ' class="on" style="outline:2px solid var(--gold-deep)"' : '') + ' onclick="tasbihPick(' + i + ')">' + t + '</button>'; }).join('') + '</div>' +
      '<div class="muted" style="margin:10px 0 6px">الهدف</div><div class="rowbtns">' +
      TARGETS.map(function(n){ return '<button' + (n === st.t ? ' style="outline:2px solid var(--gold-deep)"' : '') + ' onclick="tasbihTarget(' + n + ')">' + (n ? ar(n) : 'حر') + '</button>'; }).join('') + '</div>' +
      '<div class="rowbtns" style="margin-top:10px"><button onclick="tasbihVib()">الاهتزاز: ' + (st.v ? 'مفعّل' : 'متوقف') + '</button><button onclick="tasbihReset()">↺ تصفير هذا الذكر</button></div></div>';
    try { if (window.countUp && prev !== null && c === prev + 1){ var n = document.getElementById('tb-n'); if (n) new countUp.CountUp(n, c, { startVal: prev, duration: .3, useEasing: false, formattingFn: String }).start(); } } catch(e){}
    prev = c;
  }
  window.tasbihOpen = function(){ load(); render(); showView('tasbih'); };
  window.tasbihTap = function(){
    st.c[st.d] = (st.c[st.d] || 0) + 1; st.tot++;
    var hit = st.t && st.c[st.d] % st.t === 0;
    if (st.v && navigator.vibrate) navigator.vibrate(hit ? [60, 40, 120] : 20);
    save(); render();
  };
  window.tasbihPick = function(i){ st.d = i; save(); render(); };
  window.tasbihTarget = function(n){ st.t = n; save(); render(); };
  window.tasbihVib = function(){ st.v = !st.v; if (st.v && navigator.vibrate) navigator.vibrate(30); save(); render(); };
  window.tasbihReset = function(){ st.c[st.d] = 0; save(); render(); };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-tasbih'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
