/* أذكار المواقف: اختر موقفك (خروج من البيت، سفر، مطر، خوف...) فتفتح الأذكار المناسبة من أبواب الحصن بنفس العدّاد. */
(function(){
  var SIT = [
    ['خروج من البيت', [10]], ['دخول البيت', [11]], ['الطعام', [69, 70, 72]], ['السفر', [95, 96, 104, 105]],
    ['المطر', [64, 65]], ['الريح والرعد', [61, 62]], ['الخوف والفزع', [126, 39]], ['الهم والحزن', [34, 35]],
    ['الغضب', [82, 45]], ['زيارة المريض', [49, 124]], ['المصيبة', [53]], ['العطاس', [77]],
    ['المسجد', [12, 13, 14]], ['دخول الخلاء', [6, 7]], ['لبس الثوب', [2, 3, 4]], ['الهلال', [67]],
    ['الإفطار', [68]], ['المجلس', [84, 85]], ['السوق', [98]], ['من رأى مبتلى', [83]], ['الدَّين', [41]], ['الاستخارة', [26]]
  ];
  var el;
  function ch(n){ return DATA.chapters.find(function(c){ return c.n === n; }); }
  function menu(){
    return '<div class="card"><h2>أذكار المواقف</h2><div class="muted">اختر موقفك لتجد ما يُقال فيه</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:10px 0">' +
      SIT.map(function(s, i){ return '<button class="bigbtn" style="margin:0;justify-content:center;padding:16px 8px;font-size:17px;font-weight:600" onclick="situOpen(' + i + ')">' + s[0] + '</button>'; }).join('') + '</div>';
  }
  window.situOpen = function(i){
    if (i === undefined || i === null){ el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' + menu(); showView('situ'); return; }
    var s = SIT[i], list = s[1].map(ch).filter(Boolean);
    if (list.length === 1){ openSection('ch' + list[0].n); return; }
    el.innerHTML = '<button class="iconbtn" onclick="situOpen()">‹ رجوع</button><div class="card"><h2>' + s[0] + '</h2></div>' +
      list.map(function(c){ return '<button class="bigbtn" onclick="openSection(\'ch' + c.n + '\')"><span class="menu-body"><b>' + c.ar + '</b><span class="muted">' + c.items.length + (c.items.length === 1 ? ' ذكر' : ' أذكار') + '</span></span><span class="chev">‹</span></button>'; }).join('');
    showView('situ');
  };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-situ'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
