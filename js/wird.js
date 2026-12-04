/* الورد اليومي: أذكار الصباح، ورد القرآن، أذكار المساء، أذكار النوم. شريط تقدم وعدد أيام متتالية، محفوظ محليًا ويعمل دون إنترنت. */
(function(){
  var KEY = 'wird:v1';
  var TASKS = [
    { id:'morning', t:'أذكار الصباح', s:'بعد الفجر', open:"openSection('morning')" },
    { id:'quran',   t:'ورد القرآن',   s:'ما تيسّر لك من كتاب الله', open:"showView('quran')" },
    { id:'evening', t:'أذكار المساء', s:'بعد العصر', open:"openSection('evening')" },
    { id:'sleep',   t:'أذكار النوم',  s:'قبل أن تنام', open:"openSection('ch28')" }
  ];
  var st, el;
  function load(){ try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ st = {}; } st.days = st.days || {}; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e){} }
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function key(d){ d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth()+1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function ago(n){ var d = new Date(); d.setDate(d.getDate() - n); return d; }
  function doneCount(k){ var day = st.days[k] || {}; return TASKS.filter(function(x){ return day[x.id]; }).length; }
  function full(k){ return doneCount(k) === TASKS.length; }
  function unit(n){ return n === 1 ? 'يوم متتالٍ' : (n === 2 ? 'يومان متتاليان' : (n <= 10 ? 'أيام متتالية' : 'يومًا متتاليًا')); }
  function streak(){ var n = 0, i = full(key()) ? 0 : 1; while (full(key(ago(i)))){ n++; i++; } return n; }
  function render(){
    var k = key(), day = st.days[k] || {}, dn = doneCount(k), s = streak();
    var wk = ''; for (var i = 6; i >= 0; i--){ var kk = key(ago(i)), f = full(kk), c = doneCount(kk);
      wk += '<span title="' + kk + '" style="display:inline-block;width:26px;height:26px;border-radius:50%;margin:0 3px;line-height:26px;font-size:12px;color:#fff;background:' + (f ? 'var(--gold-deep,#b8892e)' : (c ? 'var(--muted,#8a9a96)' : 'var(--line,#d9e2df)')) + '">' + (f ? '✓' : (c ? ar(c) : '')) + '</span>'; }
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>وردي اليومي</h2><div class="muted">' + (dn === TASKS.length ? 'أتممت وردك اليوم، تقبّل الله منك' : 'أكملت ' + ar(dn) + ' من ' + ar(TASKS.length)) + '</div>' +
      '<div class="progress"><i style="width:' + (dn / TASKS.length * 100) + '%"></i></div>' +
      '<div style="margin-top:12px;text-align:center"><b style="font-size:30px">' + ar(s) + '</b> <span class="muted">' + unit(s) + '</span></div>' +
      '<div style="text-align:center;margin-top:8px">' + wk + '</div></div>' +
      TASKS.map(function(x){ var d = !!day[x.id];
        return '<div class="dhikr' + (d ? ' done' : '') + '"><div class="dhikr-head"><b>' + x.t + '</b>' + (d ? '<span class="done-check">✓</span>' : '') + '</div>' +
          '<div class="muted">' + x.s + '</div><div class="rowbtns" style="margin-top:8px"><button onclick="' + x.open + '">افتح</button>' +
          '<button onclick="wirdToggle(\'' + x.id + '\')">' + (d ? '↺ إلغاء' : '✓ تم') + '</button></div></div>'; }).join('');
  }
  function home(){ var s = document.getElementById('wird-sub'), b = document.getElementById('wird-bar'); if (!s) return;
    var dn = doneCount(key()); s.textContent = 'أكملت ' + ar(dn) + ' من ' + ar(TASKS.length) + (streak() ? ' — ' + ar(streak()) + ' ' + unit(streak()) : ''); if (b) b.style.width = (dn / TASKS.length * 100) + '%'; }
  window.wirdOpen = function(){ load(); render(); showView('wird'); };
  window.wirdToggle = function(id){ var k = key(); st.days[k] = st.days[k] || {}; st.days[k][id] = !st.days[k][id]; save(); render(); home(); };
  window.wirdHome = function(){ load(); home(); };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-wird'; document.getElementById('view-home').parentNode.appendChild(el); wirdHome(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
