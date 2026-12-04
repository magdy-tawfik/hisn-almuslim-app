/* من أسماء الله الحسنى الواردة: شبكة أسماء، والضغط على الاسم يفتح الآية التي ورد فيها (وشرحه إن وُجد). */
(function(){
  var el, page = 'list';
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function ayah(it){ var q = DATA.quran[it.s - 1]; return { surah: q[1], text: q[3][it.a - 1] }; }
  function list(){
    return '<div class="card"><h2>من أسماء الله الحسنى الواردة</h2><div class="muted">اضغط على الاسم لترى الآية التي ورد فيها</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:10px 0">' +
      ASMA_DATA.map(function(it, i){ return '<button class="bigbtn" style="margin:0;justify-content:center;padding:18px 8px;font-size:22px;font-weight:600" onclick="asmaOpen(' + i + ')">' + it.t + '</button>'; }).join('') + '</div>';
  }
  function detail(i){ var it = ASMA_DATA[i], a = ayah(it);
    return '<div class="card" style="text-align:center"><h2 style="font-size:34px;margin:6px 0">' + it.t + '</h2>' + (it.x ? '<p class="dhikr-text" style="font-size:19px;line-height:2">' + it.x + '</p>' : '') + '</div>' +
      '<div class="card"><div class="muted" style="margin-bottom:6px">من الآية</div><p class="ayah" style="font-size:24px">' + a.text + ' ﴿' + ar(it.a) + '﴾</p><div class="muted">' + a.surah + '</div></div>' +
      '<div class="rowbtns">' + (i > 0 ? '<button onclick="asmaOpen(' + (i - 1) + ')">› السابق</button>' : '') + (i < ASMA_DATA.length - 1 ? '<button onclick="asmaOpen(' + (i + 1) + ')">التالي ‹</button>' : '') + '</div>';
  }
  window.asmaOpen = function(i){ page = (i === undefined || i === null) ? 'list' : 'detail'; el.innerHTML = '<button class="iconbtn" onclick="asmaBack()">‹ رجوع</button>' + (page === 'list' ? list() : detail(i)); showView('asma'); };
  window.asmaBack = function(){ if (page === 'list') showView('home'); else asmaOpen(); };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-asma'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
