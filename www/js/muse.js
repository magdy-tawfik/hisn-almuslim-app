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

  /* ---------------- الرئيسية ---------------- */
  var C = 2 * Math.PI * 104;
  function homeHTML(){
    var st = sectionState();
    var title = st.k === 'evening' ? 'أذكار المساء' : 'أذكار الصباح';
    var sub = st.k === 'evening' ? 'ورد المساء' : 'ورد الصباح';
    var p = st.total ? Math.round(st.done / st.total * 100) : 0;
    var off = C - (C * p / 100);
    var taps = tapsToday(), stk = streakDays();
    return '' +
      '<div class="ms-hero"><h1>' + title + '</h1><p>' + sub + ' · ' + ar(st.done) + ' من ' + ar(st.total) + '</p></div>' +
      '<div class="ms-ring-wrap"><div class="ms-ring">' +
        '<svg viewBox="0 0 240 240" aria-hidden="true">' +
          '<defs><linearGradient id="msGold" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#f9ecc4"/><stop offset=".5" stop-color="#e3c078"/><stop offset="1" stop-color="#b98f3c"/>' +
          '</linearGradient></defs>' +
          '<circle class="ms-ring-bg" cx="120" cy="120" r="104"/>' +
          '<circle class="ms-ring-fg" cx="120" cy="120" r="104" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
        '</svg>' +
        '<div class="ms-ring-in"></div>' +
        '<b>' + ar(st.done) + '</b><span>من ' + ar(st.total) + ' ذكرًا</span>' +
      '</div></div>' +
      '<div class="ms-stats">' +
        '<div class="ms-stat"><span>تشييكات اليوم</span><b>' + ar(taps) + '</b></div>' +
        '<div class="ms-stat"><span>أيام التتابع</span><b>' + ar(stk) + '</b></div>' +
      '</div>' +
      '<button class="ms-cta" onclick="openSection(\'' + st.k + '\')">تابع الورد</button>' +
      '<div class="ms-sec">أذكار سريعة</div>' +
      '<div class="ms-quick">' +
        '<button onclick="openSection(\'evening\')"><span><b>أذكار المساء</b><small>بعد العصر</small></span>' +
          '<i><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg></i></button>' +
        '<button onclick="showView(\'favorites\')"><span><b>المفضلة</b><small>أذكارك المحفوظة</small></span>' +
          '<i><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z"/></svg></i></button>' +
      '</div>';
  }
  function buildHome(){
    var v = document.getElementById('view-home'); if (!v) return;
    var el = document.getElementById('ms-home');
    if (!el){ el = document.createElement('div'); el.id = 'ms-home'; v.insertBefore(el, v.firstChild); }
    el.style.setProperty('display', 'block', 'important');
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
        '<button onclick="wirdOpen()"><span>وردي اليومي</span><b style="color:rgba(201,162,74,.85);font-weight:400">›</b></button>' +
      '</div>' +
      '<div class="ms-set-card"><div class="ms-row"><span>عن التطبيق<small>حصن المسلم — أذكار وقرآن · يعمل بدون إنترنت</small></span><b style="color:#f3dfa9;font-size:13px;font-weight:600">٣٫٨</b></div>' +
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
})();
