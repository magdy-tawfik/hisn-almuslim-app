/* تظليل الكلمة أثناء التلاوة: توقيتات quran-align (بيانات CC-BY-4.0) + صوت EveryAyah.
   مفيش أي اسم قارئ في الواجهة — النسبة في ATTRIBUTION.md. */
(function(){
  'use strict';
  var ALIGN_URL = 'data/align/minshawi.json';
  var AUDIO = 'https://everyayah.com/data/Minshawy_Murattal_128kbps/';
  var KEY = 'wordsync:v1';
  var on = localStorage.getItem(KEY) === '1';
  var align = null, loading = null;
  var surah = 0, idx = -1, rep = 1, left = 1, playing = false, raf = 0;
  var audio = new Audio();
  audio.preload = 'auto';
  var MK = /^[\u06D6-\u06ED\u0610-\u061A\u064B-\u065F\u0670]+$/;
  function pad3(n){ return ('00' + n).slice(-3); }
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function css(){
    if (document.getElementById('ws-css')) return;
    var s = document.createElement('style'); s.id = 'ws-css';
    s.textContent = '.ws-w{border-radius:6px;transition:background .12s}' +
      '.ws-w.on{background:#ffe0a8;color:#7c2d12;box-shadow:0 0 0 2px #ffe0a8}' +
      '.ws-bar{position:fixed;left:8px;right:8px;bottom:70px;z-index:60;display:none;align-items:center;gap:8px;' +
      'background:#fff8ec;border:1px solid rgba(180,83,9,.22);border-radius:18px;padding:8px 10px;box-shadow:0 10px 30px rgba(120,60,10,.18)}' +
      '.ws-bar.on{display:flex}' +
      '.ws-bar button{border:0;background:#fff3dd;color:#b45309;font:inherit;font-weight:800;border-radius:12px;padding:8px 12px;min-width:44px}' +
      '.ws-bar button.p{background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff}' +
      '.ws-bar .t{flex:1;text-align:center;font-size:12px;color:#8a6a45;font-weight:700}';
    document.head.appendChild(s);
  }

  function bar(){
    var b = document.getElementById('ws-bar');
    if (b) return b;
    b = document.createElement('div'); b.id = 'ws-bar'; b.className = 'ws-bar';
    b.innerHTML = '<button id="ws-prev" aria-label="السابق">‹</button>' +
      '<button id="ws-play" class="p" aria-label="تشغيل">▶</button>' +
      '<button id="ws-next" aria-label="التالي">›</button>' +
      '<button id="ws-rep" aria-label="التكرار">×١</button>' +
      '<span class="t" id="ws-t">اضغط على آية</span>';
    document.body.appendChild(b);
    b.querySelector('#ws-play').onclick = function(){ if (idx < 0) return play(0); toggle(); };
    b.querySelector('#ws-prev').onclick = function(){ if (idx > 0) play(idx - 1); };
    b.querySelector('#ws-next').onclick = function(){ play(idx + 1); };
    b.querySelector('#ws-rep').onclick = function(){
      rep = rep === 1 ? 3 : rep === 3 ? 5 : 1;
      b.querySelector('#ws-rep').textContent = '×' + ar(rep);
      left = rep;
    };
    return b;
  }
  function toggle(){
    if (playing){ audio.pause(); playing = false; }
    else if (idx >= 0){ audio.play(); playing = true; }
    paintBtn();
  }
  function paintBtn(){
    var b = document.getElementById('ws-play'); if (b) b.textContent = playing ? '❚❚' : '▶';
  }
  function loadAlign(){
    if (align) return Promise.resolve(align);
    if (loading) return loading;
    loading = fetch(ALIGN_URL).then(function(r){ return r.json(); }).then(function(d){ align = d; return d; });
    return loading;
  }
  function wrapWords(){
    var el = document.getElementById('reader-text'); if (!el) return;
    var nodes = el.querySelectorAll('.ay');
    for (var i = 0; i < nodes.length; i++){
      if (nodes[i].dataset.wsDone) continue;
      var an = nodes[i].querySelector('.an');
      var anHtml = an ? an.outerHTML : '';
      var txt = nodes[i].textContent;
      if (an) txt = txt.slice(0, txt.length - an.textContent.length);
      var toks = txt.trim().split(/\s+/);
      var html = '';
      for (var j = 0; j < toks.length; j++){
        if (MK.test(toks[j])) html += ' ' + toks[j];
        else html += ' <span class="ws-w">' + toks[j] + '</span>';
      }
      nodes[i].innerHTML = html + (anHtml ? ' ' + anHtml : '');
      nodes[i].dataset.wsDone = '1';
    }
  }
  function words(i){
    var el = document.querySelector('#reader-text .ay[data-i="' + i + '"]');
    return el ? el.querySelectorAll('.ws-w') : [];
  }
  function ayEl(i){ return document.querySelector('#reader-text .ay[data-i="' + i + '"]'); }
  function clearMarks(){
    var all = document.querySelectorAll('#reader-text .ws-w.on');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('on');
  }

  /* البسملة: أول آية في السورة نصّها فيه البسملة، والتوقيتات بتبدأ بعدها */
  function basmOffset(){
    if (idx !== 0 || surah === 1 || surah === 9) return 0;
    var ws = words(0);
    if (ws.length < 4) return 0;
    var j = '';
    for (var k = 0; k < 4; k++) j += ws[k].textContent.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\u0671/g, '\u0627');
    return j === 'بسماللهالرحمنالرحيم' ? 4 : 0;
  }
  function seg(i){
    if (!align || !align.s || !align.s[surah - 1]) return null;
    return align.s[surah - 1][i] || null;
  }
  function tick(){
    if (!playing) return;
    var s = seg(idx), ws = words(idx);
    if (!s || !s.length || s.length !== ws.length - basmOffset()){
      for (var a = 0; a < ws.length; a++) ws[a].classList.add('on');
    } else {
      var off = basmOffset(), t = audio.currentTime * 100;
      var hit = -1;
      for (var k = 0; k < s.length; k++){ if (t >= s[k][0] && t < s[k][1]){ hit = k; break; } }
      for (var m = 0; m < ws.length; m++){
        var hitOn = (hit >= 0 && m - off === hit);
        if (hitOn !== ws[m].classList.contains('on')) ws[m].classList.toggle('on', hitOn);
      }
    }
    raf = requestAnimationFrame(tick);
  }
  function play(i){
    if (!surah) return;
    var total = (align && align.s[surah - 1]) ? align.s[surah - 1].length : 0;
    if (i < 0 || (total && i >= total)) return;
    idx = i; left = rep;
    var el = ayEl(i);
    if (el) el.scrollIntoView({ block:'center', behavior:'smooth' });
    clearMarks();
    var t = document.getElementById('ws-t');
    if (t) t.textContent = 'آية ' + ar(i + 1) + (rep > 1 ? ' — تكرار ×' + ar(rep) : '');
    audio.src = AUDIO + pad3(surah) + pad3(i + 1) + '.mp3';
    var pr = audio.play();
    if (pr && pr.catch) pr.catch(function(){});
    playing = true; paintBtn();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  audio.addEventListener('ended', function(){
    if (left > 1){ left--; audio.currentTime = 0; audio.play(); return; }
    left = rep;
    var total = (align && align.s[surah - 1]) ? align.s[surah - 1].length : 0;
    if (idx + 1 < total) play(idx + 1);
    else { playing = false; paintBtn(); clearMarks(); }
  });
  audio.addEventListener('pause', function(){ playing = false; paintBtn(); });
  audio.addEventListener('play', function(){ playing = true; paintBtn(); });
  function stop(){
    try { audio.pause(); } catch(e){}
    playing = false; idx = -1; clearMarks(); paintBtn();
  }

  function syncBtn(){
    var b = document.getElementById('ws-btn'); if (!b) return;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function enable(){
    css();
    /* التظليل بيشتغل على القارئ الرقمي — نحوّل ليه لو إحنا على الورقي */
    if (document.body.classList.contains('mp-on')){
      var d = document.querySelector('#mp-toggle button[data-m="digital"]');
      if (d) d.click();
    }
    bar().classList.add('on');
    var tj = document.getElementById('tj-btn');
    if (tj && tj.classList.contains('on') && typeof window.tjToggle === 'function') window.tjToggle();
    loadAlign().then(function(){ setTimeout(wrapWords, 80); });
  }
  window.wsToggle = function(){
    on = !on;
    localStorage.setItem(KEY, on ? '1' : '0');
    syncBtn();
    if (on) enable();
    else { var b = document.getElementById('ws-bar'); if (b) b.classList.remove('on'); stop(); }
  };
  document.addEventListener('click', function(e){
    if (!on) return;
    if (document.body.classList.contains('mp-on')) return; /* الورقي له تصرف تاني */
    var ay = e.target.closest && e.target.closest('#reader-text .ay');
    if (!ay) return;
    if (e.target.closest('.an')) return;
    var i = +ay.getAttribute('data-i');
    e.stopPropagation(); e.preventDefault();
    if (i === idx && playing){ audio.pause(); return; }
    play(i);
  }, true);
  var os = window.openSurah;
  if (typeof os === 'function') window.openSurah = function(n){
    var r = os.apply(this, arguments);
    surah = n || surah; stop();
    if (on) loadAlign().then(function(){ setTimeout(wrapWords, 60); });
    return r;
  };
  /* لو رجع للورقي، اقفل الشريط */
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('#mp-toggle button');
    if (!b) return;
    if (b.dataset.m === 'paper' && on){ var bar2 = document.getElementById('ws-bar'); if (bar2) bar2.classList.remove('on'); stop(); }
    else if (b.dataset.m === 'digital' && on){ setTimeout(function(){ bar().classList.add('on'); loadAlign().then(function(){ wrapWords(); }); }, 120); }
  }, true);
  document.addEventListener('DOMContentLoaded', function(){ syncBtn(); if (on) enable(); });
})();
