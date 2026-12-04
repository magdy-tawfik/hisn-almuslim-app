/* وضع الحفظ: اختر سورة ومدى آيات، وأخفِ نسبة من الكلمات، واضغط على المخفي لتراجع نفسك. التقدم محفوظ في IndexedDB عبر Dexie ويعمل دون إنترنت. */
(function(){
  var db = new Dexie('hisn-almuslim'); db.version(1).stores({ hifz: 'surah' });
  var LEVELS = [0, 25, 50, 75, 100], el, cur = null;
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function sname(n){ return DATA.quran[n - 1][1]; }
  function setup(saved){
    var done = {}; saved.forEach(function(r){ done[r.surah] = r; });
    var opts = DATA.quran.map(function(q){ return '<option value="' + q[0] + '">' + q[0] + '. ' + q[1] + '</option>'; }).join('');
    var list = saved.length ? '<div class="card"><h2 style="font-size:17px">ما حفظته</h2>' + saved.sort(function(a, b){ return a.surah - b.surah; }).map(function(r){
      return '<button class="bigbtn" style="margin:6px 0" onclick="hifzStart(' + r.surah + ',' + r.from + ',' + r.to + ',' + r.level + ')"><span class="menu-body"><b>' + sname(r.surah) + '</b><span class="muted">الآيات ' + ar(r.from) + ' إلى ' + ar(r.to) + (r.done ? ' — حفظتها ✓' : ' — المستوى ' + ar(r.level + 1)) + '</span></span><span class="chev">‹</span></button>'; }).join('') + '</div>' : '';
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>وضع الحفظ</h2><div class="muted">اختر السورة والآيات ثم أخفِ الكلمات وراجع نفسك</div>' +
      '<div style="margin-top:10px"><select id="hf-s" style="width:100%;padding:12px;border-radius:12px;font-size:17px;border:1px solid var(--line);background:var(--card);color:var(--text)">' + opts + '</select></div>' +
      '<div style="display:flex;gap:10px;margin-top:10px"><label style="flex:1">من آية<input id="hf-a" type="number" min="1" value="1" style="width:100%;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--text);font-size:17px"></label>' +
      '<label style="flex:1">إلى آية<input id="hf-b" type="number" min="1" value="3" style="width:100%;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--text);font-size:17px"></label></div>' +
      '<div class="rowbtns" style="margin-top:12px"><button onclick="hifzGo()">ابدأ</button></div></div>' + list;
    document.getElementById('hf-s').value = '112'; document.getElementById('hf-s').onchange = function(){ var n = DATA.quran[this.value - 1][3].length; document.getElementById('hf-a').value = 1; document.getElementById('hf-b').value = Math.min(3, n); };
    document.getElementById('hf-b').value = Math.min(3, DATA.quran[111][3].length);
  }
  window.hifzOpen = function(){ db.hifz.toArray().then(function(r){ setup(r); showView('hifz'); }); };
  window.hifzGo = function(){
    var s = +document.getElementById('hf-s').value, n = DATA.quran[s - 1][3].length;
    var a = Math.max(1, Math.min(n, +document.getElementById('hf-a').value || 1)), b = Math.max(a, Math.min(n, +document.getElementById('hf-b').value || a));
    hifzStart(s, a, b, 0);
  };
  function hidden(si, wi, pct){ var h = ((si * 7919 + wi * 104729) % 97) / 97 * 100; return h < pct; }
  function practice(){
    var c = cur, q = DATA.quran[c.surah - 1][3], si = 0, html = '';
    for (var i = c.from; i <= c.to; i++){
      html += q[i - 1].split(/\s+/).map(function(w){ si++; return hidden(si, w.length, LEVELS[c.level]) ? '<span class="hw" onclick="this.classList.toggle(\'rev\')">' + w + '</span>' : w; }).join(' ') + ' <span style="color:var(--gold-deep)">﴿' + ar(i) + '﴾</span> ';
    }
    el.innerHTML = '<button class="iconbtn" onclick="hifzOpen()">‹ رجوع</button>' +
      '<div class="card"><h2>' + sname(c.surah) + '</h2><div class="muted">الآيات ' + ar(c.from) + ' إلى ' + ar(c.to) + ' — المستوى ' + ar(c.level + 1) + ' من ' + ar(LEVELS.length) + ' (' + ar(LEVELS[c.level]) + '٪ مخفي)</div>' +
      '<div class="progress"><i style="width:' + (c.level / (LEVELS.length - 1) * 100) + '%"></i></div></div>' +
      '<div class="card"><p class="ayah">' + html + '</p><div class="muted">اضغط على الكلمة المخفية لتراها</div></div>' +
      '<div class="rowbtns"><button onclick="hifzLevel(-1)">أظهر أكثر</button><button onclick="hifzLevel(1)">أخفِ أكثر</button><button onclick="hifzDone()">✓ حفظتها</button></div>';
  }
  function persist(){ return db.hifz.put({ surah: cur.surah, from: cur.from, to: cur.to, level: cur.level, done: !!cur.done, updated: Date.now() }); }
  window.hifzStart = function(s, a, b, lv){ cur = { surah: s, from: a, to: b, level: lv || 0 }; practice(); showView('hifz'); persist(); };
  window.hifzLevel = function(d){ cur.level = Math.max(0, Math.min(LEVELS.length - 1, cur.level + d)); cur.done = false; practice(); persist(); };
  window.hifzDone = function(){ cur.level = LEVELS.length - 1; cur.done = true; persist().then(hifzOpen); };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-hifz'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
