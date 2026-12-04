/* مواقف من السيرة: بطاقة لكل موقف بعنوانه وتصنيفه وملخصه، وقول النبي ﷺ أو الراوي حرفيًا إن وُجد. */
(function(){
  var el;
  window.siraOpen = function(){
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>مواقف من السيرة</h2><div class="muted">لمحات من حياة النبي ﷺ</div></div>' +
      SIRA_DATA.map(function(it){ return '<div class="dhikr"><div class="dhikr-head"><b>' + it.h + '</b>' + (it.c ? '<span class="rep-badge">' + it.c + '</span>' : '') + '</div>' +
        '<p style="font-size:18px;line-height:2;margin:6px 0">' + it.t + '</p>' + (it.q ? '<div class="note" style="font-size:18px;line-height:2">' + it.q + '</div>' : '') + '</div>'; }).join('');
    showView('sira');
  };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-sira'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
