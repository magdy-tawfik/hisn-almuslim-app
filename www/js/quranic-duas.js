/* الأدعية القرآنية: قائمة بالموقف، ثم نص الآية كاملًا مع السورة ورقم الآية وزر «افتح في المصحف». */
(function(){
  var el;
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function where(it){ return 'سورة ' + (window.surahName ? window.surahName(it.n) : DATA.quran[it.n - 1][1]) + ' — ' + (it.a.length > 1 ? 'الآيات ' + ar(it.a[0]) + '–' + ar(it.a[it.a.length - 1]) : 'الآية ' + ar(it.a[0])); }
  window.qduaOpen = function(i){
    if (i === undefined || i === null){
      el.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
        '<div class="card"><h2>الأدعية القرآنية</h2><div class="muted">' + ar(QDUAS_DATA.length) + ' دعاءً من القرآن الكريم</div></div>' +
        QDUAS_DATA.map(function(it, k){ return '<button class="listrow" onclick="qduaOpen(' + k + ')"><span class="grow"><b>' + it.h + '</b><div class="meta">' + it.s + ' — ' + where(it) + '</div></span><span class="chev">‹</span></button>'; }).join('');
    } else {
      var it = QDUAS_DATA[i];
      el.innerHTML = '<button class="iconbtn" onclick="qduaOpen()">‹ الأدعية القرآنية</button>' +
        '<div class="card"><h2 style="font-size:19px">' + it.h + '</h2><div class="muted">' + it.s + '</div></div>' +
        '<div class="card"><p class="ayah" style="margin:6px 0">' + it.t + '</p><div class="muted" style="text-align:center;margin-top:8px">' + where(it) + '</div></div>' +
        '<div class="rowbtns"><button onclick="qduaInQuran(' + i + ')">افتح في المصحف</button></div>';
    }
    showView('qdua'); window.scrollTo(0, 0);
  };
  window.qduaInQuran = function(i){
    var it = QDUAS_DATA[i]; openSurah(it.n);
    setTimeout(function(){
      var a = document.querySelector('#reader-text .ay[data-i="' + (it.a[0] - 1) + '"]'); if (!a) return;
      a.scrollIntoView({ block: 'center' });
      a.classList.add('tf-on'); setTimeout(function(){ a.classList.remove('tf-on'); }, 3500);
    }, 150);
  };
  function mk(){ el = document.createElement('section'); el.className = 'view'; el.id = 'view-qdua'; document.getElementById('view-home').parentNode.appendChild(el); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
})();
