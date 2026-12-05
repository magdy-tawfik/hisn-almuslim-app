/* تلوين التجويد في قارئ السورة: بيانات محسوبة مسبقًا لكل آية، تُحمَّل سورة سورة.
   المصدر: Quran-Tajweed-Engine (MIT) — التفاصيل في ATTRIBUTION.md. */
(function(){
  var CATS = [['maddNatural','#B98C2F'],['tafkhim','#3B85C2'],['hamzatWaslSilent','#B4B4B4'],['maddNaturalMiniature','#B98C2F'],
    ['generalGhunnah','#45BC73'],['iqlaab','#75B233'],['lamShamsiyah','#B4B4B4'],['qalqalah','#78CCF9'],['maddSeparated','#EB51AA'],
    ['ikhfaaLight','#45BC73'],['maddConnected','#D9453E'],['idghamGhunnah','#45BC73'],['ikhfaaHeavy','#1FAA94'],
    ['idghamBilaGhunnah','#B4B4B4'],['maddNecessary','#AE2517']];
  var CACHE = 'tajweed-v1', mem = {}, cur = null, plainHtml = null;
  var on = localStorage.getItem('tajweed:v1') === '1';
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  function paint(t, spans){
    if (!spans || !spans.length) return esc(t);
    var out = '', pos = 0;
    for (var i = 0; i < spans.length; i++){
      var st = spans[i][0], en = spans[i][1], c = CATS[spans[i][2]];
      if (!c || st < pos || en > t.length) continue;
      out += esc(t.slice(pos, st)) + '<span class="tj" style="color:' + c[1] + '">' + esc(t.slice(st, en)) + '</span>';
      pos = en;
    }
    return out + esc(t.slice(pos));
  }
  function load(s){
    if (mem[s]) return Promise.resolve(mem[s]);
    var url = 'data/tajweed/' + ('00' + s).slice(-3) + '.json';
    function get(){ return fetch(url).then(function(r){ return r.json(); }); }
    var p = (window.caches
      ? caches.open(CACHE).then(function(c){ return c.match(url).then(function(h){ return h ? h.json() : get().then(function(d){ c.put(url, new Response(JSON.stringify(d))); return d; }); }); })
      : get())
      .then(function(d){ mem[s] = d; return d; }).catch(function(){ return null; });
    return p;
  }
  function render(){
    var el = document.getElementById('reader-text'); if (!el) return;
    if (!on || !cur){ if (!on && plainHtml !== null) el.innerHTML = plainHtml; return; }
    var s = cur, nodes = el.querySelectorAll('.ay'); if (!nodes.length) return;
    var texts = [], ans = [];
    for (var i = 0; i < nodes.length; i++){
      var an = nodes[i].querySelector('.an'), t = nodes[i].textContent;
      if (an){ ans[i] = an.outerHTML; t = t.slice(0, t.length - an.textContent.length); }
      texts[i] = t.replace(/\s+$/, '');
    }
    load(s).then(function(sp){
      if (!sp || cur !== s || !on) return;
      var el2 = document.getElementById('reader-text'); if (!el2) return;
      var list = el2.querySelectorAll('.ay');
      for (var j = 0; j < list.length; j++){
        list[j].innerHTML = paint(texts[j], sp[j]) + (ans[j] ? ' ' + ans[j] : '');
      }
    });
  }
  function syncBtn(){
    var b = document.getElementById('tj-btn'); if (!b) return;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  window.tjToggle = function(){ on = !on; localStorage.setItem('tajweed:v1', on ? '1' : '0'); syncBtn(); render(); };
  var os = window.openSurah;
  if (typeof os === 'function') window.openSurah = function(n){
    var r = os.apply(this, arguments);
    cur = n || cur;
    var el = document.getElementById('reader-text');
    plainHtml = el ? el.innerHTML : null;
    syncBtn(); render();
    return r;
  };
  document.addEventListener('DOMContentLoaded', syncBtn);
})();
