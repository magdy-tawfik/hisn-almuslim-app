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
    $('p-rec').textContent = rName;
    $('p-av').textContent = ini;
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
    var url = fileUrl(r, s);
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
  function play() {
    if (!list) return;
    var a = build(pSurah); if (!a) return;
    $('p-retry').hidden = true;
    setStatus('بيحمّل…');
    armStall();
    var p = a.play();
    if (p && p.catch) p.catch(function () { setPlayingIcon(false); setStatus('التشغيل محتاج دوسة تانية، أو النت واقف.'); $('p-retry').hidden = false; });
    if (startPos > 0) {
      var seek = function () { try { a.currentTime = startPos; } catch (e) {} a.removeEventListener('loadedmetadata', seek); };
      a.addEventListener('loadedmetadata', seek);
      startPos = 0;
    }
  }
  function pause() { if (audio) audio.pause(); }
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
      $('rec-sheet').classList.remove('open');
      paint();
      var wasPlaying = audio && !audio.paused;
      curSrc = '';
      if (wasPlaying) { startPos = 0; play(); } else setStatus('');
    };
    $('p-play').onclick = toggle;
    $('ps-play').onclick = toggle;
    $('p-retry').onclick = function () { curSrc = ''; play(); };
    $('p-expand').onclick = function () { paintTime(); paintChips(); $('psheet').classList.add('open'); };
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
