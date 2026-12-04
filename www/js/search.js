/* بحث شامل: آيات + أذكار + أبواب حصن المسلم. يعتمد على Fuse.js (Apache-2.0) من vendor/fuse */
(function(){
  var fuse = null, docs = [], loading = null;
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(t){
    return String(t||'').replace(DIAC,'')
      .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
      .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim();
  }
  window.searchNorm = norm;
  function build(){
    if (loading) return loading;
    loading = import('../vendor/fuse/fuse.basic.min.mjs').then(function(m){
      var Fuse = m.default;
      DATA.quran.forEach(function(s){
        s[3].forEach(function(a,i){ docs.push({k:'ayah',s:s[0],i:i,txt:a,title:'سورة '+s[1].replace(/^سُورَةُ\s*/,''),n:norm(a)}); });
      });
      DATA.chapters.forEach(function(c){
        docs.push({k:'chapter',c:c.n,txt:c.ar,title:'باب',n:norm(c.ar)});
        c.items.forEach(function(it,i){ docs.push({k:'dhikr',c:c.n,i:i,txt:it.t,title:c.ar,n:norm(it.t)}); });
      });
      fuse = new Fuse(docs,{keys:['n'],threshold:0.3,ignoreLocation:true,minMatchCharLength:2,includeScore:true});
    });
    return loading;
  }
  function esc(s){ return s.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]}); }
  /* تظليل: بنبني نمط لكل كلمة يتخطى التشكيل وأشكال الحروف (أ/ا، ى/ي، ة/ه، ؤ/و) */
  var DM = '[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*';
  var SHAPE = {'ا':'[اأإآٱ]','ي':'[يى]','ى':'[يى]','ه':'[ةه]','و':'[وؤ]','ئ':'[ئي]'};
  function tokRe(t){
    return t.split('').map(function(ch){
      var base = SHAPE[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return base + DM;
    }).join('');
  }
  function hl(text, toks){
    if (!toks || !toks.length) return esc(text);
    var re = new RegExp('(' + toks.map(tokRe).join('|') + ')', 'g');
    var out = '', last = 0, m;
    while ((m = re.exec(text))){
      out += esc(text.slice(last, m.index)) + '<mark class="hl">' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
      if (!m[0].length) re.lastIndex++;
    }
    return out + esc(text.slice(last));
  }
  function row(d, toks){
    var label = d.k==='ayah' ? d.title+' — آية '+arNum(d.i+1) : d.k==='chapter' ? 'باب: '+d.txt : 'ذكر — '+d.title;
    var t = d.txt.length>150 ? d.txt.slice(0,150)+'…' : d.txt;
    return '<button class="listrow" data-k="'+d.k+'" data-a="'+(d.s||d.c)+'" data-b="'+(d.i==null?'':d.i)+'"><span class="grow">'+hl(t, toks)+'<div class="meta">'+esc(label)+'</div></span><span class="chev">‹</span></button>';
  }
  window.runGlobalSearch = function(){
    var box = document.getElementById('gs-results'), q = document.getElementById('gs-input').value;
    var nq = norm(q);
    if (nq.length < 2){ box.innerHTML = '<p class="muted">اكتب كلمتين على الأقل.</p>'; return; }
    box.innerHTML = '<p class="muted">جاري البحث…</p>';
    build().then(function(){
      var exact = [], seen = new Set();
      for (var j=0;j<docs.length && exact.length<60;j++){ if (docs[j].n.indexOf(nq)>-1){ exact.push(docs[j]); seen.add(j); } }
      var toks = nq.split(' ').filter(function(w){return w.length>1});
      if (toks.length>1){
        for (var j2=0;j2<docs.length && exact.length<60;j2++){
          if (seen.has(j2)) continue;
          if (toks.every(function(w){return docs[j2].n.indexOf(w)>-1})){ exact.push(docs[j2]); seen.add(j2); }
        }
      }
      var fz = fuse.search(nq,{limit:60}).filter(function(r){return !seen.has(r.refIndex)}).map(function(r){return r.item});
      var all = exact.concat(fz).slice(0,80);
      document.getElementById('gs-count').textContent = all.length ? ('النتائج: '+arNum(all.length)+(exact.length?(' — تطابق مباشر: '+arNum(exact.length)):' — تطابق تقريبي')) : '';
      box.innerHTML = all.length ? all.map(function(d){ return row(d, toks); }).join('') : '<p class="muted">مفيش نتائج.</p>';
    });
  };
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('#gs-results .listrow'); if(!b) return;
    var k=b.dataset.k, a=+b.dataset.a, i=b.dataset.b;
    if (k==='ayah'){
      openSurah(a);
      setTimeout(function(){
        var el=document.querySelector('#reader-text .ay[data-i="'+i+'"]');
        if(el){ el.scrollIntoView({block:'center'}); el.classList.add('tf-on'); setTimeout(function(){el.classList.remove('tf-on')},3500); }
      },80);
    } else { openSection('ch'+a); }
  });
  window.openGlobalSearch = function(){ showView('gsearch'); setTimeout(function(){document.getElementById('gs-input').focus()},50); build(); };
})();
