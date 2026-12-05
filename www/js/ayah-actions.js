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
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var DIAC1 = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;
  function bare(t){ return String(t).replace(DIAC, '').replace(/\u0671/g, '\u0627').replace(/\s+/g, ' ').trim(); }
  /* البسملة المدموجة في أول آية (لو موجودة) تتعرض سطر لوحدها فوق الآية — عرض بس، البيانات ما بتتغيرش */
  function splitBasmala(t){
    var n = bare(t), B = 'بسم الله الرحمن الرحيم';
    if (n.indexOf(B) === 0 && n.slice(B.length).trim().length > 3){
      var count = 0, i = 0;
      for (; i < t.length && count < B.length; i++){ if (!DIAC1.test(t.charAt(i)) && t.charAt(i) !== ' ') count++; }
      var rest = t.slice(i).replace(/^[\s،:]+/, '');
      if (bare(rest).length > 3) return { bas: t.slice(0, i).trim(), rest: rest };
    }
    return { bas: '', rest: t };
  }
  function measure(ctx, text, size, maxW){
    ctx.font = '400 ' + size + 'px "Scheherazade New", serif';
    var lh = Math.round(size * 1.85);
    return { lines: wrap(ctx, text, maxW), lh: lh, size: size };
  }
  function fit(ctx, text, size, maxW, availH){
    var lay = measure(ctx, text, size, maxW);
    while (lay.lines.length * lay.lh > availH && lay.size > 34) lay = measure(ctx, text, lay.size - 4, maxW);
    return lay;
  }
  function draw(text, surahName, ayahNo){
    window.__ayahDrawSrc = text;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff8ec'); g.addColorStop(1, '#ffeed3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.strokeStyle = 'rgba(245,158,11,.35)'; ctx.lineWidth = 2; ctx.strokeRect(66, 66, W - 132, H - 132);
    ctx.textAlign = 'center'; ctx.direction = 'rtl';
    /* اسم السورة: Cairo من غير تشكيل (الكانفس بيكسر التشكيل في Cairo) */
    ctx.fillStyle = '#b45309'; ctx.font = '700 42px Cairo, sans-serif';
    ctx.fillText('سورة ' + bare(surahName), W / 2, 170);

    var maxW = W - 300, top = 240, bottom = H - 330;
    var parts = splitBasmala(text);
    var ay = fit(ctx, parts.rest, 96, maxW, bottom - top - 90);
    var bas = parts.bas ? measure(ctx, parts.bas, Math.max(34, Math.round(ay.size * 0.62)), maxW) : null;
    var gap = bas ? Math.round(ay.size * 0.9) : 0;
    var total = ay.lines.length * ay.lh + (bas ? bas.lines.length * bas.lh + gap : 0);
    var y = top + Math.max(0, (bottom - top - total) / 2);

    if (bas){
      ctx.font = '400 ' + bas.size + 'px "Scheherazade New", serif';
      ctx.fillStyle = '#b98c2f';
      bas.lines.forEach(function(l, k){ ctx.fillText(l, W / 2, y + bas.lh * .78 + k * bas.lh); });
      y += bas.lines.length * bas.lh + gap;
    }
    ctx.font = '400 ' + ay.size + 'px "Scheherazade New", serif';
    ctx.fillStyle = '#3a2108';
    ay.lines.forEach(function(l, k){ ctx.fillText(l, W / 2, y + ay.lh * .78 + k * ay.lh); });

    ctx.font = '700 46px Cairo, sans-serif'; ctx.fillStyle = '#e8730a';
    ctx.fillText('﴿ ' + ar(ayahNo) + ' ﴾', W / 2, Math.min(y + ay.lines.length * ay.lh + 70, H - 230));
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
