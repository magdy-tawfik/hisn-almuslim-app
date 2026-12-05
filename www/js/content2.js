/* الفقه المبسط ومناسك العمرة ومعاني الكلمات: بطاقات بيضاء بأيقونات برتقالية. */
(function(){
  var els = {};
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  /* النص المعروض = المتن من غير سند (حقل mt). النص الكامل في t ومش بيتغير. */
  window.c2Toggle = function(b){
    var body = b.nextElementSibling, open = !body.hidden;
    body.hidden = open;
    b.setAttribute('aria-expanded', open ? 'false' : 'true');
    b.textContent = open ? 'اقرأ الحديث' : 'إخفاء الحديث';
  };
  function ar(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function mk(id){ var e = document.createElement('section'); e.className = 'view'; e.id = 'view-' + id; document.getElementById('view-home').parentNode.appendChild(e); els[id] = e; }
  function stepsView(id, title, sub, data){
    els[id].innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>' + title + '</h2><div class="muted">' + sub + '</div></div>' +
      data.filter(function(s){ return s.display !== false; }).map(function(s, i){
        var ev = s.e.filter(function(e){ return !e.chap; }).map(function(e){
          return '<blockquote class="c2-hadith">' + esc(e.mt || e.t) + (window.SHOW_TAKHRIJ ? '<div class="c2-tk">' + esc(e.k) + ' — ' + esc(e.g) + '</div>' : '') + '</blockquote>' + (e.gn ? '<div class="muted c2-gn">' + esc(e.gn) + '</div>' : ''); }).join('');
        var btn = ev ? '<button class="c2-btn" type="button" aria-expanded="false" onclick="c2Toggle(this)">اقرأ الحديث</button><div class="c2-body" hidden>' + ev + '</div>' : '';
        return '<div class="dhikr c2-step"><div class="c2-head"><span class="c2-n">' + ar(i + 1) + '</span><b>' + esc(s.h) + '</b></div><p class="c2-sum">' + esc(s.s) + '</p>' + btn + (s.n ? '<div class="muted c2-note">' + esc(s.n) + '</div>' : '') + (s.fn ? '<div class="muted c2-fn">' + esc(s.fn) + '</div>' : '') + '</div>'; }).join('');
    showView(id);
  }
  window.fiqhOpen = function(){ stepsView('fiqh', 'فقه مبسط', 'العبادة خطوة بخطوة بأدلتها من السنة', window.FIQH_DATA); };
  window.umrahOpen = function(){ stepsView('umrah', 'مناسك العمرة', 'من الميقات إلى التحلل، بالدليل لكل خطوة', window.UMRAH_DATA); };
  window.wordsOpen = function(){
    els.words.innerHTML = '<button class="iconbtn" onclick="showView(\'home\')">‹ رجوع</button>' +
      '<div class="card"><h2>معاني الكلمات</h2><div class="muted">' + ar(window.WORDS_DATA.length) + ' كلمة من القرآن بمعناها في التفسير الميسر</div></div>' +
      window.WORDS_DATA.map(function(w){ return '<div class="dhikr c2-step"><div class="c2-word">' + esc(w.w) + '</div><p class="c2-ayah">' + esc(w.a) + '</p><div class="c2-mean">' + esc(w.m) + '</div><div class="muted" style="margin-top:6px">' + esc(w.r) + '</div></div>'; }).join('');
    showView('words');
  };
  function init(){ ['fiqh', 'umrah', 'words'].forEach(mk); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
