/* هوية «مِـيوز»: الشاشة الرئيسية، الإعدادات، وتزيين عدّادات الأذكار. */
(function(){
  var R = document.documentElement;
  R.setAttribute('data-skin', 'muse');

  var ar = function(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  function pad(n){ return ('0' + n).slice(-2); }
  function dkey(d){ d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function ls(k){ try { return JSON.parse(localStorage.getItem(k)) || null; } catch(e){ return null; } }
  function tapsToday(){ var s = ls('stats:v1') || {}; var d = (s.days || {})[dkey()]; return d && d.t ? d.t : 0; }
  function streakDays(){
    var s = ls('stats:v1') || {}, days = s.days || {}, n = 0, i = 0;
    if (!days[dkey()]) i = 1;
    while (days[dkey(new Date(Date.now() - i * 864e5))]){ n++; i++; if (i > 400) break; }
    return n;
  }
  function curSection(){
    var hr = new Date().getHours();
    return hr >= 15 ? 'evening' : 'morning';
  }
  function sectionState(){
    var k = curSection();
    try {
      var items = SECTIONS[k].items(), pr = sectionProgress(k, items);
      return { k: k, done: pr.done, total: pr.total };
    } catch(e){ return { k: k, done: 0, total: 0 }; }
  }

  /* ---------------- الرئيسية: قائمة أذكار (مطابقة موك-أب ميوز) ---------------- */
  var STAR = '<svg viewBox="0 0 64 64" width="46" height="46" fill="none" stroke="url(#mslGold)" stroke-width="1.4" stroke-linejoin="round">' +
    '<defs><linearGradient id="mslGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9ecc4"/><stop offset=".55" stop-color="#e3c078"/><stop offset="1" stop-color="#a8813a"/></linearGradient></defs>' +
    '<path d="M32 3 39 14 51 11 50 24 62 32 50 40 51 53 39 50 32 61 25 50 13 53 14 40 2 32 14 24 13 11 25 14Z"/>' +
    '<path d="M32 17 37 24 45 27 40 34 41 42 32 38 23 42 24 34 19 27 27 24Z"/>' +
    '<circle cx="32" cy="30" r="3.4"/></svg>';
  function itemsState(){
    var k = curSection(), out = { k: k, items: [], done: 0, total: 0 };
    try {
      var items = SECTIONS[k].items();
      var pr = (typeof progress !== 'undefined' && progress && progress[k]) || {};
      out.items = items.map(function(it, i){
        var need = it.r || 1, rem = (pr[i] == null) ? need : pr[i];
        var done = Math.max(0, Math.min(need, need - rem));
        return { t: it.t, need: need, done: done };
      });
      out.done = out.items.reduce(function(a, x){ return a + (x.done >= x.need ? 1 : 0); }, 0);
      out.total = out.items.length;
    } catch(e){}
    return out;
  }
  function cardHTML(it, i, k){
    var pct = it.need ? Math.round(it.done / it.need * 100) : 0;
    var full = it.done >= it.need;
    return '<button class="msl-card' + (full ? ' done' : '') + '" onclick="openSection(\'' + k + '\')">' +
      '<span class="msl-med">' + STAR + '</span>' +
      '<span class="msl-body">' +
        '<span class="msl-ar">' + it.t + '</span>' +
      '</span>' +
      '<span class="msl-ring">' +
        '<b>' + ar(it.need) + '</b>' +
        '<i>' + nums(ar(it.done), ar(it.need)) + '</i>' +
        '<em>' + (full ? 'مكتمل' : '٪' + ar(pct)) + '</em>' +
      '</span>' +
      '<span class="msl-prog"><i style="width:' + Math.max(3, Math.min(100, pct)) + '%"></i></span>' +
    '</button>';
  }
  function homeHTML(){
    var st = itemsState();
    var name = st.k === 'evening' ? 'الأذكار المسائية' : 'الأذكار الصباحية';
    return '<div class="msl-hero"><h1>الأذكار</h1><p>' + name + ' — ' + ar(st.total) + ' أذكار</p></div>' +
      '<div class="msl-list">' + st.items.map(function(it, i){ return cardHTML(it, i, st.k); }).join('') + '</div>';
  }
  function buildHome(){
    var v = document.getElementById('view-home'); if (!v) return;
    var el = document.getElementById('ms-home');
    if (!el){ el = document.createElement('div'); el.id = 'ms-home'; v.insertBefore(el, v.firstChild); }
    el.style.setProperty('display', 'block', 'important');
    /* لو طبقة «ميوز بالبكسل» موجودة، هي اللي بتبني المحتوى — عشان شكل الرئيسية يفضل ثابت بعد أي تنقل */
    if (typeof window.mpxBuildHome === 'function'){ window.mpxBuildHome(); return; }
    el.innerHTML = homeHTML();
  }
  window.msHomeRefresh = buildHome;

  /* ---------------- الإعدادات ---------------- */
  function nightOn(){ return R.hasAttribute('data-night'); }
  function darkOn(){ return R.getAttribute('data-theme') === 'dark'; }
  function scale(){ var v = +localStorage.getItem('ms:scale') || 100; return Math.min(140, Math.max(80, v)); }
  function applyScale(){ R.style.setProperty('--ms-dhikr-scale', (scale() / 100).toFixed(2)); }
  function settingsHTML(){
    return '' +
      '<div class="ms-hero" style="padding-bottom:14px"><h1>الإعدادات</h1><p>تخصيص التطبيق</p></div>' +
      '<div class="ms-set-card">' +
        '<div class="ms-row"><span>وضع الليل الهادئ<small>ألوان أهدأ للعين وقت النوم</small></span><button class="ms-sw' + (nightOn() ? ' on' : '') + '" data-sw="night" aria-label="وضع الليل"><i></i></button></div>' +
        '<div class="ms-row"><span>المظهر الداكن<small>تبديل بين الفاتح والداكن</small></span><button class="ms-sw' + (darkOn() ? ' on' : '') + '" data-sw="theme" aria-label="المظهر"><i></i></button></div>' +
        '<div class="ms-row"><span>تنبيهات الصلاة<small>الأذان والتنبيه قبل كل صلاة</small></span><button class="ms-sw' + (notifOn() ? ' on' : '') + '" data-sw="notif" aria-label="التنبيهات"><i></i></button></div>' +
      '</div>' +
      '<div class="ms-set-card"><div class="ms-row" style="flex-direction:column;align-items:stretch;gap:6px"><span>حجم خط الذكر</span>' +
        '<div style="display:flex;align-items:center;gap:10px"><small style="color:rgba(214,196,150,.7)">أ</small>' +
        '<input class="ms-range" id="ms-range" type="range" min="80" max="140" step="5" value="' + scale() + '">' +
        '<small style="font-size:18px;color:rgba(214,196,150,.9)">أ</small></div></div></div>' +
      '<div class="ms-set-card ms-links">' +
        '<button onclick="hdOpen()"><span>كل الأقسام</span><b style="color:rgba(201,162,74,.85);font-weight:400">›</b></button>' +
        '<button onclick="showView(\'prayer\')"><span>مواقيت الصلاة والتنبيهات</span><b style="color:rgba(201,162,74,.85);font-weight:400">›</b></button>' +
        '<button onclick="statsOpen()"><span>إحصائياتي</span><b style="color:rgba(201,162,74,.85);font-weight:400">›</b></button>' +
        '<button onclick="msTourStart(true)"><span>جولة تعريفية</span><b style="color:rgba(201,162,74,.85);font-weight:400">›</b></button>' +
      '</div>' +
      '<div class="ms-set-card"><div class="ms-row"><span>عن التطبيق<small>حصن المسلم — أذكار · يعمل بدون إنترنت</small></span><b style="color:#f3dfa9;font-size:13px;font-weight:600">٤٫٣</b></div>' +
      '<div class="ms-row"><span>الهوية<small>زمردي وأرابيسك ذهبي</small></span><b style="color:rgba(214,196,150,.8);font-size:12.5px;font-weight:400">ميوز</b></div></div>';
  }
  function notifOn(){ try { var o = ls('notif:v1') || ls('notifs:v1'); if (o && typeof o.enabled === 'boolean') return o.enabled; } catch(e){} var b = document.getElementById('notif-master'); if (b) return !!b.checked; return true; }
  function buildSettings(){
    var main = document.querySelector('main'); if (!main) return;
    var v = document.getElementById('view-ms-settings');
    if (!v){ v = document.createElement('section'); v.className = 'view'; v.id = 'view-ms-settings'; main.appendChild(v); }
    v.innerHTML = settingsHTML();
    v.querySelectorAll('[data-sw]').forEach(function(sw){
      sw.onclick = function(){
        var w = sw.dataset.sw;
        if (w === 'night'){ if (window.toggleNight) toggleNight(); else { var b = document.getElementById('night-btn'); if (b) b.click(); } }
        else if (w === 'theme'){ var tb = document.getElementById('theme-btn'); if (tb) tb.click(); }
        else if (w === 'notif'){ showView('prayer'); return; }
        setTimeout(function(){ var on = w === 'night' ? nightOn() : darkOn(); sw.classList.toggle('on', on); }, 60);
      };
    });
    var rg = v.querySelector('#ms-range');
    if (rg){ rg.oninput = function(){ localStorage.setItem('ms:scale', rg.value); applyScale(); }; }
  }
  window.msSettingsOpen = function(){ buildSettings(); showView('ms-settings'); };

  /* ---------------- عدّاد دائري داخل كروت الأذكار ---------------- */
  function arToNum(t){ return parseInt(String(t).replace(/[٠-٩]/g, function(ch){ return '٠١٢٣٤٥٦٧٨٩'.indexOf(ch); }), 10) || 0; }
  function decorate(){
    document.querySelectorAll('#sec-list .dhikr').forEach(function(d){
      var btn = d.querySelector('.tapbtn'); if (!btn) return;
      var total = 0, badge = d.querySelector('.rep-badge');
      if (badge){ var m = badge.textContent.match(/\d+/); if (m) total = +m[0]; }
      var done = d.classList.contains('done');
      var rem = done ? 0 : arToNum((d.querySelector('.tap-count') || {}).textContent || '0');
      var p = done ? 100 : (total ? Math.round((1 - rem / total) * 100) : 0);
      d.style.setProperty('--p', p);
      btn.style.setProperty('--p', p);
      if (!done && total && !btn.querySelector('.ms-num')){
        btn.innerHTML = '<b class="ms-num">' + ar(rem) + '</b><small class="ms-of">من ' + ar(total) + '</small>';
      }
      var old = d.querySelector('.ms-line');
      if (!old){ old = document.createElement('div'); old.className = 'ms-line'; d.appendChild(old); }
      old.style.cssText = 'position:absolute;left:16px;right:16px;bottom:12px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(201,162,74,.85) ' + p + '%,rgba(201,162,74,.14) ' + p + '%)';
    });
  }

  /* ---------------- عناوين الشاشات ---------------- */
  function ensureTitle(viewId, title, sub){
    var v = document.getElementById(viewId); if (!v) return;
    var id = 'ms-title-' + viewId;
    var t = document.getElementById(id);
    if (!t){
      t = document.createElement('div'); t.id = id; t.className = 'ms-hero ms-page-hero';
      v.insertBefore(t, v.firstChild);
    }
    t.innerHTML = '<h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '');
  }
  function titles(){
    ensureTitle('view-hisn', 'الأذكار', 'حصن المسلم — ١٣٢ بابًا');
    ensureTitle('view-favorites', 'المفضلة', 'أذكارك المحفوظة');
    ensureTitle('view-prayer', 'مواقيت الصلاة', 'القاهرة — الهيئة المصرية');
    ensureTitle('view-calendar', 'التقويم الهجري', 'تقويم أم القرى');
  }

  function hookRender(){
    if (typeof window.renderSection !== 'function') return;
    var o = window.renderSection;
    window.renderSection = function(){ var r = o.apply(this, arguments); try { decorate(); } catch(e){} return r; };
    try { (0, eval)('renderSection = window.renderSection'); } catch(e){}
  }
  function hookView(){
    if (typeof window.showView !== 'function') return;
    var o = window.showView;
    window.showView = function(v){
      var r = o.apply(this, arguments);
      try { if (v === 'home') buildHome(); decorate(); } catch(e){}
      setTimeout(function(){ try { decorate(); } catch(e){} }, 40);
      return r;
    };
    try { (0, eval)('showView = window.showView'); } catch(e){}
  }
  function start(){
    var ht = document.querySelector('#view-hisn > .page-title');
    if (ht) ht.textContent = 'الأذكار';
    applyScale(); hookRender(); hookView(); buildHome(); buildSettings();
    var h = document.getElementById('view-ms-settings');
    if (h) h.classList.remove('active');
    // اضمن إن الرئيسية هي الظاهرة
    document.querySelectorAll('.view.active').forEach(function(v){ if (v.id !== 'view-home') v.classList.remove('active'); });
    document.getElementById('view-home').classList.add('active');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(start, 120); });
  else setTimeout(start, 120);
  window.addEventListener('load', function(){ setTimeout(start, 250); });


  /* ============ شريط علوي في الرئيسية + شاشة «وردي» + شاشة الذكر ============ */
  var AR = function(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var ICO = {
    heart:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-9.7A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 3.2c0 5.1-7.5 9.7-7.5 9.7z"/></svg>',
    ring:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.2" stroke-opacity=".35"/><path d="M12 3.8a8.2 8.2 0 0 1 8.2 8.2"/></svg>',
    back:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    phone:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13a8 8 0 0 1 16 0"/><rect x="2.5" y="13" width="4.5" height="7" rx="1.6"/><rect x="17" y="13" width="4.5" height="7" rx="1.6"/></svg>',
    dots:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>'
  };
  function nums(a,b){ return '<span class="nums"><span>' + a + '</span><b>/</b><span>' + b + '</span></span>'; }
  function topBar(){ return ""; }

  var oldHome = homeHTML;
  homeHTML = function(){ return topBar() + oldHome(); };

  /* ---- شاشة «وردي» (العدّاد الكبير + الإحصائيات) ---- */
  var CW = 2 * Math.PI * 104;
  function wirdHTML(){
    var st = sectionState();
    var p = st.total ? Math.round(st.done / st.total * 100) : 0;
    var off = CW - (CW * p / 100);
    return '<div class="msl-top"><button class="msl-ic" onclick="showView(\'home\')">' + ICO.back + '</button></div>' +
      '<div class="ms-hero"><h1>وردي</h1><p>' + (st.k === 'evening' ? 'ورد المساء' : 'ورد الصباح') + ' · ' + AR(st.done) + ' من ' + AR(st.total) + '</p></div>' +
      '<div class="ms-ring-wrap"><div class="ms-ring">' +
        '<svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="msGold2" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#f9ecc4"/><stop offset=".5" stop-color="#e3c078"/><stop offset="1" stop-color="#b98f3c"/></linearGradient></defs>' +
        '<circle class="ms-ring-bg" cx="120" cy="120" r="104"/>' +
        '<circle class="ms-ring-fg" cx="120" cy="120" r="104" stroke="#e0bd77" stroke-dasharray="' + CW.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' +
        '<div class="ms-ring-in"></div><b>' + AR(st.done) + '</b><span>من ' + AR(st.total) + ' ذكرًا</span></div></div>' +
      '<div class="ms-stats"><div class="ms-stat"><span>تشييكات اليوم</span><b>' + AR(tapsToday()) + '</b></div>' +
      '<div class="ms-stat"><span>أيام التتابع</span><b>' + AR(streakDays()) + '</b></div></div>' +
      '<button class="ms-cta" onclick="openSection(\'' + st.k + '\')">تابع الورد</button>';
  }
  window.msWirdOpen = function(){
    var main = document.querySelector('main'), v = document.getElementById('view-ms-wird');
    if (!v){ v = document.createElement('section'); v.className = 'view'; v.id = 'view-ms-wird'; main.appendChild(v); }
    v.innerHTML = wirdHTML();
    showView('ms-wird');
  };

  /* ---- شاشة الذكر: كارت واحد كبير زي الموك-أب ---- */
  var idxMap = {};
  function secItems(){ return sectionInfo(curSection()).items(); }
  function curIdx(){
    var n = secItems().length, i = idxMap[curSection()] || 0;
    if (i > n - 1) i = n - 1; if (i < 0) i = 0;
    idxMap[curSection()] = i; return i;
  }
  function ringSVG(){
    return '<svg viewBox="0 0 150 150" class="msd-svg" aria-hidden="true"><defs><linearGradient id="msdGold" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f9ecc4"/><stop offset=".5" stop-color="#e3c078"/><stop offset="1" stop-color="#b98f3c"/>' +
      '</linearGradient></defs>' +
      '<circle cx="75" cy="75" r="71" fill="none" stroke="url(#msdGold)" stroke-width="2.2" stroke-opacity=".85"/></svg>';
  }
  function renderSectionMuse(){
    if (!curSection()) return;
    var info = sectionInfo(curSection()), its = info.items(), i = curIdx(), it = its[i];
    var need = it.r || 1, rem = remaining(curSection(), i, need), done = need - rem;
    var pct = need ? Math.round(done / need * 100) : 0, full = rem === 0;
    var list = document.getElementById('sec-list'); if (!list) return;
    list.innerHTML =
      '<div class="msd-head">' +
        '<button class="msd-ic" aria-label="رجوع" onclick="goBack()">' + ICO.back + '</button>' +
        '<h2>' + info.title + '</h2>' +
        '<div class="msd-hb">' +
          '<button class="msd-ic" aria-label="صوت" onclick="toggleMisharyAudio()">' + ICO.phone + '</button>' +
          '<button class="msd-ic" aria-label="المزيد" onclick="msMenu()">' + ICO.dots + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="msd-card' + (full ? ' done' : '') + '" onclick="msTap()">' +
        '<div class="msd-text">' + it.t + '</div>' +
        '<div class="msd-note">' + (it.note ? it.note : AR(need) + ' مرة') + '</div>' +
        '<div class="msd-ring">' + ringSVG() +
          '<div class="msd-in"><b>' + nums(AR(done), AR(need)) + '</b><i>' + (full ? 'تم الذكر' : 'تم الذكر') + '</i></div>' +
        '</div>' +
        '<div class="msd-prog"><i><em style="width:' + pct + '%"></em></i></div>' +
        '<div class="msd-nums"><span class="p-done">' + AR(done) + '</span><span class="p-need">' + AR(need) + '</span></div>' +
      '</div>' +
      '<div class="msd-actions">' +
        '<button class="msd-primary" onclick="msNext()">التالي</button>' +
        '<button class="msd-ghost" onclick="msReset()">إعادة</button>' +
      '</div>' +
      '<div class="msd-menu" id="msd-menu">' +
        '<button onclick="shareDhikr(' + i + ');msMenu()">بطاقة مشاركة</button>' +
        '<button onclick="resetSection();msMenu()">إعادة كل الأذكار</button>' +
      '</div>';
    var card = document.querySelector('#view-section > .card'); if (card) card.style.display = 'none';
    var back = document.querySelector('#view-section > .iconbtn'); if (back) back.style.display = 'none';
    R.classList.add('ms-focus');
  }
  window.msTap = function(){ tapDhikr(curIdx()); };
  window.msNext = function(){ var n = secItems().length; idxMap[curSection()] = Math.min(n - 1, curIdx() + 1); renderSectionMuse(); };
  window.msReset = function(){ resetDhikr(curIdx()); };
  window.msGoto = function(i){ idxMap[curSection()] = i; renderSectionMuse(); };
  window.msMenu = function(){ var m = document.getElementById('msd-menu'); if (m) m.classList.toggle('on'); };
  window.renderSection = renderSectionMuse;
  /* شريط علوي رفيع فوق الزخرفة + عناصر الدرج */
  function ensureTopbar(){
    if (document.getElementById('ms-topbar')) return;
    var d = document.createElement('div'); d.id = 'ms-topbar'; document.body.appendChild(d);
  }
  function ensureDrawerExtras(){
    var dr = document.getElementById('hd-drawer'); if (!dr) return;
    if (document.getElementById('ms-dr-extra')) return;
    var body = dr.querySelector('.hd-body'); if (!body) return;
    var sec = document.createElement('div'); sec.className = 'hd-sec'; sec.id = 'ms-dr-extra';
    sec.innerHTML = '<h4>المفضلة والورد</h4><div class="hd-row">' +
      '<button onclick="showView(\'favorites\')">★ المفضلة</button>' +
      '<button onclick="msWirdOpen()">◔ وردي</button></div>';
    body.insertBefore(sec, body.firstChild);
  }
  window.msDrawerExtras = ensureDrawerExtras;
  document.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('#menu-btn')) setTimeout(ensureDrawerExtras, 30); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ ensureTopbar(); setTimeout(ensureDrawerExtras, 800); });
  else { ensureTopbar(); setTimeout(ensureDrawerExtras, 800); }

  var _show = window.showView;
  window.showView = function(v){
    var r = _show.apply(this, arguments);
    if (v !== 'section') R.classList.remove('ms-focus');
    return r;
  };
  try { (0, eval)('renderSection = window.renderSection; showView = window.showView;'); } catch(e){}
})();
