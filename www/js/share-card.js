/* بطاقة المشاركة: تحويل ذكر إلى صورة بتصميم التطبيق، للمشاركة أو الحفظ. تُرسم محليًا بـ canvas ولا تحتاج إنترنت. */
(function(){
  var W = 1080, H = 1350;
  function wrap(ctx, text, maxW){
    var words = text.split(/\s+/), lines = [], cur = '';
    words.forEach(function(w){ var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur){ lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function draw(text, note, tail){
    var c = document.createElement('canvas'); c.width = W; c.height = H; var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#06231a'); g.addColorStop(.55, '#0b4632'); g.addColorStop(1, '#0f5c40');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 2;
    for (var i = -H; i < W + H; i += 60){ ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H, 0); ctx.stroke(); }
    ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 5; ctx.strokeRect(50, 50, W - 100, H - 100);
    ctx.lineWidth = 2; ctx.strokeRect(68, 68, W - 136, H - 136);
    var fam = getComputedStyle(document.body).fontFamily;
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.fillStyle = '#d9b45a'; ctx.font = '700 44px ' + fam;
    ctx.fillText('﷽', W / 2, 170);
    var maxW = W - 260, top = 250, bottom = H - 230, size = 64, lines, lh, tailH = tail ? 90 : 0;
    do { ctx.font = '500 ' + size + 'px ' + fam; lh = size * 1.9; lines = []; text.split('\n').forEach(function(para){ if (para.trim()) lines = lines.concat(wrap(ctx, para.trim(), maxW)); }); size -= 2; } while (lines.length * lh > bottom - top - tailH && size > 26);
    var total = lines.length * lh + tailH, y = top + (bottom - top - total) / 2 + lh * .7;
    ctx.fillStyle = '#f4efe0'; lines.forEach(function(l, k){ ctx.fillText(l, W / 2, y + k * lh); });
    if (tail){ ctx.font = '400 38px ' + fam; ctx.fillStyle = 'rgba(233,217,166,.75)'; ctx.fillText(tail, W / 2, y + lines.length * lh + 30); }
    if (note){ ctx.font = '400 32px ' + fam; ctx.fillStyle = '#e9d9a6'; ctx.fillText(note, W / 2, H - 170); }
    ctx.font = '700 40px ' + fam; ctx.fillStyle = '#d9b45a'; ctx.fillText('حصن المسلم', W / 2, H - 110);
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
  window.shareCard = function(text, note){
    ensure(); var go = function(){
      var cl = clean(text), c = draw(cl.body, note, cl.tail); c.toBlob(function(blob){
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
  window.shareDhikr = function(i){ var it = sectionInfo(curSection).items()[i]; shareCard(String(it.t).replace(/<[^>]*>/g, ''), ''); };
  function addBtns(){ var list = document.getElementById('sec-list'); if (!list || curSection === 'friday') return;
    list.querySelectorAll('.dhikr').forEach(function(d, i){ var row = d.querySelector('.rowbtns'); if (row && !row.querySelector('.share-btn')){ var b = document.createElement('button'); b.className = 'share-btn'; b.textContent = '🖼 بطاقة مشاركة'; b.onclick = function(){ shareDhikr(i); }; row.appendChild(b); } }); }
  var orig = window.renderSection;
  if (orig) window.renderSection = renderSection = function(){ orig.apply(this, arguments); addBtns(); };
})();
