/* أفعال الآية: دوس على رقم الآية ﴿١﴾ يفتح شيت: مشاركة كصورة، نسخ، تشغيل. */
(function(){
  var W = 1080, H = 1350, cur = null;
  function esc(s){ return String(s).replace(/[&<>]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function wrap(ctx, text, maxW){
    var words = text.split(/\s+/), lines = [], line = '';
    words.forEach(function(w){
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line){ lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }
  function draw(text, surahName, ayahNo){
    window.__ayahDrawSrc = text;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff8ec'); g.addColorStop(1, '#ffeed3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    /* إطار برتقالي */
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.strokeStyle = 'rgba(245,158,11,.35)'; ctx.lineWidth = 2; ctx.strokeRect(66, 66, W - 132, H - 132);
    ctx.textAlign = 'center'; ctx.direction = 'rtl';
    /* اسم السورة أعلى: Cairo من غير تشكيل (الكانفس بيكسر علامات التشكيل في Cairo) */
    var bare = String(surahName).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\s+/g, ' ').trim();
    ctx.fillStyle = '#b45309'; ctx.font = '700 42px Cairo, sans-serif';
    ctx.fillText('سورة ' + bare, W / 2, 170);
    /* الآية: نكبر الخط لأقصى درجة تسمح بيها المساحة */
    var maxW = W - 240, top = 250, bottom = H - 320, size = 132, lines, lh;
    do {
      ctx.font = '400 ' + size + 'px "Scheherazade New", serif'; lh = size * 1.75;
      lines = wrap(ctx, text, maxW); size -= 4;
    } while (lines.length * lh > bottom - top && size > 34);
    var total = lines.length * lh, y = top + (bottom - top - total) / 2 + lh * .72;
    ctx.fillStyle = '#3a2108';
    lines.forEach(function(l, k){ ctx.fillText(l, W / 2, y + k * lh); });
    ctx.font = '700 46px Cairo, sans-serif'; ctx.fillStyle = '#e8730a';
    ctx.fillText('﴿ ' + ar(ayahNo) + ' ﴾', W / 2, Math.min(y + (lines.length - 1) * lh + 110, H - 220));
    ctx.font = '700 36px Cairo, sans-serif'; ctx.fillStyle = '#c2620a';
    ctx.fillText('حصن المسلم', W / 2, H - 110);
    return c;
  }
  var sheet, backdrop;
  function build(){
    if (sheet) return;
    backdrop = document.createElement('div'); backdrop.className = 'qs-backdrop'; backdrop.id = 'ay-backdrop'; backdrop.onclick = close;
    sheet = document.createElement('div'); sheet.className = 'qs-sheet'; sheet.id = 'ay-sheet';
    sheet.innerHTML = '<div class="qs-grip"></div><h3 id="ay-title">الآية</h3>' +
      '<button class="ay-act" type="button" id="ay-share">مشاركة الآية كصورة</button>' +
      '<button class="ay-act" type="button" id="ay-copy">نسخ نص الآية</button>' +
      '<button class="ay-act" type="button" id="ay-play">تشغيل التلاوة من هنا</button>' +
      '<button class="qs-done" type="button" id="ay-close">إغلاق</button>';
    document.body.appendChild(backdrop); document.body.appendChild(sheet);
    sheet.querySelector('#ay-close').onclick = close;
    sheet.querySelector('#ay-copy').onclick = function(){
      if (!cur) return;
      var done = function(){ if (window.toast) toast('اتنسخت'); close(); };
      if (navigator.clipboard) navigator.clipboard.writeText(cur.text).then(done, done); else done();
    };
    sheet.querySelector('#ay-play').onclick = function(){ if (cur) playAyah(cur.i); close(); };
    sheet.querySelector('#ay-share').onclick = function(){ if (cur) share(); };
  }
  function open(el){
    build();
    var ay = el.closest('.ay'), an = ay.querySelector('.an');
    var text = ay.textContent; if (an) text = text.slice(0, text.length - an.textContent.length);
    var i = +ay.dataset.i;
    var s = window.curSurahNum || 1;
    var info = window.DATA_QURAN ? null : null;
    var name = (window.quranSurahName ? window.quranSurahName(s) : ('رقم ' + s));
    cur = { text: text.replace(/\s+$/, ''), i: i, surah: s, name: name };
    document.getElementById('ay-title').textContent = 'سورة ' + name + ' — الآية ' + ar(i + 1);
    backdrop.classList.add('on'); sheet.classList.add('on');
  }
  function close(){
    if (!sheet) return;
    backdrop.classList.remove('on'); sheet.classList.remove('on');
  }
  function share(){
    var run = function(){
      var c = draw(cur.text, cur.name, cur.i + 1);
      c.toBlob(function(blob){
        var url = URL.createObjectURL(blob), file = new File([blob], 'ayah.png', { type: 'image/png' });
        var m = document.createElement('div'); m.className = 'ay-modal';
        m.innerHTML = '<img src="' + url + '" alt="الآية"><div class="ay-modal-btns">' +
          '<button type="button" id="aym-go">مشاركة</button><button type="button" id="aym-save">حفظ</button><button type="button" id="aym-x">إغلاق</button></div>';
        document.body.appendChild(m);
        m.querySelector('#aym-x').onclick = function(){ m.remove(); };
        m.querySelector('#aym-save').onclick = function(){ var a = document.createElement('a'); a.href = url; a.download = 'ayah.png'; a.click(); };
        m.querySelector('#aym-go').onclick = function(){
          if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function(){});
          else m.querySelector('#aym-save').click();
        };
        close();
      }, 'image/png');
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
  }
  document.addEventListener('click', function(e){
    var an = e.target.closest && e.target.closest('#reader-text .an');
    if (an){ e.preventDefault(); e.stopPropagation(); open(an); }
  }, true);
  window.ayOpen = open;
})();
