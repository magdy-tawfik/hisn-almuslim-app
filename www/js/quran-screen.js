/* ٢.٨: فهرس السور — كارت القارئ، تشغيل الكل، مؤقت، تنزيل السورة، وحالة التشغيل. */
(function(){
  var DL_CACHE = 'audio-minshawi-v1';
  var timerEnd = 0, timerIv = null, refreshIv = null;
  var dlBusy = {}, dlDone = {};

  function $(id){ return document.getElementById(id); }
  function ar(s){ return String(s).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function mmss(t){ if (!isFinite(t) || t < 0) t = 0; var m = Math.floor(t/60), s = Math.floor(t%60); return m + ':' + (s<10?'0'+s:s); }
  function st(){ return (window.__qState && window.__qState()) || { playing:false, surah:null, index:-1, audio:null, cur:null, name:'', total:0 }; }
  function ayahUrl(g){ return 'https://cdn.islamic.network/quran/audio/128/ar.minshawi/' + g + '.mp3'; }

  window.qPhotoFallback = function(){
    var p = $('q-photo'); if (!p || p.dataset.fb) return;
    p.dataset.fb = '1';
    p.innerHTML = '<span class="q-letter">م</span>';
  };

  /* ---------- تشغيل الكل ---------- */
  window.qPlayAll = function(){
    var s = st();
    var n = s.cur || s.surah;
    if (!n){
      var last = null;
      try { last = JSON.parse(localStorage.getItem('adhkar_quran_last') || 'null'); } catch (e){}
      n = (last && last.surah) ? last.surah : 1;
    }
    if (window.showView) window.showView('reader');
    if (window.openSurah) window.openSurah(n);
    setTimeout(function(){ if (window.playAyah) window.playAyah(0); }, 250);
  };

  /* ---------- تشغيل مع مؤقت ---------- */
  window.qTimerSheet = function(){
    var old = $('q-timer-sheet'); if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'q-timer-sheet'; d.className = 'q-sheet';
    d.style.cssText = 'position:fixed;inset:0;z-index:130;background:rgba(60,35,8,.45);display:flex;align-items:flex-end';
    d.innerHTML = '<div class="q-sheet-in"><div class="q-sheet-h">تشغيل مع مؤقت</div>' +
      '<div class="q-sheet-opts">' +
        [15,30,45,60,90].map(function(m){ return '<button type="button" data-m="' + m + '">' + ar(m) + ' دقيقة</button>'; }).join('') +
      '</div><button class="q-sheet-off" type="button">إيقاف المؤقت</button></div>';
    document.body.appendChild(d);
    d.onclick = function(e){ if (e.target === d) d.remove(); };
    d.querySelectorAll('[data-m]').forEach(function(b){
      b.onclick = function(){ startTimer(+b.dataset.m); d.remove(); };
    });
    d.querySelector('.q-sheet-off').onclick = function(){ stopTimer(); d.remove(); };
  };

  function startTimer(min){
    stopTimer();
    timerEnd = Date.now() + min * 60000;
    window.qPlayAll();
    timerIv = setInterval(function(){
      var left = timerEnd - Date.now();
      var b = $('q-play-timer');
      if (left <= 0){ stopTimer(); if (window.stopQuranAudio) window.stopQuranAudio(); try { toast('خلص المؤقت — وقف التشغيل'); } catch (e){} return; }
      if (b) b.textContent = 'المؤقت ' + mmss(left/1000);
    }, 1000);
    var b = $('q-play-timer'); if (b) b.textContent = 'المؤقت ' + mmss(min*60);
    try { toast('هيتوقف التشغيل بعد ' + ar(min) + ' دقيقة'); } catch (e){}
  }
  function stopTimer(){
    if (timerIv){ clearInterval(timerIv); timerIv = null; }
    timerEnd = 0;
    var b = $('q-play-timer'); if (b) b.textContent = 'تشغيل مع مؤقت';
  }

  /* ---------- تنزيل صوت السورة ---------- */
  function cachedCount(n){
    return new Promise(function(res){
      if (!window.caches){ res(0); return; }
      caches.open(DL_CACHE).then(function(c){
        var total = window.__ayahCount ? window.__ayahCount(n) : 0, hits = 0, i = 1;
        (function next(){
          if (i > total) return res(hits);
          c.match(ayahUrl(window.__ayahGlobal(n, i-1))).then(function(h){ if (h) hits++; i++; next(); }, function(){ i++; next(); });
        })();
      }).catch(function(){ res(0); });
    });
  }
  function markRow(n, cls, on){
    var row = document.querySelector('.qs-row[data-n="' + n + '"]');
    if (!row) return;
    var el = row.querySelector('.' + cls);
    if (el) el.classList.toggle('on', !!on);
  }
  window.qsDownload = function(n){
    if (dlBusy[n]) return;
    var row = document.querySelector('.qs-row[data-n="' + n + '"]');
    if (!row) return;
    dlBusy[n] = true;
    row.classList.add('dl');
    var total = window.__ayahCount ? window.__ayahCount(n) : 0, done = 0, failed = 0, next = 1;
    caches.open(DL_CACHE).then(function(c){
      function worker(){
        if (next > total) return Promise.resolve();
        var i = next++, url = ayahUrl(window.__ayahGlobal(n, i - 1));
        return c.match(url).then(function(hit){
          if (hit) return;
          return fetch(url, {mode:'no-cors'}).then(function(r){ return c.put(url, r); });
        }).then(function(){ done++; }, function(){ failed++; }).then(function(){
          var r = document.querySelector('.qs-row[data-n="' + n + '"]');
          if (r) r.style.setProperty('--dl', Math.round((done + failed) / total * 100) + '%');
          return worker();
        });
      }
      return Promise.all([worker(), worker(), worker()]);
    }).then(function(){
      dlBusy[n] = false;
      var r = document.querySelector('.qs-row[data-n="' + n + '"]');
      if (r){ r.classList.remove('dl'); r.style.removeProperty('--dl'); }
      markRow(n, 'qs-dl', failed < total);
      try { toast(failed ? ('تعذّر تنزيل ' + ar(failed) + ' آية') : ('اتنزلت سورة ' + (window.quranSurahName ? window.quranSurahName(n) : n))); } catch (e){}
    }).catch(function(){
      dlBusy[n] = false;
      var r = document.querySelector('.qs-row[data-n="' + n + '"]');
      if (r){ r.classList.remove('dl'); r.style.removeProperty('--dl'); }
    });
  };

  /* ---------- حالة التشغيل ---------- */
  window.qsRefresh = function(){
    var s = st();
    document.querySelectorAll('.qs-row').forEach(function(row){
      var n = +row.dataset.n;
      var on = s.playing && s.surah === n;
      row.classList.toggle('on', on);
      if (!on) return;
      var t = row.querySelector('.qs-time');
      if (t && s.audio && isFinite(s.audio.currentTime)) t.textContent = mmss(s.audio.currentTime);
    });
    var res = document.getElementById('quran-resume');
    if (res){ var bb = res.querySelector('b'); if (!bb || !bb.textContent.replace(/\s/g,'').length) res.style.display = 'none'; else res.style.display = ''; }
    var b = $('q-play-all');
    if (b) b.textContent = s.playing ? 'إيقاف مؤقت' : 'تشغيل الكل';
  };

  function boot(){
    if (refreshIv) clearInterval(refreshIv);
    refreshIv = setInterval(function(){
      if (document.getElementById('view-quran').classList.contains('active')) window.qsRefresh();
    }, 1000);
    var b = $('q-play-all');
    if (b) b.onclick = function(){ var s = st(); if (s.playing && window.toggleSurahAudio) window.toggleSurahAudio(); else window.qPlayAll(); setTimeout(window.qsRefresh, 300); };
    // حالة التنزيل للسور الظاهرة
    setTimeout(function(){
      document.querySelectorAll('.qs-row').forEach(function(row){
        var n = +row.dataset.n;
        cachedCount(n).then(function(hits){
          if (hits > 0 && window.__ayahCount && hits >= window.__ayahCount(n)) markRow(n, 'qs-dl', true);
        });
      });
    }, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
