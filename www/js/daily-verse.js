/* آية اليوم وذكر اليوم: بطاقة في الرئيسية وصفحة، وإشعار يومي في وقت يختاره المستخدم.
   على الويب: الإشعار يظهر طالما التطبيق مفتوح أو في الخلفية (المتصفح لا يسمح بإشعارات مجدولة والتطبيق مغلق).
   على أندرويد (Capacitor LocalNotifications): يُجدول لسبعة أيام قادمة ويصل والتطبيق مغلق. */
(function(){
  var KEY = 'dailyverse:v1', AYAT = [[2,152],[2,186],[2,255],[2,286],[3,139],[9,51],[13,28],[14,7],[20,46],[29,69],[39,53],[40,60],[65,3],[93,3],[93,5],[94,5],[94,6]], timer = null, el;
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function load(){ var s = { on: false, time: '07:00' }; try { var o = JSON.parse(localStorage.getItem(KEY)); if (o) for (var k in o) s[k] = o[k]; } catch(e){} return s; }
  function save(s){ try { localStorage.setItem(KEY, JSON.stringify(s)); } catch(e){} }
  function dayNo(d){ d = d || new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  var POOL = null;  /* نفس قائمة الودجت: data/daily-verses.json (تولّدها tools/gen_daily_verses.py) */
  try { fetch('data/daily-verses.json').then(function(r){ return r.json(); }).then(function(j){ if (j && j.verses && j.verses.length) POOL = j.verses; }).catch(function(){}); } catch(e){}
  function ayahFor(d){ var n = dayNo(d);
    if (POOL && POOL.length){ var v = POOL[n % POOL.length]; return { text: v.t, surah: v.s, n: v.n }; }
    var p = AYAT[n % AYAT.length], q = DATA.quran[p[0] - 1]; return { text: q[3][p[1] - 1], surah: q[1], n: p[1] }; }
  function dhikrFor(d){ var pool = DATA.morning.filter(function(x){ return x.t.length < 260; }); var it = pool[dayNo(d) % pool.length]; return String(it.t).replace(/<[^>]*>/g, ''); }
  function todayItem(d){ var even = dayNo(d) % 2 === 0; return even ? { title: 'آية اليوم', body: ayahFor(d).text } : { title: 'ذكر اليوم', body: dhikrFor(d) }; }
  function plugin(){ return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null; }
  function atTime(d, hhmm){ var p = hhmm.split(':'), x = new Date(d); x.setHours(+p[0], +p[1], 0, 0); return x; }
  function show(it){
    var opts = { body: it.body, tag: 'daily-verse', lang: 'ar', dir: 'rtl' };
    if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(function(r){ if (r && r.showNotification) r.showNotification(it.title, opts); else new Notification(it.title, opts); }).catch(function(){ try { new Notification(it.title, opts); } catch(e){} });
    else try { new Notification(it.title, opts); } catch(e){}
  }
  function scheduleWeb(s){
    if (timer) clearTimeout(timer); timer = null;
    if (!s.on || !('Notification' in window) || Notification.permission !== 'granted') return;
    var now = new Date(), t = atTime(now, s.time); if (t <= now) t = atTime(new Date(now.getTime() + 86400000), s.time);
    timer = setTimeout(function(){ show(todayItem(t)); scheduleWeb(load()); }, Math.min(t - now, 2147000000));
  }
  function scheduleNative(s){
    var p = plugin(); if (!p) return;
    var ids = []; for (var i = 0; i < 7; i++) ids.push({ id: 500 + i });
    p.cancel({ notifications: ids }).catch(function(){}).then(function(){
      if (!s.on) return;
      return p.requestPermissions().then(function(){
        var list = [], now = new Date();
        for (var i = 0; i < 7; i++){ var d = new Date(now.getTime() + i * 86400000), t = atTime(d, s.time); if (t <= now) continue; var it = todayItem(t); list.push({ id: 500 + i, title: it.title, body: it.body, schedule: { at: t, allowWhileIdle: true } }); }
        return p.schedule({ notifications: list });
      });
    }).catch(function(){});
  }
  function apply(){ var s = load(); scheduleWeb(s); scheduleNative(s); }
  function sel(n, step, cur){ var o = ''; for (var i = 0; i < n; i += step) o += '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + ar(('0' + i).slice(-2)) + '</option>'; return o; }
  function render(){
    var s = load(), a = ayahFor(), dk = dhikrFor(), perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    var note = plugin() ? 'الإشعار يصل على جهازك حتى والتطبيق مغلق.' : (perm === 'unsupported' ? 'المتصفح لا يدعم الإشعارات.' : 'في المتصفح يصل الإشعار طالما التطبيق مفتوح أو في الخلفية. في تطبيق الأندرويد يصل والتطبيق مغلق.');
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>آية اليوم</h2><p class="ayah">' + a.text + ' ﴿' + ar(a.n) + '﴾</p><div class="muted">' + a.surah + '</div></div>' +
      '<div class="card"><h2>ذكر اليوم</h2><p class="dhikr-text">' + dk + '</p></div>' +
      '<div class="card"><h2 style="font-size:17px">إشعار يومي</h2><label class="qhr-switch" style="margin:8px 0"><input type="checkbox" role="switch" class="qhr-switch-input" id="dv-on" ' + (s.on ? 'checked' : '') + ' onchange="dailyVerseSave()"><span class="qhr-switch-track"><span class="qhr-switch-thumb"></span></span> <span>فعّل الإشعار اليومي</span></label>' +
      '<div style="display:flex;align-items:center;gap:8px">الوقت <span style="display:flex;direction:ltr;align-items:center;gap:6px"><select id="dv-h" onchange="dailyVerseSave()" style="padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);font-size:17px">' + sel(24, 1, +s.time.split(':')[0]) + '</select> : <select id="dv-m" onchange="dailyVerseSave()" style="padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);font-size:17px">' + sel(60, 5, +s.time.split(':')[1]) + '</select> : </span></div>' +
      '<div class="muted" style="margin-top:8px" id="dv-note">' + note + '</div></div>';
  }
  window.dailyVerseOpen = function(){ render(); showView('dverse'); };
  window.dailyVerseSave = function(){
    var s = { on: document.getElementById('dv-on').checked, time: ('0' + document.getElementById('dv-h').value).slice(-2) + ':' + ('0' + document.getElementById('dv-m').value).slice(-2) };
    save(s);
    if (s.on && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().then(function(){ apply(); render(); });
    else { apply(); render(); }
  };
  window.__widgetOpen = function(t){ try { if (t === 'verse') dailyVerseOpen(); else if (t === 'dhikr') openSection('morning'); else if (t === 'calendar') showView('calendar'); window.__pw = null; } catch(e){} };
  window.dailyVerse = { todayItem: todayItem, show: show, apply: apply };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-dverse'; document.getElementById('view-home').parentNode.appendChild(el);
    var sub = document.getElementById('dv-tile-sub'); if (sub) sub.textContent = ayahFor().text.slice(0, 60) + '…'; apply(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
