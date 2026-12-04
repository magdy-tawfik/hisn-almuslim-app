(function(){
  var I={
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    book:'<path d="M3 5.5C5 4 8 4 12 6c4-2 7-2 9-.5V19c-2-1.5-5-1.5-9 .5-4-2-7-2-9-.5z"/><path d="M12 6v13.5"/>',
    spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    bead:'<circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>'
  };
  function ic(n){ return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + I[n] + '</svg>'; }
  function build(){
    var h = document.getElementById('view-home'); if (!h || document.getElementById('kh-home')) return;
    var d = document.createElement('div'); d.id = 'kh-home';
    var tiles = [['مواقيت الصلاة','clock',"showView('prayer')"],['اتجاه القبلة','compass',"location.href='qibla.html'"],['القرآن','book',"showView('quran')"],['الأذكار','spark',"showView('hisn')"],['المزيد','grid',"hdOpen()"]];
    d.innerHTML = '<div class="kh-row">' + tiles.map(function(t){ return '<button class="kh-t" onclick="' + t[2] + '"><span class="kh-ic">' + ic(t[1]) + '</span><span>' + t[0] + '</span></button>'; }).join('') + '</div>' +
      '<div class="kh-dhikr"><div class="kh-lbl">ذكر اليوم</div><div class="kh-ar">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ</div><button class="kh-btn" onclick="openSection(\'morning\')">ابدأ أذكار الصباح</button></div>' +
      '<div class="kh-art" onclick="showView(\'quran\')"><span class="kh-img"><svg viewBox="0 0 72 72" width="72" height="72"><defs><linearGradient id="khg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb020"/><stop offset="1" stop-color="#ff8a00"/></linearGradient></defs><rect width="72" height="72" fill="url(#khg)"/><circle cx="52" cy="18" r="6" fill="#fff" opacity=".8"/><path d="M36 22c6 4 9 8 9 13H27c0-5 3-9 9-13zM22 56V42h28v14zM18 56V30h4v26zM50 56V30h4v26z" fill="#fff" opacity=".92"/></svg></span><div><b>تابع قراءتك</b><small>المصحف الورقي، يكمل من آخر صفحة</small></div></div>' +
      '<div class="kh-sec">اختصارات</div>' +
      [['وردي اليومي','sun',"wirdOpen()"],['عداد التسبيح','bead',"tasbihOpen()"],['إحصائياتي','chart',"statsOpen()"]].map(function(t){ return '<button class="kh-li" onclick="' + t[2] + '"><span class="kh-ic sm">' + ic(t[1]) + '</span><span>' + t[0] + '</span><i>‹</i></button>'; }).join('');
    var ds = h.querySelector('.date-strip'); ds.parentNode.insertBefore(d, ds.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
(function(){
  function K(){ return document.documentElement.getAttribute('data-look') === 'kindah'; }
  function greet(){ var h = document.querySelector('header h1'); if (!h) return; var hr = new Date().getHours();
    if (K()) return; h.textContent = K() ? (hr < 12 ? 'صباح الخير' : hr < 17 ? 'السلام عليكم' : 'مساء الخير') : 'حصن المسلم'; }
  var MAP = [['morning','sun'],['evening','moon'],['salawat','heart'],['afterPrayer','check'],['situ','pin'],['mawaqif','pin'],['comfort','heart'],['fiqh','check'],['umrah','pin'],['words','book'],['dailyVerse','spark'],['tasbih','bead'],['wird','target'],['openFriday','star'],['stats','chart'],['asma','star'],['sira','book'],['hifz','eye'],['ruqyah','shield'],['qdua','book'],['openDuas','shield'],['dalail','book'],['calendar','cal'],['qibla','compass'],['prayer','clock']];
  var P = {sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',pin:'<path d="M12 21s-6-5.500-6-11a6 6 0 0 1 12 0c0 5.500-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',bead:'<circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',star:'<path d="m12 3 2.7 5.600 6.100.8-4.500 4.300 1.100 6.100L12 17l-5.400 2.800 1.100-6.100L3.200 9.400l6.100-.8z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',book:'<path d="M3 5.500C5 4 8 4 12 6c4-2 7-2 9-.5V19c-2-1.500-5-1.500-9 .5-4-2-7-2-9-.5z"/><path d="M12 6v13.500"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',shield:'<path d="M12 3 5 6v6c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6z"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',grid:'<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>'};
  function deco(){ document.querySelectorAll('#hd-drawer .hd-sec .tile').forEach(function(t){ if (t.querySelector('.ic')) return; var o = t.getAttribute('onclick') || '', n = 'grid';
      for (var i = 0; i < MAP.length; i++) if (o.indexOf(MAP[i][0]) >= 0){ n = MAP[i][1]; break; }
      var s = document.createElement('span'); s.className = 'ic'; s.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + P[n] + '</svg>'; t.insertBefore(s, t.firstChild); }); }
  var o = window.hdOpen; window.hdOpen = function(){ deco(); greet(); return o && o.apply(this, arguments); };
  var sl = window.setLook; window.setLook = function(n){ sl(n); greet(); };
  function init(){ greet(); setTimeout(function(){ deco(); }, 800); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
