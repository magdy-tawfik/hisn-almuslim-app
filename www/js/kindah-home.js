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
      '<div class="kh-art" onclick="showView(\'quran\')"><span class="kh-ic big">' + ic('book') + '</span><div><b>تابع قراءتك</b><small>المصحف الورقي، يكمل من آخر صفحة</small></div></div>' +
      '<div class="kh-sec">اختصارات</div>' +
      [['وردي اليومي','sun',"wirdOpen()"],['عداد التسبيح','bead',"tasbihOpen()"],['إحصائياتي','chart',"statsOpen()"]].map(function(t){ return '<button class="kh-li" onclick="' + t[2] + '"><span class="kh-ic sm">' + ic(t[1]) + '</span><span>' + t[0] + '</span><i>‹</i></button>'; }).join('');
    var ds = h.querySelector('.date-strip'); ds.parentNode.insertBefore(d, ds.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
