/* تنزيل سورة بصوت القارئ المحدد في OFFLINE_AUDIO وتخزينها عند المستخدم (Cache API منفصل).
 * التنزيل بطلب المستخدم فقط. الصوت ليس جزءًا من www ولا من الـprecache. */
(function () {
  var C = window.OFFLINE_AUDIO;
  if (!C || !C.enabled || !('caches' in window)) return;
  var KEY = 'adhkar_qreciter';
  var origUrl = window.minshawiUrl;
  var origNote = AUDIO_NOTE;
  function $(i) { return document.getElementById(i); }
  function pad(n) { return String(n).padStart(3, '0'); }
  function usingOffline() { try { return localStorage.getItem(KEY) === C.id; } catch (e) { return false; } }
  function ayahUrl(s, a) { return C.base + pad(s) + pad(a) + '.mp3'; }
  function fromGlobal(g) {
    var s = QURAN_OFFSETS.length;
    while (s > 1 && QURAN_OFFSETS[s - 1] >= g) s--;
    return [s, g - QURAN_OFFSETS[s - 1]];
  }
  window.minshawiUrl = function (g) {
    if (!usingOffline()) return origUrl(g);
    var p = fromGlobal(g); return ayahUrl(p[0], p[1]);
  };
  function note() {
    AUDIO_NOTE = usingOffline()
      ? 'الصوت: ' + C.reciter
      : origNote;
    if (typeof updateAudioUI === 'function' && !qPlaying) updateAudioUI(AUDIO_NOTE);
  }
  function cacheOpen() { return caches.open(C.cacheName); }
  function countCached(surah) {
    var n = DATA.quran[surah - 1][3].length;
    return cacheOpen().then(function (c) {
      var jobs = []; for (var a = 1; a <= n; a++) jobs.push(c.match(ayahUrl(surah, a)));
      return Promise.all(jobs).then(function (r) { return r.filter(Boolean).length; });
    });
  }
  function fetchOne(url, tries) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 45000);
    // الخادم لا يرسل CORS، فالرد opaque ويُخدم عبر الـService Worker
    return fetch(url, { mode: 'no-cors', signal: ctl.signal }).then(function (r) { clearTimeout(t); return r; })
      .catch(function (e) { clearTimeout(t); if (tries > 1) return fetchOne(url, tries - 1); throw e; });
  }
  var busy = false;
  window.offlineAudioDownload = function () {
    if (busy || curSurah == null) return;
    var s = curSurah, n = DATA.quran[s - 1][3].length, done = 0, failed = 0, next = 1;
    busy = true; render('جاري التنزيل ٠ من ' + arNum(n) + '…');
    cacheOpen().then(function (cache) {
      function worker() {
        if (next > n) return Promise.resolve();
        var a = next++, url = ayahUrl(s, a);
        return cache.match(url).then(function (hit) {
          if (hit) return;
          return fetchOne(url, 3).then(function (r) { return cache.put(url, r); });
        }).then(function () { done++; }, function () { failed++; })
          .then(function () { render('جاري التنزيل ' + arNum(done) + ' من ' + arNum(n) + '…'); return worker(); });
      }
      return Promise.all([worker(), worker(), worker()]);
    }).then(function () { busy = false; render(failed ? 'تعذّر تنزيل ' + arNum(failed) + ' آية. جرّب تاني.' : null); });
  };
  window.offlineAudioClear = function () {
    caches.delete(C.cacheName).then(function () { render(null); });
  };
  window.offlineAudioPick = function (on) {
    try { localStorage.setItem(KEY, on ? C.id : ''); } catch (e) {}
    if (typeof stopQuranAudio === 'function') stopQuranAudio();
    note(); render(null);
  };
  function render(msg) {
    var box = $('oa-box'); if (!box || curSurah == null) return;
    var s = curSurah, n = DATA.quran[s - 1][3].length;
    countCached(s).then(function (have) {
      var on = usingOffline();
      var state = msg || (have === n ? 'السورة منزّلة (' + arNum(n) + ' آية) وتشتغل من غير إنترنت' : have ? 'منزّل ' + arNum(have) + ' من ' + arNum(n) + ' آية' : 'غير منزّلة');
      box.innerHTML =
        '<div class="muted"><b>القارئ:</b> ' +
        '<label class="oa-r"><input type="radio" name="oa-r" ' + (on ? '' : 'checked') + ' onchange="offlineAudioPick(false)"> المنشاوي (بث)</label>' +
        '<label class="oa-r"><input type="radio" name="oa-r" ' + (on ? 'checked' : '') + ' onchange="offlineAudioPick(true)"> ' + C.reciter + ' (تنزيل للأوفلاين)</label></div>' +
        (on ? '<div class="muted" id="oa-state" style="margin-top:6px">' + state + '</div>' +
          '<div class="rowbtns"><button onclick="offlineAudioDownload()" ' + (busy ? 'disabled' : '') + '>نزّل السورة</button>' +
          '<button onclick="offlineAudioClear()">امسح كل الصوت المنزّل</button></div>' : '');
    });
  }
  var origOpen = window.openSurah;
  window.openSurah = function (n) { var r = origOpen.apply(this, arguments); render(null); return r; };
  note();
})();
