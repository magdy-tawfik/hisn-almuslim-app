/* أذكار بعد الصلاة: بطاقة لكل ذكر بوقته وعدد تكراره. */
(function(){
  var el;
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  window.afterPrayerOpen = function(){
    el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>أذكار بعد الصلاة</h2><div class="muted">تُقال بعد السلام من الصلاة المفروضة</div></div>' +
      AFTERPRAYER_DATA.map(function(it){
        return '<div class="dhikr"><div class="dhikr-head"><b>' + it.h + '</b>' + (it.r > 1 ? '<span class="chip" style="background:#f6ecd2;color:#8a6a1c;border-radius:999px;padding:3px 12px;font-size:13px;font-weight:700">× ' + ar(it.r) + '</span>' : '') + '</div>' +
          '<p class="dhikr-text">' + it.t + '</p><div class="muted">' + it.w + '</div></div>';
      }).join('');
    showView('afterprayer'); window.scrollTo(0, 0);
  };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-afterprayer'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
