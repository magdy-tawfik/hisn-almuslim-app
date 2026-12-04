/* آيات تريح القلب: بطاقة لكل آية بعنوانها وموقفها ونصها العثماني والسورة ورقم الآية. */
(function(){
  var el;
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  window.comfortOpen = function(){
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>آيات تريح القلب</h2><div class="muted">' + window.COMFORT_DATA.length + ' آية تهدّئ النفس وتذكّر برحمة الله</div></div>' +
      window.COMFORT_DATA.map(function(it){ return '<div class="dhikr"><div class="dhikr-head"><b>' + esc(it.h) + '</b><span class="rep-badge">' + esc(it.s) + '</span></div>' +
        '<p class="comfort-ayah" style="font-family:\'Scheherazade New\',serif;font-size:24px;line-height:2.1;margin:8px 0;text-align:center">' + esc(it.t) + '</p>' +
        '<div class="muted" style="text-align:center">' + esc(it.r) + '</div></div>'; }).join('');
    showView('comfort');
  };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-comfort'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
