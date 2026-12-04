# نسبة المصادر (Attribution)

## 1. نص القرآن الكريم — Tanzil

النص القرآني داخل `www/index.html` (114 سورة، 6236 آية) مأخوذ من مشروع **Tanzil**
(https://tanzil.net) — النص العثماني.

شروط استخدام نص Tanzil كما ينصها المشروع:

- يُسمح باستخدام النص وتوزيعه لأي غرض، شرط ألّا يُعدَّل النص القرآني نفسه.
- يجب ذكر مصدر النص (Tanzil) في التطبيق أو الموقع.
- لا يجوز إزالة أو تعديل إشعارات النسبة الخاصة بالنص.

المصدر: https://tanzil.net/docs/terms

## 2. الأذكار — حصن المسلم

محتوى الأذكار (132 بابًا، 268 ذكرًا) مأخوذ من كتاب:

**«حصن المسلم من أذكار الكتاب والسنة»** — الشيخ سعيد بن علي بن وهف القحطاني.

## 3. دلائل الخيرات

«دلائل الخيرات وشوارق الأنوار في ذكر الصلاة على النبي المختار» — الإمام محمد بن
سليمان الجزولي (8 أحزاب).

## 4. الصوت

التلاوة الصوتية للأذكار والقرآن تُبَثّ من archive.org (تسجيلات الشيخ مشاري راشد
العفاسي) ولا تُضمَّن داخل التطبيق. حقوق التسجيلات لأصحابها، والاستخدام التجاري
لها يحتاج إذنًا مستقلًا.

## 5. حساب مواقيت الصلاة

الخوارزمية في `www/js/notifications.js` مبنية على المعادلات الفلكية القياسية
المستخدمة في PrayTimes.org، بمعاملات الهيئة المصرية العامة للمساحة.

## 6. اتجاه القبلة

معادلة زاوية القبلة والمسافة في `www/vendor/qibla/qibla.js` منقولة من مكتبة
**@acamarata/qibla** v1.3.0 (https://github.com/acamarata/qibla، commit
94e12fe)، ترخيص MIT، حقوق Aric Camarata 2026. نص الترخيص في
`www/vendor/qibla/LICENSE`. حُذف منها كود التتبع (telemetry).

## 7. البحث الشامل

`www/vendor/fuse/fuse.basic.min.mjs` هو **Fuse.js** v7.5.0
(https://github.com/krisk/Fuse)، ترخيص Apache-2.0، حقوق Kiro Risk 2026. نص الترخيص في
`www/vendor/fuse/LICENSE`. استُخدم الملف كما هو بدون تعديل.

## 8. الكاش الأوفلاين للتطبيق (Service Worker)

`www/sw.js` و`www/workbox-*.js` مولَّدان بأداة **Workbox** (workbox-build v7.4.1،
https://github.com/GoogleChrome/workbox، ترخيص MIT، حقوق Google LLC). نص الترخيص:
https://github.com/GoogleChrome/workbox/blob/v7/LICENSE. التوليد: `npm run build:sw`.
الكاش للـapp shell فقط (HTML/JS/CSS/خطوط/صور/بيانات التطبيق)، ولا يُكَش أي صوت.

## ملاحظة

أُزيلت أسطر المصادر من واجهة التطبيق بقرار صاحب المشروع، وهذا الملف هو المرجع الوحيد للنسب. المصادر التي كانت ظاهرة: حصن المسلم (الشيخ سعيد القحطاني)، نصوص الأذكار من islamic.app (sunnah.com) وملف Wisal المبني على HisnElmoslem_App، نص القرآن من AlQuran Cloud (Tanzil)، جدول أم القرى (KACST/ICU)، خوارزمية PrayTimes، ونص دلائل الخيرات من islamfacts.net وأسماء الله الحسنى من salawat.net.
## 9. صوت الأوفلاين (الشيخ سعد الغامدي)

تلاوة الشيخ سعد الغامدي (40kbps، ملف لكل آية) من مشروع «آيات» — جامعة الملك سعود
(https://quran.ksu.edu.sa/ayat/). **ترخيص التسجيلات غير مؤكد**: وجدنا ذكر CC BY 3.0 في
حزمة طرف ثالث (HaikuPorts) ولم نجد نصًا مكتوبًا من الجامعة نفسها. لا يُضمَّن أي صوت داخل
التطبيق ولا في الـprecache؛ المستخدم ينزّل السورة بنفسه وتُخزَّن عنده في مخزن منفصل
(`offline-audio-ghamadi-v1`) ويمكنه مسحها. الإعداد كله في `www/js/offline-audio-config.js`:
`enabled:false` يقفل الميزة، وحذف الملفات الثلاثة (config وoffline-audio.js وaudio-sw.js)
وسطور تحميلها في index.html وtools/build-sw.js يشيلها نهائيًا.

- Scheherazade New وCairo (OFL، من google/fonts، subset بـpyftsubset): www/fonts. سجل داخلي فقط. جُرّب Amiri وAmiri Quran ولم يناسبا نص المصحف (علامات مزاحة).

- الأدعية القرآنية (quranic_duaa): نص عثماني من Tanzil عبر api.alquran.cloud، المرجع في www/js/quranic-duas-data.js (حقل ref). سجل داخلي فقط.

- أذكار بعد الصلاة (حصن المسلم الباب ٢٥): ٧ عناصر مخرّجة (صحيح مسلم/البخاري/أبو داود/ابن ماجه...)، المرجع في www/js/after-prayer-data.js (حقل ref). استُبعد عنصرا needs_review (الإخلاص مع المعوذتين، آية الكرسي) لحين المراجعة. سجل داخلي فقط.

- مصحف الورق: صفحات SVG وإحداثيات الآيات من مشروع quran-ws/quran-svg (hafs/kfqc)، تُحمَّل عند الطلب من CDN المشروع وتُخزَّن في Cache API. سجل داخلي فقط.
