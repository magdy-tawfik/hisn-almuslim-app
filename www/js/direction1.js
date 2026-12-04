/* اتجاه ١: هيدر بصورة غروب، كارت ذكر اليوم، تبويبات الأذكار. */
(function(){
  var DH = [
    ['أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ', 3],
    ['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', 33],
    ['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 10],
    ['حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', 7],
    ['اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', 10]
  ];
  var ar = function(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var S = function(p){ return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  function key(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function today(){ var d = new Date(); return DH[Math.floor(d / 864e5) % DH.length]; }
  function doneKey(){ return 'd1:dhikr:' + key(); }
  function logStats(n){ try { var k = 'stats:v1', st = JSON.parse(localStorage.getItem(k)) || {}; st.days = st.days || {}; var d = new Date(), kk = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); st.days[kk] = st.days[kk] || { t: 0, s: [] }; st.days[kk].t += n; localStorage.setItem(k, JSON.stringify(st)); } catch(e){} }
  function header(){
    var h = document.querySelector('header'); if (!h || document.getElementById('d1-btns')) return;
    var b = document.createElement('div'); b.id = 'd1-btns';
    b.innerHTML = '<button aria-label="الإعدادات" onclick="hdOpen()">' + S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>') + '</button>' +
      '<button aria-label="التنبيهات" onclick="showView(\'prayer\')">' + S('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>') + '</button>';
    h.appendChild(b);
  }
  function greet(){ var h = document.querySelector('header h1'), s = document.getElementById('today-line'); if (!h) return;
    var hr = new Date().getHours(); h.textContent = hr < 5 || hr >= 17 ? (hr >= 17 && hr < 20 ? 'مساء الخير' : 'السلام عليكم') : hr < 12 ? 'صباح الخير' : 'السلام عليكم';
    if (document.documentElement.getAttribute('data-look') === 'kindah') h.textContent = 'السلام عليكم';
    if (s && !s.dataset.d1){ s.dataset.d1 = 1; s.dataset.old = s.textContent; }
    if (s) s.textContent = 'مبارك عليك هذا اليوم'; }
  function home(){
    var v = document.getElementById('view-home'); if (!v || document.getElementById('d1-home')) return;
    var t = today(), done = localStorage.getItem(doneKey());
    var d = document.createElement('div'); d.id = 'd1-home';
    d.innerHTML = '<div class="d1-card"><span class="d1-badge">' + S('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>').replace('width="22" height="22"', 'width="16" height="16"') + 'ذكر اليوم</span>' +
      '<div class="d1-text">' + t[0] + '</div><div class="d1-times">' + ar(t[1]) + ' مرات</div>' +
      '<button class="d1-btn' + (done ? ' done' : '') + '" id="d1-do">' + (done ? 'تم، تقبّل الله' : 'تم التسبيح ✓') + '</button></div>' +
      '<div class="d1-card d1-start"><span class="ico">' + S('<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 5-3 8-8 7z"/><path d="M12 15c0-3-2-5-6-5 0 4 2 6 6 5z"/>') + '</span><div><b>لنبدأ يومنا بذكر الله</b><small>الذكر نورٌ للقلب وطمأنينة للنفس</small></div></div>';
    var kh = document.getElementById('kh-home'); v.insertBefore(d, kh || v.firstChild);
    document.getElementById('d1-do').onclick = function(){ if (localStorage.getItem(doneKey())) return; localStorage.setItem(doneKey(), '1'); logStats(t[1]); this.classList.add('done'); this.textContent = 'تم، تقبّل الله'; try { toast('سُجّل ' + ar(t[1]) + ' في إحصائياتك'); } catch(e){} };
  }
  function adhkarTabs(){
    var v = document.getElementById('view-hisn'); if (!v || document.getElementById('d1-tabs')) return;
    var s = document.getElementById('hisn-search'), t = document.createElement('div'); t.id = 'd1-tabs'; t.className = 'd1-tabs';
    t.innerHTML = '<button onclick="openSection(\'morning\')">أذكار الصباح</button><button onclick="openSection(\'evening\')">أذكار المساء</button><button class="on">أذكار عامة</button>';
    s.parentNode.insertBefore(t, s.nextSibling);
  }
  function init(){ header(); greet(); home(); adhkarTabs(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(init, 50); }); else setTimeout(init, 50);
})();
