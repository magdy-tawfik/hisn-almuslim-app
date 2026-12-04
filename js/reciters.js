/* حصن المسلم — مكتبة القراء (quran.tv): اختيار القارئ + تشغيل السورة كاملة */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function $(id) { return document.getElementById(id); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var list = null, idx = 0, audio = null, pSurah = 1, curSrc = '', startPos = 0, posSavedAt = 0, booted = false;

  function fileUrl(r, s) {
    var n = ('00' + s).slice(-3);
    return 'https://quran.tv/mp3/' + r.d + '/' + (r.k === 'files' ? 'files/' : '') + n + '.mp3';
  }
  function surahName(n) {
    var m = window.__mushaf;
    return (m && m.name) ? m.name(n) : ('سورة ' + ar(n));
  }
  function reciterName() { return (list && list[idx]) ? list[idx].n : ''; }

  function paint() {
    if (!list) return;
    $('p-surah').textContent = surahName(pSurah);
    $('p-rec').textContent = reciterName();
    $('player').hidden = false;
  }
  function setStatus(txt) {
    var el = $('p-status');
    el.textContent = txt || '';
    el.hidden = !txt;
  }
  function paintTime() {
    var t = audio ? audio.currentTime : 0, d = audio ? (audio.duration || 0) : 0;
    var fmt = function (x) { x = Math.max(0, Math.floor(x)); var m = Math.floor(x / 60), s = x % 60; return ar(m) + ':' + (s < 10 ? '٠' + ar(s) : ar(s)); };
    $('p-time').textContent = fmt(t) + (d ? ' / ' + fmt(d) : '');
    $('p-fill').style.width = (d ? Math.min(100, (t / d) * 100) : 0) + '%';
  }
  function setPlayingIcon(on) {
    $('p-play').textContent = on ? '❚❚' : '▶';
    $('p-play').setAttribute('aria-label', on ? 'إيقاف مؤقت' : 'تشغيل');
  }

  function build(s) {
    var r = list[idx];
    if (!r) return null;
    var url = fileUrl(r, s);
    if (curSrc === url && audio) return audio;
    if (audio) { audio.pause(); audio.src = ''; }
    audio = new Audio();
    audio.preload = 'metadata';
    audio.src = url;
    curSrc = url;
    audio.addEventListener('loadstart', function () { setStatus('بيحمّل…'); });
    audio.addEventListener('waiting', function () { setStatus('بيحمّل…'); });
    audio.addEventListener('stalled', function () { setStatus('النت بطيء… بيحمّل'); });
    audio.addEventListener('playing', function () { clearTimeout(stallTimer); setStatus(''); setPlayingIcon(true); });
    audio.addEventListener('pause', function () { setPlayingIcon(false); });
    audio.addEventListener('ended', function () { setPlayingIcon(false); save('audio_pos', '0'); paintTime(); });
    audio.addEventListener('error', function () {
      setPlayingIcon(false);
      setStatus('مش قادر يشغّل «' + surahName(pSurah) + '» للقارئ ده. جرّب تاني أو غيّر القارئ.');
      $('p-retry').hidden = false;
    });
    audio.addEventListener('timeupdate', function () {
      paintTime();
      var now = Date.now();
      if (now - posSavedAt > 3000) {
        posSavedAt = now;
        save('audio_pos', String(Math.floor(audio.currentTime)));
        save('audio_surah', String(pSurah));
      }
    });
    return audio;
  }

  var stallTimer = null;
  function armStall() {
    clearTimeout(stallTimer);
    stallTimer = setTimeout(function () {
      if (!audio || audio.paused) {
        setStatus('التحميل واقف — اتأكد من النت وجرّب «إعادة».');
        $('p-retry').hidden = false;
      }
    }, 15000);
  }
  function play() {
    if (!list) return;
    var a = build(pSurah);
    if (!a) return;
    $('p-retry').hidden = true;
    setStatus('بيحمّل…');
    armStall();
    var p = a.play();
    if (p && p.catch) p.catch(function () {
      setPlayingIcon(false);
      setStatus('التشغيل محتاج دوسة تانية، أو النت واقف.');
      $('p-retry').hidden = false;
    });
    if (startPos > 0) {
      var seek = function () { try { a.currentTime = startPos; } catch (e) {} a.removeEventListener('loadedmetadata', seek); };
      a.addEventListener('loadedmetadata', seek);
      startPos = 0;
    }
  }
  function pause() { if (audio) audio.pause(); }

  function renderList(filter) {
    var q = (filter || '').trim();
    var html = '';
    for (var i = 0; i < list.length; i++) {
      if (q && list[i].n.indexOf(q) < 0) continue;
      html += '<button class="rec-row' + (i === idx ? ' on' : '') + '" data-i="' + i + '">' +
        '<span class="rn">' + list[i].n + '</span><span class="rk">' + (i === idx ? '✓' : '') + '</span></button>';
    }
    $('rec-list').innerHTML = html || '<div class="rec-empty">مفيش قارئ بالاسم ده</div>';
  }

  function openSheet() {
    renderList('');
    $('rec-search').value = '';
    $('rec-sheet').classList.add('open');
  }

  function boot() {
    fetch('data/reciters.json').then(function (r) { return r.json(); }).then(function (d) {
      list = d;
      var saved = parseInt(load('reciter_idx', '0'), 10);
      idx = (saved >= 0 && saved < list.length) ? saved : 0;
      var ss = parseInt(load('audio_surah', '0'), 10);
      if (!(ss >= 1 && ss <= 114) && window.__mushaf) pSurah = window.__mushaf.surah() || 1;
      if (ss >= 1 && ss <= 114) { pSurah = ss; startPos = parseInt(load('audio_pos', '0'), 10) || 0; }
      paint();
      if (startPos > 0) setStatus('كمّل من ' + surahName(pSurah) + ' عند ' + Math.floor(startPos / 60) + ':' + ('0' + (startPos % 60)).slice(-2));
      booted = true;
    }).catch(function () {
      $('player').hidden = true;
    });

    $('rec-btn').onclick = openSheet;
    $('p-rec').onclick = openSheet;
    $('rec-close').onclick = function () { $('rec-sheet').classList.remove('open'); };
    $('rec-sheet').onclick = function (e) { if (e.target === $('rec-sheet')) $('rec-sheet').classList.remove('open'); };
    $('rec-search').oninput = function () { renderList(this.value); };
    $('rec-list').onclick = function (e) {
      var b = e.target.closest('.rec-row');
      if (!b) return;
      idx = parseInt(b.dataset.i, 10);
      save('reciter_idx', String(idx));
      $('rec-sheet').classList.remove('open');
      paint();
      var wasPlaying = audio && !audio.paused;
      curSrc = '';
      if (wasPlaying) { startPos = 0; play(); } else { setStatus(''); }
    };
    $('p-play').onclick = function () { if (audio && !audio.paused) pause(); else play(); };
    $('p-retry').onclick = function () { curSrc = ''; play(); };
  }

  /* المصحف بيبلّغنا بالسورة اللي على الصفحة */
  window.__onPage = function (surah) {
    if (!surah || !booted) return;
    var playing = audio && !audio.paused;
    if (playing) return;                 /* منقاطعوش التشغيل */
    if (surah !== pSurah) { pSurah = surah; startPos = 0; curSrc = ''; setStatus(''); save('audio_pos', '0'); }
    paint();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
