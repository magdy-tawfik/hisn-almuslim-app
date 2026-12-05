/* حجم خط الآيات في القارئ: شيت صغير بأربع درجات، ويتحفظ الاختيار. */
(function(){
  var SIZES = [['صغير', 20], ['عادي', 23], ['كبير', 27], ['كبير جدًا', 32]];
  var KEY = 'quran_fs:v1';
  var cur = parseInt(localStorage.getItem(KEY) || '23', 10);
  if (!SIZES.some(function(s){ return s[1] === cur; })) cur = 23;
  function apply(){
    var el = document.getElementById('reader-text'); if (!el) return;
    el.style.fontSize = cur + 'px';
    el.style.lineHeight = '2.15';
  }
  function paintSheet(){
    var box = document.getElementById('qs-sheet'); if (!box) return;
    box.querySelectorAll('.qs-opt').forEach(function(b){ b.classList.toggle('on', +b.dataset.s === cur); });
    var pv = box.querySelector('.qs-preview'); if (pv) pv.style.fontSize = cur + 'px';
  }
  function build(){
    if (document.getElementById('qs-sheet')) return;
    var wrap = document.createElement('div');
    wrap.className = 'qs-backdrop'; wrap.id = 'qs-backdrop'; wrap.setAttribute('onclick', 'qsClose()');
    var sh = document.createElement('div');
    sh.className = 'qs-sheet'; sh.id = 'qs-sheet';
    sh.innerHTML = '<div class="qs-grip"></div>' +
      '<h3>حجم خط الآيات</h3>' +
      '<p class="qs-preview ayah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>' +
      '<div class="qs-opts">' + SIZES.map(function(s){
        return '<button class="qs-opt" type="button" data-s="' + s[1] + '">' + s[0] + '</button>';
      }).join('') + '</div>' +
      '<button class="qs-done" type="button" onclick="qsClose()">تم</button>';
    document.body.appendChild(wrap);
    document.body.appendChild(sh);
    sh.querySelectorAll('.qs-opt').forEach(function(b){ b.addEventListener('click', function(){ qsSet(+b.dataset.s); }); });
  }
  window.qsOpen = function(){ build(); paintSheet(); document.getElementById('qs-backdrop').classList.add('on'); document.getElementById('qs-sheet').classList.add('on'); };
  window.qsClose = function(){
    var b = document.getElementById('qs-backdrop'), s = document.getElementById('qs-sheet');
    if (b) b.classList.remove('on'); if (s) s.classList.remove('on');
  };
  window.qsSet = function(v){ cur = v; localStorage.setItem(KEY, String(v)); apply(); paintSheet(); };
  var os = window.openSurah;
  if (typeof os === 'function') window.openSurah = function(){ var r = os.apply(this, arguments); apply(); return r; };
  document.addEventListener('DOMContentLoaded', apply);
  apply();
})();
