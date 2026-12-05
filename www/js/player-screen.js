/* ٢.٨: شاشة مشغل مستقلة (زي التصميم) — تعتمد على محرك الصوت الموجود في index.html. */
(function(){
  var S = function(p, w){ return '<svg viewBox="0 0 24 24" width="' + (w || 22) + '" height="' + (w || 22) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  var F = function(p, w){ return '<svg viewBox="0 0 24 24" width="' + (w || 22) + '" height="' + (w || 22) + '" fill="currentColor" stroke="none">' + p + '</svg>'; };
  var IC = {
    mark: '<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
    speed: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 1.5"/><path d="M8 3.5 9.5 5M16 3.5 14.5 5"/>',
    repeat: '<path d="M4 9V8a3 3 0 0 1 3-3h10"/><path d="M14 2l3 3-3 3"/><path d="M20 15v1a3 3 0 0 1-3 3H7"/><path d="M10 22l-3-3 3-3"/>',
    loop: '<path d="M4 9V8a3 3 0 0 1 3-3h10"/><path d="M14 2l3 3-3 3"/><path d="M20 15v1a3 3 0 0 1-3 3H7"/><path d="M10 22l-3-3 3-3"/>',
    prev: '<path d="M11.5 5v14L3 12z"/><path d="M21 5v14l-8.5-7z"/>',
    next: '<path d="M12.5 5v14L21 12z"/><path d="M3 5v14l8.5-7z"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>',
    volLow: '<path d="M4 10v4h3l4 4V6L7 10z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5"/>',
    volHigh: '<path d="M4 10v4h3l4 4V6L7 10z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/>',
    track: '<circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 16.2a6 6 0 0 0 0-8.4"/><path d="M4.9 4.9a10 10 0 0 0 0 14.2M19.1 19.1a10 10 0 0 0 0-14.2"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'
  };
  var speed = 1, timerMin = 0, timerLeft = 0, timerIv = null, tickIv = null;
  var repeat = 0; // 0 = بدون، 1 = تكرار الآية، 2 = تكرار السورة

  function cleanName(n){
    return String(n || '')
      .replace(/^\s*سُورَةُ\s+|^\s*سورة\s+/, '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2\u0640]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function ar(s){ return String(s).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function mmss(t){ if (!isFinite(t) || t < 0) t = 0; var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' + s : s); }
  function paint(fillEl, pct){
    if (!fillEl) return;
    fillEl.style.width = Math.max(0, Math.min(100, pct)) + '%';
  }
  function st(){ return (window.__qState && window.__qState()) || { playing: false, surah: null, index: -1, audio: null, cur: null, total: 0 }; }
  function favsOn(n){ try { var f = JSON.parse(localStorage.getItem('adhkar_favs_v1') || '{"d":[],"s":[]}'); return (f.s || []).indexOf(n) >= 0; } catch (e){ return false; } }

  function build(){
    if (document.getElementById('pfull')) return;
    var d = document.createElement('div');
    d.id = 'pfull'; d.className = 'pfull'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML =
      '<div class="pf-top">' +
        '<button class="pf-ic" id="pf-mark" type="button" aria-label="حفظ في المفضلة">' + S(IC.mark, 20) + '</button>' +
        '<button class="pf-ic" id="pf-close" type="button" aria-label="إغلاق المشغل">' + S(IC.down, 22) + '</button>' +
      '</div>' +
      '<div class="pf-art"><span class="pf-wave"><i></i><i></i><i></i><i></i><i></i></span></div>' +
      '<div class="pf-chips">' +
        '<button class="pf-chip" id="pf-timer" type="button">تفعيل المؤقت ' + S(IC.timer, 18) + '</button>' +
        '<button class="pf-chip" id="pf-speed" type="button">التحكم بالسرعة ' + S(IC.speed, 18) + '</button>' +
      '</div>' +
      '<div class="pf-chips pf-chips2">' +
        '<button class="pf-chip wide" id="pf-repeat" type="button">تكرار مخصص ' + S(IC.repeat, 18) + '</button>' +
        '<button class="pf-ic sm" id="pf-loop" type="button" aria-label="تكرار">' + S(IC.loop, 20) + '</button>' +
      '</div>' +
      '<div class="pf-title" id="pf-title">آيات من سورة —</div>' +
      '<div class="pf-sub" id="pf-sub"></div>' +
      '<div class="pf-bar"><i id="pf-fill"></i><input class="pf-range" id="pf-prog" type="range" min="0" max="1000" value="0" aria-label="موضع التلاوة"></div>' +
      '<div class="pf-times"><span id="pf-tot">0:00</span><span id="pf-cur">0:00</span></div>' +
      '<div class="pf-transport">' +
        '<button class="pf-tb" id="pf-next" type="button" aria-label="التالي">' + F(IC.next, 30) + '</button>' +
        '<button class="pf-big" id="pf-play" type="button" aria-label="تشغيل">' + F(IC.play, 26) + '</button>' +
        '<button class="pf-tb" id="pf-prev" type="button" aria-label="السابق">' + F(IC.prev, 30) + '</button>' +
      '</div>' +
      '<div class="pf-vol">' + S(IC.volLow, 18) + '<div class="pf-bar vol"><i id="pf-vfill"></i><input class="pf-range" id="pf-vol" type="range" min="0" max="100" value="100" aria-label="الصوت"></div>' + S(IC.volHigh, 18) + '</div>' +
      '<div class="pf-bottom">' +
        '<button class="pf-ic sm" id="pf-track" type="button" aria-label="تتبّع الآيات">' + S(IC.track, 20) + '</button>' +
        '<button class="pf-pill" id="pf-track-lbl" type="button">تتبّع الآيات</button>' +
        '<button class="pf-ic sm" id="pf-night" type="button" aria-label="وضع ليلي">' + S(IC.moon, 20) + '</button>' +
      '</div>';
    document.body.appendChild(d);
    wire();
  }

  function wire(){
    document.getElementById('pf-close').onclick = close;
    document.getElementById('pf-mark').onclick = function(){
      var s = st(); if (!s.cur) return;
      if (window.toggleFav) window.toggleFav('s', s.cur);
      this.classList.toggle('on', favsOn(s.cur));
      try { toast(favsOn(s.cur) ? 'اتحفظت السورة في المفضلة' : 'اتشالت من المفضلة'); } catch (e){}
    };
    document.getElementById('pf-play').onclick = function(){ if (window.toggleSurahAudio) window.toggleSurahAudio(); setTimeout(sync, 120); };
    document.getElementById('pf-prev').onclick = function(){ if (window.playPrevAyah) window.playPrevAyah(); setTimeout(sync, 120); };
    document.getElementById('pf-next').onclick = function(){ if (window.playNextAyah) window.playNextAyah(); setTimeout(sync, 120); };
    document.getElementById('pf-speed').onclick = function(){
      var steps = [1, 1.25, 1.5, 0.75];
      speed = steps[(steps.indexOf(speed) + 1) % steps.length];
      var s = st(); if (s.audio) s.audio.playbackRate = speed;
      this.innerHTML = 'السرعة ' + speed + '× ' + S(IC.speed, 18);
      this.classList.toggle('on', speed !== 1);
    };
    document.getElementById('pf-timer').onclick = function(){
      var opts = [0, 15, 30, 60];
      timerMin = opts[(opts.indexOf(timerMin) + 1) % opts.length];
      if (timerIv){ clearInterval(timerIv); timerIv = null; }
      if (!timerMin){ timerLeft = 0; this.innerHTML = 'تفعيل المؤقت ' + S(IC.timer, 18); this.classList.remove('on'); return; }
      timerLeft = timerMin * 60;
      this.classList.add('on');
      var btn = this;
      timerIv = setInterval(function(){
        timerLeft--;
        if (timerLeft <= 0){ clearInterval(timerIv); timerIv = null; timerMin = 0; timerLeft = 0; if (window.stopQuranAudio) window.stopQuranAudio(); btn.innerHTML = 'تفعيل المؤقت ' + S(IC.timer, 18); btn.classList.remove('on'); try { toast('خلص المؤقت — وقف التشغيل'); } catch (e){} sync(); return; }
        btn.innerHTML = 'المؤقت ' + mmss(timerLeft) + ' ' + S(IC.timer, 18);
      }, 1000);
      this.innerHTML = 'المؤقت ' + mmss(timerLeft) + ' ' + S(IC.timer, 18);
    };
    document.getElementById('pf-repeat').onclick = function(){
      repeat = (repeat + 1) % 3;
      window.__repeatAyah = repeat === 1;
      window.__repeatSurah = repeat === 2;
      var lbl = repeat === 0 ? 'تكرار مخصص' : repeat === 1 ? 'تكرار الآية' : 'تكرار السورة';
      this.innerHTML = lbl + ' ' + S(IC.repeat, 18);
      this.classList.toggle('on', repeat !== 0);
      document.getElementById('pf-loop').classList.toggle('on', repeat !== 0);
    };
    document.getElementById('pf-loop').onclick = function(){
      repeat = repeat === 2 ? 0 : 2;
      window.__repeatAyah = false; window.__repeatSurah = repeat === 2;
      this.classList.toggle('on', repeat === 2);
      var r = document.getElementById('pf-repeat');
      r.innerHTML = (repeat === 2 ? 'تكرار السورة' : 'تكرار مخصص') + ' ' + S(IC.repeat, 18);
      r.classList.toggle('on', repeat === 2);
    };
    document.getElementById('pf-prog').oninput = function(){
      var s = st(), a = s.audio;
      if (a && isFinite(a.duration) && a.duration > 0) a.currentTime = (this.value / 1000) * a.duration;
    };
    document.getElementById('pf-vol').oninput = function(){
      var s = st(); if (s.audio) s.audio.volume = this.value / 100;
      paint(document.getElementById('pf-vfill'), this.value);
    };
    paint(document.getElementById('pf-vfill'), 100);
    document.getElementById('pf-track').onclick = document.getElementById('pf-track-lbl').onclick = function(){
      var s = st(); close();
      if (s.cur && window.showView) { window.showView('reader'); if (s.index >= 0 && window.highlightAyah) window.highlightAyah(s.index); }
    };
    document.getElementById('pf-night').onclick = function(){ if (window.toggleNight) window.toggleNight(); };
  }

  function sync(){
    var d = document.getElementById('pfull'); if (!d || !d.classList.contains('on')) return;
    var s = st(), a = s.audio;
    var playing = !!s.playing;
    document.getElementById('pf-play').innerHTML = playing ? F(IC.pause, 26) : F(IC.play, 26);
    d.classList.toggle('playing', playing);
    var name = cleanName(s.name);
    document.getElementById('pf-title').textContent = name ? ('آيات من سورة ' + name + ' — المنشاوي') : 'آيات من سورة —';
    document.getElementById('pf-sub').textContent = s.total ? ('الآية ' + ((s.index >= 0 ? s.index : 0) + 1) + ' من ' + s.total) : '';
    if (a && isFinite(a.duration) && a.duration > 0){
      var pct = Math.max(0, Math.min(100, (a.currentTime / a.duration) * 100));
      var pr = document.getElementById('pf-prog');
      if (document.activeElement !== pr) pr.value = Math.round(pct * 10);
      paint(document.getElementById('pf-fill'), pct);
      document.getElementById('pf-cur').textContent = mmss(a.currentTime);
      document.getElementById('pf-tot').textContent = mmss(a.duration);
      if (a.playbackRate !== speed) a.playbackRate = speed;
    }
    document.getElementById('pf-mark').classList.toggle('on', !!(s.cur && favsOn(s.cur)));
  }

  function open(){
    build();
    var d = document.getElementById('pfull');
    d.classList.add('on'); d.setAttribute('aria-hidden', 'false');
    document.body.classList.add('pf-open');
    sync();
    if (tickIv) clearInterval(tickIv);
    tickIv = setInterval(sync, 300);
  }
  function close(){
    var d = document.getElementById('pfull'); if (!d) return;
    d.classList.remove('on'); d.classList.remove('playing'); d.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('pf-open');
    if (tickIv){ clearInterval(tickIv); tickIv = null; }
  }
  window.pfullOpen = open;
  window.pfullClose = close;

  function init(){
    build();
    // زرار المشغل الكامل في شريط القارئ يفتح الشاشة الجديدة بدل الشيت القديم
    window.qpSheetToggle = function(){ open(); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
