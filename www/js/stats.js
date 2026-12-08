/* إحصائياتي: عدد الأذكار والسور وأيام الاستخدام وآخر ٧ أيام. محلي بالكامل ويعمل دون إنترنت. */
(function(){
  var KEY = 'stats:v1', st, el;
  function load(){ try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ st = {}; } st.days = st.days || {}; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e){} }
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function key(d){ d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth()+1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function ago(n){ var d = new Date(); d.setDate(d.getDate() - n); return d; }
  function day(){ var k = key(); st.days[k] = st.days[k] || { t:0, s:[] }; return st.days[k]; }
  function logTap(){ load(); day().t++; save(); }
  function logSurah(n){ load(); var d = day(); if (d.s.indexOf(n) < 0){ d.s.push(n); save(); } }
  function sum(f){ var t = 0; Object.keys(st.days).forEach(function(k){ t += f(st.days[k]); }); return t; }
  function useStreak(){ var n = 0, i = st.days[key()] ? 0 : 1; while (st.days[key(ago(i))]){ n++; i++; } return n; }
  function box(n, l){ return '<div style="flex:1;min-width:42%;text-align:center;padding:12px 6px"><div style="font-size:30px;font-weight:800;color:var(--gold-deep)"><span class="cu" data-n="' + n + '">' + ar(n) + '</span></div><div class="muted">' + l + '</div></div>'; }
  function lsJSON(k){ try { return JSON.parse(localStorage.getItem(k)) || null; } catch(e){ return null; } }
  function cu(){ try { if (!window.countUp) return; el.querySelectorAll('.cu').forEach(function(n){ var v = +n.getAttribute('data-n') || 0; if (!v) return; var c = new countUp.CountUp(n, v, { duration: 1.1, formattingFn: ar }); c.start(); }); } catch(e){} }
  var WN=[['morning','الصباح','#ff8a00'],['quran','القرآن','#ffc83d'],['evening','المساء','#9bd68a'],['sleep','النوم','#4fc3b5']];
  function segs(wd){ var a=[],i; for(i=0;i<4;i++){ a.push((wd[WN[i][0]]?WN[i][2]:'#f3e7d3')+' '+(i*25)+'% '+((i+1)*25-1.2)+'%'); a.push('transparent '+((i+1)*25-1.2)+'% '+((i+1)*25)+'%'); } return 'conic-gradient('+a.join(',')+')'; }
  function legend(wd){ return WN.map(function(w){ return '<span><i style="background:'+(wd[w[0]]?w[2]:'#f3e7d3')+'"></i>'+w[1]+'</span>'; }).join(''); }
  function FR(){ return window.frappe || window['frappe-charts'] || null; }
  function chart(vals){ try { var h = document.getElementById('st-chart'); if (!h || !FR()) return; var v = vals.slice().reverse();
    new (FR().Chart)(h, { type: 'bar', height: 190, colors: [document.documentElement.getAttribute("data-skin")==="muse" ? "#e3c078" : (document.documentElement.getAttribute("data-look")==="kindah" ? "#f7a81c" : "#f6d98c")], lineOptions: { regionFill: 1, hideDots: 0, dotSize: 4 }, data: { labels: v.map(function(x){ return x[0]; }), datasets: [{ name: 'أذكار', values: v.map(function(x){ return x[1]; }) }] },
      axisOptions: { xIsSeries: true, yAxisMode: 'tick' }, tooltipOptions: { formatTooltipY: function(d){ return ar(d); } } }); } catch(e){} }
  var TD = ['سُبْحَانَ اللَّهِ','الْحَمْدُ لِلَّهِ','اللَّهُ أَكْبَرُ','لَا إِلَهَ إِلَّا اللَّهُ','أَسْتَغْفِرُ اللَّهَ','الصلاة على النبي ﷺ'];
  function d1top(vals, tas){
    var wk = vals.reduce(function(a, x){ return a + x[1]; }, 0), pw = 0; for (var i = 7; i < 14; i++){ var d = st.days[key(ago(i))]; pw += d ? d.t : 0; }
    var delta = pw ? Math.round((wk - pw) / pw * 100) : null, goal = 700, p = Math.min(100, Math.round(wk / goal * 100));
    var top = '—', mx = 0; if (tas && tas.c) Object.keys(tas.c).forEach(function(k){ if (tas.c[k] > mx){ mx = tas.c[k]; top = TD[k] || '—'; } });
    var mosque = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2.6 2.1 4.2 4 4.2 6.2H7.8C7.8 7 9.4 5.1 12 3z"/><path d="M4.5 21v-7.5a7.5 7.5 0 0 1 15 0V21"/><path d="M10 21v-4h4v4"/></svg>';
    var trophy = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8"/></svg>';
    var star = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 2.8 1.1-6.1L3.2 9.4l6.1-.8z"/></svg>';
    return '<div class="d1-card" style="text-align:start"><div class="muted" style="font-weight:700">إجمالي الأذكار هذا الأسبوع</div><div class="d1-week"><div class="d1-ring" style="--p:' + p + '">' + mosque + '</div><div><div class="big"><span class="cu" data-n="' + wk + '">' + ar(wk) + '</span></div>' + (delta === null ? '<div class="muted">ابدأ تسجيل أذكارك</div>' : '<div class="' + (delta >= 0 ? 'up' : 'down') + '">' + (delta >= 0 ? '↑ ' : '↓ ') + ar(Math.abs(delta)) + '٪ عن الأسبوع الماضي</div>') + '</div></div></div>' +
      '<div class="d1-two"><div class="d1-mini"><div class="ic">' + star + '</div><div class="l">أكثر ذكر</div><div class="v" style="font-size:16px;line-height:1.7">' + top + '</div></div><div class="d1-mini"><div class="ic">' + trophy + '</div><div class="l">أيام الاستمرار</div><div class="v">' + ar(useStreak()) + ' <span style="font-size:13px;font-weight:600">يومًا</span></div></div></div>' +
      '<div class="d1-card" style="text-align:start"><div class="muted" style="font-weight:700;margin-bottom:6px">تطور الذكر</div><div id="st-chart" style="direction:ltr"></div></div>';
  }
  function render(){
    load(); var W = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'], max = 1, bars = '';
    var vals = []; for (var i = 6; i >= 0; i--){ var d = st.days[key(ago(i))], v = d ? d.t : 0; vals.push([W[ago(i).getDay()], v]); if (v > max) max = v; }
    vals.forEach(function(x){ bars += '<div style="flex:1;text-align:center"><div style="height:90px;display:flex;align-items:flex-end;justify-content:center"><div style="width:60%;min-height:3px;height:' + (x[1] / max * 100) + '%;background:linear-gradient(180deg,var(--gold-deep),var(--green));border-radius:6px 6px 2px 2px"></div></div><div style="font-size:11px" class="muted">' + ar(x[1]) + '</div><div style="font-size:10px">' + x[0] + '</div></div>'; });
    var tas = lsJSON('tasbih:v1'), wr = lsJSON('wird:v1'), extra = '';
    if (tas && tas.tot) extra += box(tas.tot, 'تسبيحة في العداد');
    if (wr && wr.days){ var full = Object.keys(wr.days).filter(function(k){ var o = wr.days[k]; return o.morning && o.quran && o.evening && o.sleep; }).length; extra += box(full, 'يوم أتممت فيه وردك'); }
    var tapsAll = sum(function(d){ return d.t; }), surahs = {}; Object.keys(st.days).forEach(function(k){ st.days[k].s.forEach(function(n){ surahs[n] = 1; }); });
    var wd = wr && wr.days && wr.days[key()] || {}, wdone = ['morning','quran','evening','sleep'].filter(function(k){ return wd[k]; }).length, pc = Math.round(wdone / 4 * 100);
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' + d1top(vals, tas) +
      '<div class="card"><h2>تقدّمك اليوم</h2><div class="donut-wrap"><div class="donut" style="--p:' + pc + ';--seg:' + segs(wd) + '"><b>' + (pc ? ar(pc) + '٪' : '<span class="donut-start">ابدأ وردك</span>') + '</b></div><div class="donut-leg">' + legend(wd) + '</div></div><div class="donut-cap">أكملت ' + ar(wdone) + ' من ٤ في وردك اليومي</div></div>' +
      '<div class="card"><h2>إحصائياتي</h2><div class="muted">تُحسب على جهازك فقط</div><div style="display:flex;flex-wrap:wrap;margin-top:6px">' +
      box(day().t, 'ذكر اليوم') + box(sum(function(d){ return d.t; }), 'إجمالي الأذكار') + box(useStreak(), 'أيام متتالية بالتطبيق') + box(Object.keys(surahs).length, 'سورة فتحتها من ١١٤') + extra + '</div></div>' +
      '';
    cu(); chart(vals);
  }
  window.statsOpen = function(){ render(); showView('stats'); };
  function wrapFn(name, f){ var o = window[name]; if (typeof o === 'function'){ var w = function(){ try { f.apply(null, arguments); } catch(e){} return o.apply(this, arguments); }; window[name] = w; try { (0, eval)(name + ' = window.' + name); } catch(e){} } }
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-stats'; document.getElementById('view-home').parentNode.appendChild(el);
    wrapFn('tapDhikr', function(){ logTap(); }); wrapFn('openSurah', function(n){ logSurah(n); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
