/* المفضلة ككروت تتسحب: اسحب الكارت لليسار يشيله (مع تراجع)، ودوس عليه يفتحه. */
(function(){
  var KEY = 'adhkar_favs_v1';
  function readFavs(){
    try { return JSON.parse(localStorage.getItem(KEY) || '{"d":[],"s":[]}') || {d:[],s:[]}; }
    catch (e){ return {d:[],s:[]}; }
  }
  function esc(s){ return String(s||'').replace(/[&<>]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }
  function star(){ return '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.2 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"></path></svg>'; }
  function card(o){
    return '<div class="fv-card" data-type="' + o.type + '" data-key="' + esc(o.key) + '">' +
      '<div class="fv-in">' +
        '<div class="fv-top"><span class="fv-badge">' + esc(o.badge) + '</span><button class="fv-star" type="button" aria-label="إزالة من المفضلة">' + star() + '</button></div>' +
        '<div class="fv-title">' + esc(o.title) + '</div>' +
        (o.sub ? '<div class="fv-sub">' + esc(o.sub) + '</div>' : '') +
        '<div class="fv-hint">اسحب لليسار للإزالة</div>' +
      '</div></div>';
  }
  function undoBar(msg, onUndo){
    var old = document.getElementById('fv-undo'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'fv-undo'; d.className = 'fv-undo';
    d.innerHTML = '<span>' + esc(msg) + '</span><button type="button">تراجع</button>';
    d.querySelector('button').onclick = function(){ d.remove(); onUndo(); };
    document.body.appendChild(d);
    setTimeout(function(){ if (d.parentNode) d.remove(); }, 5000);
  }
  window.renderFavorites = function(){
    var el = document.getElementById('fav-list'); if (!el) return;
    var favs = readFavs(), html = '';
    if (favs.s && favs.s.length){
      html += '<h3 class="fv-h">السور المفضلة</h3><div class="fv-deck">' + favs.s.map(function(n){
        var m = (window.quranSurahMeta && quranSurahMeta(n)) || { name: String(n), first: '', count: 0 };
        return card({ type: 's', key: n, badge: 'سورة', title: 'سورة ' + m.name, sub: m.first ? m.first.slice(0, 90) : 'اضغط لفتح السورة' });
      }).join('') + '</div>';
    }
    if (favs.d && favs.d.length){
      html += '<h3 class="fv-h">الأذكار المفضلة</h3><div class="fv-deck">' + favs.d.map(function(k){
        var parts = String(k).split(':'), sec = parts[0], idx = +parts[1];
        var info = null, it = null;
        try { info = sectionInfo(sec); it = info.items()[idx]; } catch (e){}
        return card({ type: 'd', key: k, badge: 'ذكر', title: info ? info.title : 'ذكر', sub: it ? it.t.slice(0, 120) : '' });
      }).join('') + '</div>';
    }
    el.innerHTML = html || '<p class="muted">لا توجد مفضلات بعد — اضغط على النجمة ☆ بجانب أي ذكر أو سورة لإضافته هنا.</p>';
    bind(el);
  };
  function remove(type, key, node){
    var favs = readFavs();
    var arr = type === 's' ? favs.s : favs.d;
    if (arr.indexOf(type === 's' ? +key : key) < 0) return;
    node.classList.add('out');
    setTimeout(function(){ node.remove(); }, 220);
    toggleFav(type, type === 's' ? +key : key);
    undoBar('اتشالت من المفضلة', function(){ toggleFav(type, type === 's' ? +key : key); });
  }
  function bind(root){
    root.querySelectorAll('.fv-card').forEach(function(c){
      var startX = 0, dx = 0, active = false, moved = false;
      var inner = c.querySelector('.fv-in');
      c.addEventListener('pointerdown', function(e){
        if (e.target.closest('.fv-star')) return;
        active = true; moved = false; startX = e.clientX; dx = 0;
        inner.style.transition = 'none';
      });
      c.addEventListener('pointermove', function(e){
        if (!active) return;
        dx = e.clientX - startX;
        if (Math.abs(dx) > 6) moved = true;
        inner.style.transform = 'translateX(' + Math.min(0, dx) + 'px)';
        inner.style.opacity = String(Math.max(.35, 1 + Math.min(0, dx) / 320));
      });
      var end = function(){
        if (!active) return; active = false;
        inner.style.transition = 'transform .22s ease, opacity .22s ease';
        if (dx < -90){ inner.style.transform = 'translateX(-110%)'; inner.style.opacity = '0'; remove(c.dataset.type, c.dataset.key, c); }
        else { inner.style.transform = ''; inner.style.opacity = ''; }
      };
      c.addEventListener('pointerup', end);
      c.addEventListener('pointercancel', end);
      c.addEventListener('click', function(e){
        if (moved || e.target.closest('.fv-star')) return;
        var t = c.dataset.type, k = c.dataset.key;
        if (t === 's') openSurah(+k); else openSection(String(k).split(':')[0]);
      });
      c.querySelector('.fv-star').addEventListener('click', function(e){
        e.stopPropagation(); remove(c.dataset.type, c.dataset.key, c);
      });
    });
  }
})();
