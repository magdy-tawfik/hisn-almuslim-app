/* الرقية الشرعية: نصوص من الصحيحين والسنن، والتخريج محفوظ هنا للمراجعة ولا يُعرض في الواجهة (SHOW_TAKHRIJ). */
(function(){
  var SHOW_TAKHRIJ = false;
  function ayahs(s, from, to){ var out=[], a=DATA.quran[s-1][3]; for(var i=from;i<=to;i++) out.push(a[i-1]); return out; }
  var Q = [
    { t:'سورة الفاتحة', how:'قرأ بها الصحابي على الملدوغ فبرأ، وقال النبي ﷺ: «وما أدراك أنها رقية».', x:'', get text(){ return DATA.quran[0][3].join(' ') }, tk:'صحيح البخاري، كتاب الطب، رقم 5736' },
    { t:'آية الكرسي', how:'تُقرأ عند النوم فلا يزال عليك من الله حافظ ولا يقربك شيطان حتى تصبح.', get text(){ return ayahs(2,255,255)[0] }, tk:'صحيح البخاري، رقم 2311' },
    { t:'الإخلاص والفلق والناس', how:'كان ﷺ إذا أوى إلى فراشه جمع كفيه ونفث فيهما وقرأ هذه السور، ثم مسح بهما ما استطاع من جسده، يبدأ برأسه ووجهه، ثلاث مرات.', get text(){ return [112,113,114].map(function(n){ return DATA.quran[n-1][3].join(' ') }).join('\n\n') }, tk:'صحيح البخاري، رقم 5017' }
  ];
  var S = [
    { t:'بِاسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِاسْمِ اللَّهِ أَرْقِيكَ', how:'رقية جبريل عليه السلام للنبي ﷺ.', tk:'صحيح مسلم، رقم 2186' },
    { t:'بِاسْمِ اللَّهِ يُبْرِيكَ، وَمِنْ كُلِّ دَاءٍ يَشْفِيكَ، وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ، وَشَرِّ كُلِّ ذِي عَيْنٍ', how:'كان جبريل يرقي بها النبي ﷺ إذا اشتكى.', tk:'صحيح مسلم، رقم 2185' },
    { t:'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا', how:'كان ﷺ يعوّذ بها بعض أهله ويمسح بيده اليمنى.', tk:'صحيح البخاري، رقم 5743' },
    { t:'ضَعْ يَدَكَ عَلَى الَّذِي تَأَلَّمَ مِنْ جَسَدِكَ، وَقُلْ: بِاسْمِ اللَّهِ، ثَلَاثًا. وَقُلْ سَبْعَ مَرَّاتٍ: أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ', how:'لمن يشعر بوجع في جسده.', tk:'صحيح مسلم، رقم 2202' },
    { t:'أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ', how:'تُقال سبع مرات عند المريض.', tk:'سنن أبي داود، رقم 3106، صححه الألباني' },
    { t:'بِاسْمِ اللَّهِ، تُرْبَةُ أَرْضِنَا، بِرِيقَةِ بَعْضِنَا، يُشْفَى سَقِيمُنَا بِإِذْنِ رَبِّنَا', how:'كان ﷺ يقولها للمريض.', tk:'صحيح البخاري، رقم 5745' },
    { t:'أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ، مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ', how:'كان ﷺ يعوّذ بها الحسن والحسين.', tk:'صحيح البخاري، رقم 3371' },
    { t:'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', how:'من قالها حين ينزل منزلًا لم يضره شيء حتى يرتحل منه.', tk:'صحيح مسلم، رقم 2708' }
  ];
  var H = [
    'اجلس في مكان هادئ، واستحضر أن الشفاء بيد الله وحده.',
    'ضع يدك على موضع الألم وقل: «بسم الله» ثلاثًا، ثم قل سبع مرات: «أعوذ بالله وقدرته من شر ما أجد وأحاذر».',
    'اقرأ الفاتحة بتدبّر، فهي الرقية التي قرأ بها الصحابي على الملدوغ.',
    'اجمع كفيك وانفث فيهما نفثًا خفيفًا واقرأ الإخلاص والفلق والناس، ثم امسح بهما رأسك ووجهك وما استطعت من جسدك، ثلاث مرات.',
    'ادعُ: «اللهم رب الناس أذهب البأس، اشفِ وأنت الشافي، لا شفاء إلا شفاؤك، شفاءً لا يغادر سقمًا».',
    'داوم على أذكار الصباح والمساء وآية الكرسي قبل النوم.'
  ];
  var el;
  function card(it, i, withBtn){
    return '<div class="dhikr"><div class="dhikr-head"><span class="dhikr-index">' + (i+1) + '</span></div>' +
      '<p class="dhikr-text" style="white-space:pre-line">' + it.t + '</p>' +
      (it.how ? '<div class="note">' + it.how + '</div>' : '') +
      (SHOW_TAKHRIJ && it.tk ? '<div class="muted">' + it.tk + '</div>' : '') + '</div>';
  }
  function menuBtn(label, sub, p){ return '<button class="bigbtn" onclick="ruqyahOpen(\'' + p + '\')"><span class="menu-body"><b>' + label + '</b><span class="muted">' + sub + '</span></span><span class="chev">‹</span></button>'; }
  var page = 'menu';
  window.ruqyahOpen = function(p){
    page = p; var h = '';
    if (p === 'menu'){
      h = '<div class="card"><h2>الرقية الشرعية</h2><div class="muted">من القرآن والأحاديث الصحيحة</div></div>' +
        menuBtn('الرقية من القرآن','الفاتحة وآية الكرسي والمعوذات','quran') +
        menuBtn('الرقية من السنة','أدعية رقى بها النبي ﷺ','sunnah') +
        menuBtn('كيف ترقي نفسك','خطوات قصيرة وواضحة','how');
    } else if (p === 'quran'){
      h = '<div class="card"><h2>الرقية من القرآن</h2></div>' + Q.map(function(it,i){ return card({t:'<b>'+it.t+'</b><br><span class="ayah" style="font-size:21px">'+it.text+'</span>', how:it.how, tk:it.tk}, i); }).join('');
    } else if (p === 'sunnah'){
      h = '<div class="card"><h2>الرقية من السنة</h2></div>' + S.map(card).join('');
    } else {
      h = '<div class="card"><h2>كيف ترقي نفسك</h2></div>' + H.map(function(s,i){ return card({t:s}, i); }).join('');
    }
    el.innerHTML = '<button class="iconbtn" onclick="ruqyahBack()">‹ رجوع</button>' + h;
    showView('ruqyah');
  };
  window.ruqyahBack = function(){ if (page === 'menu') showView('home'); else ruqyahOpen('menu'); };
  window.ruqyahData = { quran:Q, sunnah:S, steps:H };
  document.addEventListener('DOMContentLoaded', function(){
    el = document.createElement('section'); el.className = 'view'; el.id = 'view-ruqyah';
    document.getElementById('view-home').parentNode.appendChild(el);
  });
  if (document.readyState !== 'loading' && !el){ el = document.createElement('section'); el.className='view'; el.id='view-ruqyah'; document.getElementById('view-home').parentNode.appendChild(el); }
})();
