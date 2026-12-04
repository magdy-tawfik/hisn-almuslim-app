/* حصن المسلم — مكتبة القراء (quran.tv): اختيار القارئ + مشغل السورة الكاملة
   mini bar + شيت مشغل كامل (سرعة، تكرار سورة، تكرار مقطع، مؤقت نوم، مشاركة) */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function $(id) { return document.getElementById(id); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function fmt(x) { x = Math.max(0, Math.floor(x || 0)); var m = Math.floor(x / 60), s = x % 60; return ar(m) + ':' + (s < 10 ? '٠' + ar(s) : ar(s)); }
  function initial(n) { n = (n || '').trim(); return n.charAt(0) || 'ق'; }

  var list = null, idx = 0, audio = null, pSurah = 1, curSrc = '', startPos = 0, posSavedAt = 0, booted = false;
  var speed = 1, loopSurah = false, abA = null, abB = null, sleepAt = 0, sleepTimer = null, stallTimer = null;
  /* ===== توقيتات الآيات (quran.com v4 / segments) ===== */
  var T = {qid:0, surah:0, verses:null, url:''}, repeatAyah = false, hlKey = '', hlBusy = false;
  function idbOpen(){ return new Promise(function(res,rej){ var r; try{ r = indexedDB.open('hisn_timings',1); }catch(e){ return rej(e); }
    r.onupgradeneeded=function(){ try{ r.result.createObjectStore('t'); }catch(e){} };
    r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ rej(r.error); }; }); }
  function idbGet(k){ return idbOpen().then(function(db){ return new Promise(function(res,rej){
    var q=db.transaction('t','readonly').objectStore('t').get(k); q.onsuccess=function(){ res(q.result||null); }; q.onerror=function(){ rej(q.error); }; }); }); }
  function idbSet(k,v){ return idbOpen().then(function(db){ return new Promise(function(res,rej){
    var tr=db.transaction('t','readwrite'); tr.objectStore('t').put(v,k);
    tr.oncomplete=function(){ res(1); }; tr.onerror=function(){ rej(tr.error); }; }); }); }
  function loadTimings(qid, surah){
    if(T.verses && T.surah===surah && T.qid===qid) return Promise.resolve(T);
    var key='t'+qid+'_'+surah;
    return idbGet(key).catch(function(){ return null; }).then(function(c){
      if(c && c.verses && c.verses.length){ T=c; return T; }
      return fetch('https://api.quran.com/api/v4/chapter_recitations/'+qid+'/'+surah+'?segments=true')
        .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
        .then(function(d){
          var af=(d && d.audio_file) || d || {}, ts=af.timestamps || [];
          if(!ts.length) throw new Error('no-timings');
          var v=ts.map(function(x){
            var w0 = (x.segments && x.segments[0] && x.segments[0][1] != null) ? x.segments[0][1] : x.timestamp_from;
            return {key:x.verse_key, from: Math.min(x.timestamp_from, w0)/1000, to: x.timestamp_to/1000};
          });
          T={qid:qid, surah:surah, verses:v, url:af.audio_url||''};
          idbSet(key, T).catch(function(){});
          return T;
        });
    });
  }

  function fileUrl(r, s) {
    var n = ('00' + s).slice(-3);
    return 'https://quran.tv/mp3/' + r.d + '/' + (r.k === 'files' ? 'files/' : '') + n + '.mp3';
  }
  function surahName(n) { var m = window.__mushaf; return (m && m.name) ? m.name(n) : ('سورة ' + ar(n)); }
  function reciterName() { return (list && list[idx]) ? list[idx].n : ''; }

  function paint() {
    if (!list) return;
    var sName = surahName(pSurah), rName = reciterName(), ini = initial(rName);
    $('p-surah').textContent = sName;
    var rt=$('p-rec-in')||$('p-rec'); if(rt) rt.textContent = rName;
    var av=$('p-av');
    if(av){
      var slug=(list&&list[idx]&&list[idx].p)||'';
      av.innerHTML=''; av.textContent=ini;
      if(slug){
        var ph=new Image(); ph.alt='';
        ph.onload=function(){ av.innerHTML=''; av.appendChild(ph); };
        ph.onerror=function(){ av.textContent=ini; };
        ph.src='img/reciters/'+slug+'.jpg';
      }
    }
    $('ps-surah').textContent = sName;
    $('ps-rec-name').textContent = rName;
    $('ps-av').textContent = ini;
    $('player').hidden = false;
    document.body.classList.add('has-player');
  }
  function setStatus(txt) { var el = $('p-status'); if (!el) return; el.textContent = txt || ''; el.hidden = !txt; }
  function paintTime() {
    var t = audio ? audio.currentTime : 0, d = audio ? (audio.duration || 0) : 0;
    var pct = d ? Math.min(100, (t / d) * 100) : 0;
    $('p-cur').textContent = fmt(t); $('p-dur').textContent = d ? fmt(d) : '٠:٠٠';
    $('ps-cur').textContent = fmt(t); $('ps-dur').textContent = d ? fmt(d) : '٠:٠٠';
    $('p-fill').style.width = pct + '%';
    $('ps-fill').style.width = pct + '%';
    var knob = $('p-knob'); if (knob) knob.style.left = pct + '%';
  }
  function setPlayingIcon(on) {
    var t = on ? '❚❚' : '▶';
    $('p-play').textContent = t; $('ps-play').textContent = t;
    $('p-play').setAttribute('aria-label', on ? 'إيقاف مؤقت' : 'تشغيل');
  }

  function build(s) {
    var r = list[idx]; if (!r) return null;
    var url = (r.q && T.url && T.surah===s) ? T.url : fileUrl(r, s);
    if (curSrc === url && audio) return audio;
    if (audio) { audio.pause(); audio.src = ''; }
    audio = new Audio();
    audio.preload = 'metadata';
    audio.src = url; curSrc = url;
    audio.playbackRate = speed;
    audio.addEventListener('loadstart', function () { setStatus('بيحمّل…'); });
    audio.addEventListener('waiting', function () { setStatus('بيحمّل…'); });
    audio.addEventListener('stalled', function () { setStatus('النت بطيء… بيحمّل'); });
    audio.addEventListener('playing', function () { clearTimeout(stallTimer); setStatus(''); setPlayingIcon(true); });
    audio.addEventListener('pause', function () { setPlayingIcon(false); });
    audio.addEventListener('ended', function () {
      if (loopSurah) { try { audio.currentTime = 0; audio.play(); } catch (e) {} return; }
      setPlayingIcon(false); save('audio_pos', '0'); paintTime();
    });
    audio.addEventListener('error', function () {
      setPlayingIcon(false);
      setStatus('مش قادر يشغّل «' + surahName(pSurah) + '» للقارئ ده. جرّب تاني أو غيّر القارئ.');
      $('p-retry').hidden = false;
    });
    audio.addEventListener('timeupdate', function () {
      paintTime();
      if(T.verses && T.surah===pSurah){
        var t=audio.currentTime, vs=T.verses, k=-1, i;
        for(i=0;i<vs.length;i++){ if(t>=vs[i].from && t<vs[i].to){ k=i; break; } }
        if(k<0 && vs.length && t>=vs[vs.length-1].to) k=vs.length-1;
        if(k>=0){
          var parts=vs[k].key.split(':'), sN=parseInt(parts[0],10), aN=parseInt(parts[1],10);
          if(vs[k].key!==hlKey){ hlKey=vs[k].key; if(window.__markAyah) window.__markAyah(sN,aN); }
          curK=k; paintAyahBar();
          if(repeatAyah && t>=vs[k].to-0.12){ try{ audio.currentTime=vs[k].from+0.02; }catch(e){} }
        }
      }
      if (abA !== null && abB !== null && audio.currentTime >= abB) { try { audio.currentTime = abA; } catch (e) {} }
      var now = Date.now();
      if (now - posSavedAt > 3000) {
        posSavedAt = now;
        save('audio_pos', String(Math.floor(audio.currentTime)));
        save('audio_surah', String(pSurah));
      }
    });
    return audio;
  }

  function armStall() {
    clearTimeout(stallTimer);
    stallTimer = setTimeout(function () {
      if (!audio || audio.paused) { setStatus('التحميل واقف — اتأكد من النت وجرّب «إعادة».'); $('p-retry').hidden = false; }
    }, 15000);
  }
  function startPlay(a){
    if(!a) return;
    $('p-retry').hidden = true;
    armStall();
    var p = a.play();
    if (p && p.catch) p.catch(function () { setPlayingIcon(false); setStatus('التشغيل محتاج دوسة تانية، أو النت واقف.'); $('p-retry').hidden = false; });
    if (startPos > 0) {
      var seek = function () { try { a.currentTime = startPos; } catch (e) {} a.removeEventListener('loadedmetadata', seek); };
      a.addEventListener('loadedmetadata', seek);
      startPos = 0;
    }
  }
  function play() {
    if (!list) return;
    var r = list[idx]; if (!r) return;
    if (r.q && !(T.verses && T.surah === pSurah && T.qid === r.q)) {
      if (hlBusy) return; hlBusy = true;
      setStatus('بيحمّل توقيتات الآيات…');
      loadTimings(r.q, pSurah).then(function(){ hlBusy = false; paintAyahBar(); startPlay(build(pSurah)); })
        .catch(function(){ hlBusy = false; T = {qid:r.q, surah:pSurah, verses:null, url:''};
          setStatus('التوقيت مش متاح دلوقتي — التظليل متوقف، الصوت شغال');
          startPlay(build(pSurah)); });
      return;
    }
    setStatus('بيحمّل…');
    startPlay(build(pSurah));
  }
  function pause() { if (audio) audio.pause(); }
  var curK = -1;
  function paintAyahBar(){
    var row=$('ay-row'); if(!row) return;
    var ok = !!(T.verses && T.surah===pSurah && list && list[idx] && list[idx].q===T.qid);
    row.hidden = !ok; if(!ok) return;
    var n=T.verses.length, k=curK<0?0:curK;
    $('ay-lbl').textContent = 'الآية ' + ar(k+1) + ' من ' + ar(n);
    $('ay-prev').disabled = k<=0; $('ay-next').disabled = k>=n-1;
  }
  function seekAyah(d){
    if(!audio || !T.verses) return;
    var k=Math.max(0,Math.min(T.verses.length-1,(curK<0?0:curK)+d));
    try{ audio.currentTime=T.verses[k].from+0.02; }catch(e){}
    curK=k; paintAyahBar();
    if(audio.paused){ var p=audio.play(); if(p&&p.catch) p.catch(function(){}); }
  }
  function clearHl(){ curK=-1; hlKey=''; if(window.__clearAyah) window.__clearAyah(); paintAyahBar(); }
  function toggle() { if (audio && !audio.paused) pause(); else play(); }
  function goSurah(delta) {
    var s = pSurah + delta;
    if (s < 1) s = 114; if (s > 114) s = 1;
    pSurah = s; startPos = 0; curSrc = ''; abA = abB = null; paintChips(); paint(); play();
  }
  function seekTo(frac) { if (!audio || !audio.duration) return; try { audio.currentTime = Math.max(0, Math.min(audio.duration, frac * audio.duration)); paintTime(); } catch (e) {} }
  function barSeek(el, ev) {
    var r = el.getBoundingClientRect();
    var x = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
    seekTo(Math.max(0, Math.min(1, x / r.width)));
  }

  function renderList(filter) {
    var q = (filter || '').trim(), html = '';
    for (var i = 0; i < list.length; i++) {
      if (q && list[i].n.indexOf(q) < 0) continue;
      html += '<button class="rec-row' + (i === idx ? ' on' : '') + '" data-i="' + i + '">' +
        '<span class="rn">' + list[i].n + '</span><span class="rk">' + (i === idx ? '✓' : '') + '</span></button>';
    }
    $('rec-list').innerHTML = html || '<div class="rec-empty">مفيش قارئ بالاسم ده</div>';
  }
  function openSheet() { renderList(''); $('rec-search').value = ''; $('rec-sheet').classList.add('open'); }
  function paintChips() {
    var sp = $('ps-speed'); if (sp) { sp.textContent = 'السرعة ' + ar(speed).replace('٠', '0') + '×'; sp.classList.toggle('on', speed !== 1); }
    var lp = $('ps-loop'); if (lp) lp.classList.toggle('on', loopSurah);
    var ayc=$('ps-ayah'); if(ayc){ ayc.classList.toggle('on', repeatAyah); ayc.textContent = T.verses ? 'تكرار الآية' : 'تكرار الآية (مش متاح)'; }
    var ab = $('ps-ab'); if (ab) ab.classList.toggle('on', abA !== null);
    var sl = $('ps-sleep'); if (sl) sl.classList.toggle('on', !!sleepTimer);
  }

  function boot() {
    fetch('data/reciters.json').then(function (r) { return r.json(); }).then(function (d) {
      list = d;
      var saved = parseInt(load('reciter_idx', '0'), 10);
      idx = (saved >= 0 && saved < list.length) ? saved : 0;
      var ss = parseInt(load('audio_surah', '0'), 10);
      if (ss >= 1 && ss <= 114) { pSurah = ss; startPos = parseInt(load('audio_pos', '0'), 10) || 0; }
      else if (window.__mushaf) pSurah = window.__mushaf.surah() || 1;
      paint(); paintChips(); paintTime();
      if (startPos > 0) setStatus('كمّل من ' + surahName(pSurah) + ' عند ' + fmt(startPos));
      booted = true;
    }).catch(function () { $('player').hidden = true; });

    $('rec-btn').onclick = openSheet;
    $('p-rec').onclick = openSheet;
    $('ps-rec').onclick = openSheet;
    $('rec-close').onclick = function () { $('rec-sheet').classList.remove('open'); };
    $('rec-sheet').onclick = function (e) { if (e.target === $('rec-sheet')) $('rec-sheet').classList.remove('open'); };
    $('rec-search').oninput = function () { renderList(this.value); };
    $('rec-list').onclick = function (e) {
      var b = e.target.closest('.rec-row'); if (!b) return;
      idx = parseInt(b.dataset.i, 10); save('reciter_idx', String(idx));
      clearHl(); T={qid:0,surah:0,verses:null,url:''}; paintChips();
      $('rec-sheet').classList.remove('open');
      paint();
      var wasPlaying = audio && !audio.paused;
      curSrc = '';
      if (wasPlaying) { startPos = 0; play(); } else setStatus('');
    };
    $('p-play').onclick = toggle;
    $('ps-play').onclick = toggle;
    $('p-retry').onclick = function () { curSrc = ''; play(); };
    $('ay-prev').onclick = function(){ seekAyah(-1); };
    $('ay-next').onclick = function(){ seekAyah(1); };
    $('p-expand').onclick = function () { paintTime(); paintChips(); $('psheet').classList.add('open'); };
    var stop=document.getElementById('p-stop');
    if(stop) stop.onclick=function(){ try{ if(audio){ audio.pause(); audio.currentTime=0; } }catch(e){} clearHl();
      $('player').hidden=true; document.body.classList.remove('has-player'); save('audio_pos','0'); setStatus(''); };
    $('ps-close').onclick = function () { $('psheet').classList.remove('open'); };
    $('psheet').onclick = function (e) { if (e.target === $('psheet')) $('psheet').classList.remove('open'); };
    $('ps-prev').onclick = function () { goSurah(-1); };
    $('ps-next').onclick = function () { goSurah(1); };
    $('ps-speed').onclick = function () {
      var opts = [0.75, 1, 1.25, 1.5];
      speed = opts[(opts.indexOf(speed) + 1) % opts.length];
      if (audio) audio.playbackRate = speed;
      save('audio_speed', String(speed)); paintChips();
    };
    $('ps-loop').onclick = function () { loopSurah = !loopSurah; paintChips(); };
    var ay=document.getElementById('ps-ayah');
    if(ay) ay.onclick=function(){
      repeatAyah=!repeatAyah;
      if(repeatAyah && !T.verses) setStatus('تكرار الآية محتاج توقيتات — القارئ ده مش مغطى');
      paintChips();
    };
    $('ps-ab').onclick = function () {
      if (!audio) return;
      if (abA === null) { abA = Math.floor(audio.currentTime); abB = null; setStatus('حددت بداية المقطع — دوس تاني عند نهاية المقطع'); }
      else if (abB === null) { abB = Math.ceil(audio.currentTime); if (abB <= abA) { abA = abB = null; setStatus(''); } }
      else { abA = abB = null; setStatus(''); }
      paintChips();
    };
    $('ps-sleep').onclick = function () {
      var mins = [15, 30, 45, 0];
      var cur = sleepTimer ? (sleepAt - Date.now()) / 60000 : 0;
      var pick = 15;
      if (!sleepTimer) pick = 15; else if (cur > 30) pick = 30; else if (cur > 15) pick = 45; else pick = 0;
      clearTimeout(sleepTimer); sleepTimer = null;
      if (pick === 0) { setStatus(''); paintChips(); return; }
      sleepAt = Date.now() + pick * 60000;
      sleepTimer = setTimeout(function () { pause(); sleepTimer = null; setStatus('المؤقت خلص — التشغيل وقف'); paintChips(); }, pick * 60000);
      setStatus('هيقف بعد ' + ar(pick) + ' دقيقة');
      paintChips();
    };
    $('ps-share').onclick = function () {
      var r = list && list[idx];
      var txt = surahName(pSurah) + ' — ' + (r ? r.n : '') + '\n' + (curSrc || '');
      if (navigator.share) navigator.share({ title: surahName(pSurah), text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { setStatus('اتنسخ لينك التلاوة'); });
    };
    ['p-bar', 'ps-bar'].forEach(function (id) {
      var el = $(id); if (!el) return;
      el.addEventListener('click', function (ev) { barSeek(el, ev); });
      el.addEventListener('touchstart', function (ev) { barSeek(el, ev); }, { passive: true });
    });
    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); toggle(); }
    });
    var sp = parseFloat(load('audio_speed', '1')); if (sp) speed = sp;
  }

  window.__onPage = function (surah) {
    if (!surah || !booted) return;
    var playing = audio && !audio.paused;
    if (playing) return;
    if (surah !== pSurah) { pSurah = surah; startPos = 0; curSrc = ''; setStatus(''); save('audio_pos', '0'); }
    paint();
  };
  window.__player = { toggle: toggle, state: function () { return { surah: pSurah, speed: speed, loop: loopSurah, ab: [abA, abB], idx: idx }; } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
