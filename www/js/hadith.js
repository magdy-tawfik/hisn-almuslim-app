/* قسم الحديث: الأربعون النووية والقدسية مضمّنة، والكتب الستة تتحمّل عند الطلب.
   البيانات من hadith-api (Unlicense) عبر jsDelivr. */
(function(){
  'use strict';
  var CDN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-';
  var BOOKS = [
    { id:'nawawi',  name:'الأربعون النووية',  count:42,  builtin:true },
    { id:'qudsi',   name:'الأربعون القدسية',  count:40,  builtin:true },
    { id:'bukhari', name:'صحيح البخاري',      mb:9.0 },
    { id:'muslim',  name:'صحيح مسلم',         mb:7.9 },
    { id:'abudawud',name:'سنن أبي داود',      mb:6.3 },
    { id:'tirmidhi',name:'جامع الترمذي',      mb:6.3 },
    { id:'nasai',   name:'سنن النسائي',       mb:6.1 },
    { id:'ibnmajah',name:'سنن ابن ماجه',      mb:4.7 },
    { id:'malik',   name:'موطأ مالك',         mb:1.9 }
  ];
  var PAGE = 25;
  var $ = function(id){ return document.getElementById(id); };
  var ar = function(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function esc(s){ return String(s).replace(/[&<>]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }

  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(t){
    return String(t||'').replace(DIAC,'').replace(/\u0671/g,'ا')
      .replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
      .replace(/\s+/g,' ').trim();
  }
  var DM = '[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*';
  var SHAPE = {'ا':'[اأإآٱ]','ي':'[يى]','ى':'[يى]','ه':'[ةه]','و':'[وؤ]','ئ':'[ئي]'};
  function tokRe(t){
    return t.split('').map(function(ch){
      var base = SHAPE[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return base + DM;
    }).join('');
  }
  function hl(text, toks){
    if (!toks || !toks.length) return esc(text);
    var re = new RegExp('(' + toks.map(tokRe).join('|') + ')', 'g');
    var out = '', last = 0, m;
    while ((m = re.exec(text))){
      out += esc(text.slice(last, m.index)) + '<mark class="hl">' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
      if (!m[0].length) re.lastIndex++;
    }
    return out + esc(text.slice(last));
  }

  var DB = null;
  function db(){
    return DB || (DB = new Promise(function(res, rej){
      var r = indexedDB.open('hisn-hadith', 1);
      r.onupgradeneeded = function(){ r.result.createObjectStore('books', { keyPath:'id' }); };
      r.onsuccess = function(){ res(r.result); };
      r.onerror = function(){ rej(r.error); };
    }));
  }
  function idb(mode, fn){
    return db().then(function(d){
      return new Promise(function(res, rej){
        var tx = d.transaction('books', mode), st = tx.objectStore('books'), out;
        var rq = fn(st);
        if (rq) rq.onsuccess = function(){ out = rq.result; };
        tx.oncomplete = function(){ res(out); };
        tx.onerror = function(){ rej(tx.error); };
      });
    });
  }
  var store = {
    get: function(id){ return idb('readonly', function(st){ return st.get(id); }); },
    put: function(rec){ return idb('readwrite', function(st){ return st.put(rec); }); },
    del: function(id){ return idb('readwrite', function(st){ return st.delete(id); }); },
    all: function(){ return idb('readonly', function(st){ return st.getAll(); }); }
  };

  var loaded = {}, savedIds = {}, cur = null;

  function bookById(id){ for (var i=0;i<BOOKS.length;i++) if (BOOKS[i].id === id) return BOOKS[i]; return null; }
  function fromBuiltin(id){
    var b = window.HADITH_BUILTIN && window.HADITH_BUILTIN[id];
    if (!b) return null;
    return { name: b.name, items: b.items.map(function(h){ return { n:h.n, t:h.t, sec:'' }; }) };
  }
  function fromApi(id, raw){
    var meta = raw.metadata || {}, secs = meta.sections || {};
    var items = (raw.hadiths || []).map(function(h){
      var ref = h.reference || {};
      var secName = typeof ref === 'object' ? (secs[ref.book] || '') : '';
      return { n: h.hadithnumber, t: String(h.text||'').trim(), sec: secName };
    });
    return { name: meta.name || id, items: items };
  }

  function renderBooks(){
    cur = null;
    var n = Object.keys(savedIds).length;
    var h = '<div class="hd-head"><b>الكتب</b><span style="font-size:12px;color:var(--d1-muted)">' +
      (n ? 'المحمّل: ' + ar(n) + ' كتاب' : 'الكتب الستة تتحمّل مرة واحدة وتبقى أوفلاين') + '</span></div>';
    h += BOOKS.map(function(b){
      var have = !!savedIds[b.id];
      var sub = b.builtin ? (ar(b.count) + ' حديثًا — مضمّن') : (have ? 'محمّل — أوفلاين' : 'تحميل ≈ ' + ar(Math.round(b.mb)) + ' ميجا');
      var btn = (have || b.builtin) ? '<button data-open="' + b.id + '">فتح</button>' : '<button class="p" data-dl="' + b.id + '">تحميل</button>';
      var del = (have && !b.builtin) ? '<button data-del="' + b.id + '">حذف</button>' : '';
      return '<div class="card book"><div class="nm">' + esc(b.name) + '<div class="ct">' + sub + '</div></div>' + btn + del + '</div>';
    }).join('');
    $('list').innerHTML = h;
  }

  function hadithCard(it, toks, bookName){
    var t = esc(it.t).replace(/"/g, '&quot;');
    return '<div class="card"><div class="meta"><span class="n">حديث ' + ar(it.n) + '</span>' +
      (it.sec ? '<span>' + esc(it.sec) + '</span>' : '') +
      (bookName ? '<span>' + esc(bookName) + '</span>' : '') + '</div>' +
      '<div class="txt">' + hl(it.t, toks) + '</div>' +
      '<div class="rowbtns"><button data-copy="' + t + '">نسخ</button>' +
      '<button data-share="' + t + '" data-title="' + esc(bookName || '') + '" data-n="' + it.n + '">مشاركة كصورة</button></div></div>';
  }

  function renderBook(){
    if (!cur) return renderBooks();
    var h = '<div class="hd-head"><button data-back="1">‹ رجوع</button><b>' + esc(cur.name) + '</b>' +
      '<span style="font-size:12px;color:var(--d1-muted)">' + ar(cur.items.length) + ' حديثًا</span></div>';
    var end = Math.min(cur.shown, cur.items.length);
    for (var i=0;i<end;i++) h += hadithCard(cur.items[i], null, '');
    if (end < cur.items.length) h += '<button id="more" class="p">المزيد (' + ar(cur.items.length - end) + ')</button>';
    $('list').innerHTML = h;
    window.scrollTo(0, 0);
  }

  function openBook(id){
    if (loaded[id]){ cur = { id:id, name: loaded[id].name, items: loaded[id].items, shown: PAGE }; return renderBook(); }
    var bi = fromBuiltin(id);
    if (bi){ loaded[id] = bi; cur = { id:id, name: bi.name, items: bi.items, shown: PAGE }; return renderBook(); }
    store.get(id).then(function(rec){
      if (!rec) return renderBooks();
      var d = fromApi(id, rec.raw);
      d.name = (bookById(id) || {}).name || d.name;
      loaded[id] = d; savedIds[id] = 1;
      cur = { id:id, name: d.name, items: d.items, shown: PAGE };
      renderBook();
    });
  }

  function download(id){
    var b = bookById(id);
    var btn = document.querySelector('[data-dl="' + id + '"]');
    var card = btn ? btn.closest('.card') : null;
    if (btn){ btn.textContent = 'بيحمّل…'; btn.disabled = true; }
    if (card){ var pg = document.createElement('div'); pg.className = 'prog'; pg.innerHTML = '<i></i>'; card.appendChild(pg); }
    fetch(CDN + id + '.min.json').then(function(r){
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function(raw){
      return store.put({ id:id, name:(raw.metadata||{}).name || b.name, raw:raw }).then(function(){
        savedIds[id] = 1;
        var d = fromApi(id, raw);
        d.name = (bookById(id) || {}).name || d.name;
        loaded[id] = d;
        cur = { id:id, name: d.name, items: d.items, shown: PAGE };
        renderBook();
      });
    }).catch(function(){
      if (card && card.querySelector('.prog')) card.querySelector('.prog').remove();
      if (btn){ btn.textContent = 'تعذّر التحميل — حاول تاني'; btn.disabled = false; }
    });
  }

  function search(){
    var q = $('q').value.trim();
    if (norm(q).length < 2){ renderBooks(); return; }
    var toks = norm(q).split(' ').filter(function(w){ return w.length > 1; });
    var nq = norm(q), out = [], n = 0;
    var ids = Object.keys(loaded);
    if (!ids.length){
      store.all().then(function(recs){
        (recs||[]).forEach(function(rec){ var d = fromApi(rec.id, rec.raw); d.name = (bookById(rec.id)||{}).name || d.name; loaded[rec.id] = d; savedIds[rec.id] = 1; });
        search();
      });
      return;
    }
    ids.forEach(function(id){
      var bk = loaded[id]; if (!bk) return;
      for (var i=0;i<bk.items.length && n<80;i++){
        var it = bk.items[i], nt = norm(it.t);
        if (nt.indexOf(nq) > -1 || (toks.length && toks.every(function(w){ return nt.indexOf(w) > -1; }))){
          out.push(hadithCard(it, toks, bk.name)); n++;
        }
      }
    });
    $('list').innerHTML = out.length
      ? '<div class="hd-head"><b>النتائج</b><span style="font-size:12px;color:var(--d1-muted)">' + ar(out.length) + '</span></div>' + out.join('') +
        (out.length >= 80 ? '<div class="card">في نتائج أكتر — خصّص البحث.</div>' : '')
      : '<div class="card">مفيش نتائج في الكتب المحمّلة. جرّب تحمّل كتاب تاني أو كلمة أقصر.</div>';
  }

  var W = 1080, H = 1350;
  function wrap(ctx, text, maxW){
    var words = String(text).split(/\s+/), lines = [], line = '';
    words.forEach(function(w){
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line){ lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }
  function drawCard(text, title, n){
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff8ec'); g.addColorStop(1, '#ffeed3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.strokeStyle = 'rgba(245,158,11,.35)'; ctx.lineWidth = 2; ctx.strokeRect(66, 66, W - 132, H - 132);
    ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.fillStyle = '#b45309'; ctx.font = '700 40px Cairo, sans-serif';
    ctx.fillText(title || 'حديث', W / 2, 168);
    if (n){ ctx.font = '700 34px Cairo, sans-serif'; ctx.fillStyle = '#c2620a'; ctx.fillText('حديث ' + ar(n), W / 2, 222); }
    var maxW = W - 300, top = n ? 290 : 240, bottom = H - 240, sz = 58, lines = [], lh = 0;
    while (sz > 30){
      ctx.font = '400 ' + sz + 'px "Scheherazade New", serif';
      lh = Math.round(sz * 1.9); lines = wrap(ctx, text, maxW);
      if (lines.length * lh <= bottom - top) break;
      sz -= 2;
    }
    var total = lines.length * lh, y = top + Math.max(0, (bottom - top - total) / 2) + lh * .78;
    ctx.fillStyle = '#3a2108'; ctx.font = '400 ' + sz + 'px "Scheherazade New", serif';
    lines.forEach(function(l, k){ ctx.fillText(l, W / 2, y + k * lh); });
    ctx.font = '700 36px Cairo, sans-serif'; ctx.fillStyle = '#c2620a';
    ctx.fillText('حصن المسلم', W / 2, H - 110);
    return c;
  }
  var shareFile = null, shareUrl = null;
  function openShare(text, title, n){
    var go = function(){
      var c = drawCard(text, title, n);
      c.toBlob(function(blob){
        if (shareUrl) URL.revokeObjectURL(shareUrl);
        shareUrl = URL.createObjectURL(blob);
        shareFile = new File([blob], 'hadith.png', { type:'image/png' });
        $('mimg').src = shareUrl;
        $('modal').classList.add('on');
      }, 'image/png');
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  }

  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-open],[data-dl],[data-del],[data-back],[data-copy],[data-share],#more,#qgo,#mclose,#msave,#mshare');
    if (!b) return;
    if (b.hasAttribute('data-open')){ openBook(b.getAttribute('data-open')); return; }
    if (b.hasAttribute('data-dl')){ download(b.getAttribute('data-dl')); return; }
    if (b.hasAttribute('data-del')){
      var id = b.getAttribute('data-del');
      store.del(id).then(function(){ delete savedIds[id]; delete loaded[id]; renderBooks(); });
      return;
    }
    if (b.hasAttribute('data-back')){ $('q').value = ''; renderBooks(); return; }
    if (b.hasAttribute('data-copy')){
      var txt = b.getAttribute('data-copy');
      var done = function(){ var o = b.textContent; b.textContent = 'اتنسخ ✓'; setTimeout(function(){ b.textContent = o; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done();
      return;
    }
    if (b.hasAttribute('data-share')){
      openShare(b.getAttribute('data-share'), b.getAttribute('data-title') || (cur && cur.name) || 'حديث', b.getAttribute('data-n'));
      return;
    }
    if (b.id === 'more'){ cur.shown += PAGE; renderBook(); return; }
    if (b.id === 'qgo'){ search(); return; }
    if (b.id === 'mclose'){ $('modal').classList.remove('on'); return; }
    if (b.id === 'msave'){
      var a = document.createElement('a'); a.href = shareUrl; a.download = 'hadith.png';
      document.body.appendChild(a); a.click(); a.remove(); return;
    }
    if (b.id === 'mshare'){
      if (navigator.canShare && shareFile && navigator.canShare({ files:[shareFile] })) navigator.share({ files:[shareFile] }).catch(function(){});
      else { var a2 = document.createElement('a'); a2.href = shareUrl; a2.download = 'hadith.png'; document.body.appendChild(a2); a2.click(); a2.remove(); }
      return;
    }
  });
  $('q').addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); search(); } });
  var tmr = null;
  $('q').addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(search, 400); });

  BOOKS.forEach(function(b){ if (b.builtin){ var d = fromBuiltin(b.id); if (d) loaded[b.id] = d; } });
  store.all().then(function(recs){
    (recs||[]).forEach(function(rec){ savedIds[rec.id] = 1; });
    renderBooks();
  }).catch(function(){ renderBooks(); });
})();
