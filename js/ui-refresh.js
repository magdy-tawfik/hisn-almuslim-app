/* حصن المسلم — طبقة الشكل: أيقونات الأقسام + زر المظهر. آمنة لإعادة التشغيل. */
(function () {
  var MAP = {
    "showView('quran')": 'book-2', "location.href='mushaf.html'": 'book-2',
    "showView('hisn')": 'building-mosque',
    "openSection('morning')": 'sunrise', "openSection('salawat')": 'heart',
    "openSection('evening')": 'moon-stars', "showView('dalail')": 'book',
    "showView('calendar')": 'calendar-month', "showView('prayer')": 'clock',
    "openDuas()": 'sparkles', "openFriday()": 'star'
  };
  var D = {
    'book-2': 'M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0M3 6v13M12 6v13M21 6v13',
    'building-mosque': 'M3 21h18M5 21v-7l-2 -1l7 -5v-3a2 2 0 0 1 4 0v3l7 5l-2 1v7M12 21v-4a2 2 0 0 0 -2 -2h-1a2 2 0 0 0 -2 2v4',
    sunrise: 'M4 19h16M4 15h2M18 15h2M2 11h3M19 11h3M12 3v3M5 6l1.5 1.5M19 6l-1.5 1.5M8 15a4 4 0 1 1 8 0',
    heart: 'M19.5 12.6 12 20l-7.5-7.4A5 5 0 0 1 12 6.2a5 5 0 0 1 7.5 6.4z',
    'moon-stars': 'M12 3c.1 4.4 3.6 7.9 8 8a8 8 0 1 1 -8 -8zM19 4v2M18 5h2',
    book: 'M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0M3 6v13M12 6v13M21 6v13',
    'calendar-month': 'M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12zM16 3v4M8 3v4M4 11h16M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01',
    clock: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7v5l3 3',
    sparkles: 'M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zM16 6a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zM9 18a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z',
    star: 'M12 17.75l-6.17 3.24l1.18 -6.87l-5 -4.87l6.9 -1l3.09 -6.25l3.09 6.25l6.9 1l-5 4.87l1.18 6.87z',
    moon: 'M12 3c.13 4.4 3.6 7.87 8 8a8 8 0 1 1 -8 -8z',
    sun: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M3 12h1M12 3v1M20 12h1M12 20v1M5.6 5.6l.7 .7M18.4 5.6l-.7 .7M17.7 17.7l.7 .7M6.3 17.7l-.7 .7'
  };
  function svg(n) {
    if (!D[n]) return '';
    return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round"><path d="' + D[n] + '"></path></svg>';
  }
  function decorate() {
    var tiles = document.querySelectorAll('#view-home .tile');
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      if (t.querySelector('.ic')) continue;
      var oc = t.getAttribute('onclick') || '', key = null, k;
      for (k in MAP) { if (oc.indexOf(k) === 0) { key = MAP[k]; break; } }
      if (!key) continue;
      var sp = document.createElement('span');
      sp.className = 'ic';
      sp.innerHTML = svg(key);
      t.insertBefore(sp, t.firstChild);
    }
    var btn = document.getElementById('theme-btn');
    if (btn && !btn.querySelector('svg')) {
      btn.innerHTML = svg(document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon');
    }
  }
  function boot() {
    decorate();
    var btn = document.getElementById('theme-btn');
    if (btn && window.MutationObserver) {
      new MutationObserver(function () { if (!btn.querySelector('svg')) decorate(); })
        .observe(btn, { childList: true, characterData: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
