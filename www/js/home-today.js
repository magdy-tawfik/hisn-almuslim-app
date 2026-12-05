/* ٢.٨: كارت «النهارده» في الرئيسية — اسم اليوم + التاريخ الهجري (أم القرى) والميلادي. */
(function(){
  function today(){
    var now = new Date(), g = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
    if (typeof window.gregorianToHijri !== 'function') return null;
    var h = window.gregorianToHijri(g[0], g[1], g[2]).h;
    var WD = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    var HM = ['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
    var GM = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    return {
      day: WD[now.getDay()] || '',
      hd: h[2], hm: HM[h[1] - 1] || '', hy: h[0],
      gd: g[2], gm: GM[g[1] - 1] || '', gy: g[0]
    };
  }
  function build(){
    var home = document.getElementById('d1-home');
    if (!home) return false;
    if (document.getElementById('d1-today')) return true;
    var t = today(); if (!t) return false;
    var b = document.createElement('button');
    b.id = 'd1-today'; b.className = 'd1-today'; b.type = 'button';
    b.setAttribute('onclick', "showView('calendar')");
    b.setAttribute('aria-label', 'التقويم الهجري');
    b.innerHTML =
      '<span class="d1t-day">' + t.day + '</span>' +
      '<span class="d1t-div"></span>' +
      '<span class="d1t-cols">' +
        '<span class="d1t-col"><span class="d1t-lbl">' + t.hm + '</span><b class="d1t-num">' + t.hd + '</b></span>' +
        '<span class="d1t-vline"></span>' +
        '<span class="d1t-col"><span class="d1t-lbl">' + t.gm + '</span><b class="d1t-num">' + t.gd + '</b></span>' +
      '</span>' +
      '<span class="d1t-div"></span>' +
      '<span class="d1t-years"><span>' + t.hy + '</span><span>' + t.gy + '</span></span>';
    home.insertBefore(b, home.firstChild);
    var badge = home.querySelector('.d1-badge');
    if (badge) badge.innerHTML = badge.innerHTML.replace('ذكر اليوم', 'ذكر يوم ' + t.day);
    return true;
  }
  function init(){
    if (build()) return;
    var n = 0, iv = setInterval(function(){ if (build() || ++n > 40) clearInterval(iv); }, 100);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
