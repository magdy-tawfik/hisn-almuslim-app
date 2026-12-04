/* أدعية المواقف: بطاقة لكل دعاء وعنوان الموقف فوقه. */
(function(){
  var el;
  window.mawaqifOpen = function(){
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>أدعية المواقف</h2><div class="muted">دعاء مناسب لكل حال</div></div>' +
      MAWAQIF_DATA.map(function(it){ return '<div class="dhikr"><div class="dhikr-head"><b>' + it.h + '</b></div>' + '<p class="dhikr-text">' + it.t + '</p></div>'; }).join('');
    showView('mawaqif');
  };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-mawaqif'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
