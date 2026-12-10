/* الجولة التعريفية: مكوّن driver.js مفتوح المصدر (رخصة MIT) — شرح قصير لأول تشغيل، ويعاد من الإعدادات. */
(function(){
  var KEY = 'ms:tour';
  function seen(){ try { return localStorage.getItem(KEY) === '1'; } catch(e){ return true; } }
  function mark(){ try { localStorage.setItem(KEY, '1'); } catch(e){} }
  function shown(el){
    if (!el || !document.body.contains(el)) return false;
    var r = el.getBoundingClientRect();
    return r.width > 8 && r.height > 8;
  }
  function ar(n){ return String(n).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function card(){
    return document.querySelector('#ms-home .mp-cd') || document.querySelector('.mp-cd') ||
           document.querySelector('#ms-home .msl-card');
  }
  function homeActive(){
    var v = document.getElementById('view-home');
    return !!(v && v.classList.contains('active'));
  }
  function drive(){
    var D = window.driver && window.driver.js && window.driver.js.driver;
    if (!D) return false;
    var c = card();
    var counter = c ? c.querySelector('.mp-bg') : null;
    var nav = document.querySelector('nav.nav5');
    var steps = [{
      popover: {
        title: 'أهلًا بك في حصن المسلم',
        description: 'جولة قصيرة على أهم حاجة في التطبيق. تقدر تقفلها في أي وقت، وتعيدها من الإعدادات.'
      }
    }];
    if (shown(c)) steps.push({
      element: c,
      popover: {
        title: 'أذكار اليوم',
        description: 'دي أذكار الصباح (أو المساء حسب الوقت). اضغط على الذكر يفتح بخط كبير للقراءة.'
      }
    });
    if (shown(counter)) steps.push({
      element: counter,
      popover: {
        title: 'العدّاد',
        description: 'الرقم اللي فوق عدد المرات المطلوبة، وتحته اللي خلصته والنسبة. بيتحفظ لوحده.'
      }
    });
    if (shown(nav)) steps.push({
      element: nav,
      popover: {
        title: 'التنقل',
        description: 'من الشريط اللي تحت: الرئيسية لأذكار اليوم، الأذكار لكل الأقسام، والإعدادات لتخصيص التطبيق.'
      }
    });
    steps.push({
      popover: {
        title: 'خلصنا',
        description: 'تقدر تعيد الجولة في أي وقت: الإعدادات ← جولة تعريفية.'
      }
    });
    var d = D({
      showProgress: false,
      nextBtnText: 'التالي',
      prevBtnText: 'السابق',
      doneBtnText: 'تم',
      allowClose: true,
      overlayColor: 'rgba(6,26,18,.72)',
      stagePadding: 6,
      stageRadius: 18,
      popoverClass: 'ms-tour-pop',
      steps: steps,
      onPopoverRender: function(popover, opts){
        var host = popover && (popover.wrapper || popover.popover);
        if (!host) return;
        var idx = (opts && opts.state && typeof opts.state.activeIndex === 'number') ? opts.state.activeIndex : 0;
        var tag = host.querySelector('.ms-tour-step');
        if (!tag){ tag = document.createElement('div'); tag.className = 'ms-tour-step'; host.appendChild(tag); }
        tag.textContent = ar(idx + 1) + ' من ' + ar(steps.length);
      },
      onDestroyed: mark
    });
    d.drive();
    return true;
  }
  function start(force){
    if (!force && seen()) return false;
    if (!homeActive() && window.showView){
      try { showView('home'); } catch(e){}
      var n = 0;
      (function wait(){
        if (shown(card()) || n > 12){ drive(); return; }
        n++; setTimeout(wait, 120);
      })();
      return true;
    }
    return drive();
  }
  window.msTourStart = start;

  /* الجولة بتيجي بعد شاشة الترحيب (onboarded:v1) وبعد ما كروت الرئيسية تظهر */
  function autoStart(){
    if (seen()) return;
    var n = 0;
    (function tick(){
      var onboarded = false;
      try { onboarded = !!localStorage.getItem('onboarded:v1'); } catch(e){ onboarded = true; }
      var onb = document.getElementById('onb');
      var c = card();
      if (onboarded && !onb && shown(c)){ start(false); return; }
      if (++n > 750) return;
      setTimeout(tick, 400);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(autoStart, 1400); });
  else setTimeout(autoStart, 1400);
})();
