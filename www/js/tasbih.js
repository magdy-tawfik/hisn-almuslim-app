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
  var prev = null;
  function render(){
    var c = st.c[st.d] || 0, tgt = st.t, pct = tgt ? Math.min(100, c / tgt * 100) : 0;
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card" style="text-align:center"><h2>عداد التسبيح</h2>' +
      '<p class="dhikr-text" style="margin:8px 0">' + DHIKR[st.d] + '</p>' +
      '<button id="tasbih-tap" class="tapbtn" style="width:190px;height:190px;border-radius:50%;margin:10px auto;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:56px" onclick="tasbihTap()"><b id="tb-n" data-n="' + c + '" style="font-weight:inherit">' + String(c) + '</b><span style="font-size:14px;opacity:.85">' + (tgt ? 'الهدف ' + ar(tgt) : 'بدون هدف') + '</span></button>' +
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
