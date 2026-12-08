/* شريط تنقل سفلي بخمس تابات مع حبة ذهبية منزلقة، وإحصائيات بدونات، وشاشة ترحيب. */
(function(){
  var I = function(p){ return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  var TABS = [
    ['home', 'الرئيسية', "showView('home')", '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 3 2.6 11.1c-.3.3-.1.9.3.9h1.6V20a1 1 0 0 0 1 1h4.1v-5.4h4.8V21h4.1a1 1 0 0 0 1-1v-8h1.6c.4 0 .6-.6.3-.9L12 3z"/></svg>' ],
    ['adhkar', 'الأذكار', "showView('hisn')", '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="5" cy="7" r="1.7"/><circle cx="5" cy="12" r="1.7"/><circle cx="5" cy="17" r="1.7"/><rect x="9" y="5.6" width="12" height="2.8" rx="1.4"/><rect x="9" y="10.6" width="12" height="2.8" rx="1.4"/><rect x="9" y="15.6" width="12" height="2.8" rx="1.4"/></svg>' ],
    ['settings', 'الإعدادات', 'msSettingsOpen()', '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/><path d="M20.3 13.5a8.6 8.6 0 0 0 0-3l1.5-1.1-1.9-3.3-1.7.7a8.4 8.4 0 0 0-2.6-1.5L15.2 3.4h-3.8l-.4 1.9a8.4 8.4 0 0 0-2.6 1.5l-1.7-.7-1.9 3.3 1.5 1.1a8.6 8.6 0 0 0 0 3l-1.5 1.1 1.9 3.3 1.7-.7a8.4 8.4 0 0 0 2.6 1.5l.4 1.9h3.8l.4-1.9a8.4 8.4 0 0 0 2.6-1.5l1.7.7 1.9-3.3-1.5-1.1z" fill-rule="evenodd"/></svg>' ]
  ];
  var MAP = { home:'home', hisn:'adhkar', section:'adhkar', favorites:'', 'ms-wird':'', 'ms-settings':'settings', prayer:'settings', calendar:'adhkar', stats:'adhkar', wird:'adhkar', quran:'adhkar', reader:'adhkar' };
  function build(){
    var nav = document.querySelector('nav'); if (!nav) return;
    nav.classList.add('nav5');
    nav.innerHTML = '<i class="nav-pill" aria-hidden="true"></i>' + TABS.map(function(t){
      return '<button data-tab="' + t[0] + '" onclick="' + t[2] + '" aria-label="' + t[1] + '">' + t[3] + '<span>' + t[1] + '</span></button>'; }).join('');
    mark('home');
  }
  function mark(view){
    var nav = document.querySelector('nav.nav5'); if (!nav) return;
    var tab = MAP[view] || 'more', on = null;
    nav.querySelectorAll('button').forEach(function(b){ var m = b.dataset.tab === tab; b.classList.toggle('on', m); if (m) on = b; });
    var pill = nav.querySelector('.nav-pill');
    if (on && pill){ pill.style.width = on.offsetWidth + 'px'; pill.style.transform = 'translateX(' + on.offsetLeft + 'px)'; }
  }
  function hook(){
    var o = window.showView; if (typeof o !== 'function') return;
    window.showView = function(v){ var r = o.apply(this, arguments); mark(v); return r; };
    try { (0, eval)('showView = window.showView'); } catch(e){}
  }
  var mp = window.mushafOpenPage;
  function init(){ build(); hook(); if (typeof window.mushafOpenPage === 'function'){ var m = window.mushafOpenPage; window.mushafOpenPage = function(){ var r = m.apply(this, arguments); setTimeout(function(){ mark('quran'); }, 0); return r; }; }
    window.addEventListener('resize', function(){ var a = document.querySelector('.view.active'); mark(a ? a.id.replace('view-','') : 'home'); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  /* ---------- شاشة الترحيب ---------- */
  var SL = [
    ['أذكار الصباح والمساء', 'حصنك اليومي من الكتاب والسنة، بالعدّ والتذكير.', I('<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4Z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/>')],
    ['مصحف كامل', 'ستمائة وأربع صفحات بخط المصحف، وتفسير، وتلاوة.', I('<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5Z"/><path d="M12 6v13"/>')],
    ['مواقيت الصلاة والقبلة', 'مواقيت دقيقة لمدينتك، وتنبيه قبل كل صلاة.', I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')]
  ];
  function onboard(){
    try { if (localStorage.getItem('onboarded:v1')) return; } catch(e){ return; }
    var el = document.createElement('div'); el.id = 'onb'; var i = 0, x0 = null;
    function paint(){
      el.innerHTML = '<div class="onb-card"><div class="onb-ic">' + SL[i][2].replace('width="24" height="24"', 'width="64" height="64"') + '</div><h2>' + SL[i][0] + '</h2><p>' + SL[i][1] + '</p>' +
        '<div class="onb-dots">' + SL.map(function(_, k){ return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<button class="onb-btn" id="onb-next">' + (i === SL.length - 1 ? 'ابدأ' : 'التالي') + '</button></div>';
      el.querySelector('#onb-next').onclick = function(){ if (i < SL.length - 1){ i++; paint(); } else done(); };
    }
    function done(){ try { localStorage.setItem('onboarded:v1', '1'); } catch(e){} el.classList.add('out'); setTimeout(function(){ el.remove(); }, 300); }
    el.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function(e){ if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; x0 = null;
      if (d < -50 && i < SL.length - 1){ i++; paint(); } else if (d > 50 && i > 0){ i--; paint(); } });
    paint(); document.body.appendChild(el);
  }
  window.onboardShow = function(){ try { localStorage.removeItem('onboarded:v1'); } catch(e){} onboard(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(onboard, 400); }); else setTimeout(onboard, 400);
})();
