/* بطاقة المشاركة: تحويل ذكر إلى صورة بتصميم التطبيق، للمشاركة أو الحفظ. تُرسم محليًا بـ canvas ولا تحتاج إنترنت. */
(function(){
  var W = 1080, H = 1350;
  function wrap(ctx, text, maxW){
    var words = text.split(/\s+/), lines = [], cur = '';
    words.forEach(function(w){ var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur){ lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  var FAM = '"Scheherazade New", serif', FAMH = 'Cairo, sans-serif';
  var DIA = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function bare(t){ return String(t).replace(DIA,'').replace(/\u0671/g,'\u0627').replace(/\s+/g,' ').trim(); }
  /* بطاقة الذكر بنفس هوية الاتجاه ١: كريمي/برتقالي، Scheherazade للنص، Cairo للعناوين، مسافات طبيعية */
  function draw(text, note, tail, title){
    window.__dhikrDrawSrc = text;
    var c = document.createElement('canvas'); c.width = W; c.height = H; var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff8ec'); g.addColorStop(1, '#ffeed3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.strokeStyle = 'rgba(245,158,11,.35)'; ctx.lineWidth = 2; ctx.strokeRect(66, 66, W - 132, H - 132);
    ctx.textAlign = 'center'; ctx.direction = 'rtl';
    if (title){ ctx.fillStyle = '#b45309'; ctx.font = '700 42px ' + FAMH; ctx.fillText(bare(title), W / 2, 170); }
    var maxW = W - 300, top = 236, bottom = H - 240, tailH = tail ? 96 : 0;
    function layAt(size){
      ctx.font = '400 ' + size + 'px ' + FAM;
      var l = [], h = Math.round(size * 1.85);
      String(text).split('\n').forEach(function(para){ if (para.trim()) l = l.concat(wrap(ctx, para.trim(), maxW)); });
      return { lines: l, lh: h, size: size };
    }
    var sz = 76, lines = [], lh = 0, lay;
    while (sz > 30){
      lay = layAt(sz); lines = lay.lines; lh = lay.lh;
      if (lines.length * lh <= bottom - top - tailH) break;
      sz -= 2;
    }
    /* ما نسيبهاش بكلمة واحدة معلقة في آخر سطر لو تصغير بسيط بيحلها */
    if (lines.length > 1 && lines[lines.length - 1].indexOf(' ') < 0){
      for (var tsz = sz - 2; tsz >= sz - 14 && tsz > 30; tsz -= 2){
        var t = layAt(tsz);
        if (t.lines.length * t.lh > bottom - top - tailH) continue;
        if (t.lines.length > 1 && t.lines[t.lines.length - 1].indexOf(' ') >= 0){ sz = tsz; lines = t.lines; lh = t.lh; break; }
      }
    }
    var total = lines.length * lh + tailH, y = top + Math.max(0, (bottom - top - total) / 2) + lh * .78;
    ctx.fillStyle = '#3a2108'; ctx.font = '400 ' + sz + 'px ' + FAM;
    lines.forEach(function(l, k){ ctx.fillText(l, W / 2, y + k * lh); });
    if (tail){ ctx.font = '700 38px ' + FAMH; ctx.fillStyle = '#c2620a'; ctx.fillText(tail, W / 2, Math.min(y + lines.length * lh + 40, H - 230)); }
    if (note){ ctx.font = '400 32px ' + FAMH; ctx.fillStyle = '#a9762f'; ctx.fillText(bare(note), W / 2, H - 175); }
    ctx.font = '700 36px ' + FAMH; ctx.fillStyle = '#c2620a'; ctx.fillText('حصن المسلم', W / 2, H - 110);
    return c;
  }
  var D = '[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]*';
  var BASM = new RegExp('(?:' + 'بسم الله الرحمن الرحيم'.split('').map(function(ch){ return ch === ' ' ? '\\s+' : (ch === 'ا' ? '[اٱ]' : ch) + D; }).join('') + ')', 'g');
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function clean(t){
    var tail = '', m = t.match(/\(([^()]*)\)\s*$/);
    if (m){ tail = m[1].trim(); t = t.slice(0, m.index); }
    var quranic = /[{﴿]/.test(t), body;
    if (quranic){
      body = t.split(BASM).map(function(seg){
        var ays = seg.replace(/[{}﴿﴾]/g, ' ').split('*').map(function(x){ return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
        return ays.map(function(a, i){ return a + ' ﴿' + ar(i + 1) + '﴾'; }).join(' ');
      }).filter(Boolean).join('\n');
    } else {
      var nb = t.replace(BASM, ' ').trim(); if (nb) t = nb;
      body = t.replace(/[{}﴿﴾]/g, ' ').replace(/\s*\*\s*/g, ' ').replace(/\s+/g, ' ').trim();
    }
    return { body: body, tail: tail ? '(' + tail + ')' : '' };
  }
  var modal;
  function ensure(){ if (modal) return; modal = document.createElement('div'); modal.id = 'share-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.78);display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:16px';
    modal.innerHTML = '<img id="share-img" style="max-width:92%;max-height:68vh;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.6)"><div style="display:flex;gap:10px"><button class="iconbtn" id="share-go" style="padding:0 18px">مشاركة</button><button class="iconbtn" id="share-save" style="padding:0 18px">حفظ الصورة</button><button class="iconbtn" id="share-x" style="padding:0 18px">إغلاق</button></div>';
    document.body.appendChild(modal); modal.querySelector('#share-x').onclick = function(){ modal.style.display = 'none'; }; }
  window.shareCard = function(text, note, title){
    ensure(); var go = function(){
      var cl = clean(text), c = draw(cl.body, note, cl.tail, title); c.toBlob(function(blob){
        var url = URL.createObjectURL(blob), file = new File([blob], 'hisn-almuslim.png', { type: 'image/png' });
        modal.querySelector('#share-img').src = url; modal.style.display = 'flex';
        modal.querySelector('#share-save').onclick = function(){ var a = document.createElement('a'); a.href = url; a.download = 'hisn-almuslim.png'; document.body.appendChild(a); a.click(); a.remove(); };
        modal.querySelector('#share-go').onclick = function(){
          if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function(){});
          else modal.querySelector('#share-save').onclick();
        };
      }, 'image/png'); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  };
  window.shareDhikr = function(i){ var it = sectionInfo(curSection).items()[i]; shareCard(String(it.t).replace(/<[^>]*>/g, ''), '', sectionInfo(curSection).title); };
  function addBtns(){ var list = document.getElementById('sec-list'); if (!list || curSection === 'friday') return;
    list.querySelectorAll('.dhikr').forEach(function(d, i){ var row = d.querySelector('.rowbtns'); if (row && !row.querySelector('.share-btn')){ var b = document.createElement('button'); b.className = 'share-btn'; b.textContent = '🖼 بطاقة مشاركة'; b.onclick = function(){ shareDhikr(i); }; row.appendChild(b); } }); }
  var orig = window.renderSection;
  if (orig) window.renderSection = renderSection = function(){ orig.apply(this, arguments); addBtns(); };
})();
