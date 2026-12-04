/* إعداد واحد لصوت الأوفلاين. للإيقاف: enabled:false. للحذف الكامل: امسح هذا الملف
 * وjs/offline-audio.js وjs/audio-sw.js وسطور التحميل في index.html وtools/build-sw.js.
 * يُحمَّل من الصفحة ومن الـService Worker (importScripts) بنفس القيم. */
(function (g) {
  g.OFFLINE_AUDIO = {
    enabled: true,
    id: 'ghamadi-ksu',
    reciter: 'الشيخ سعد الغامدي',
    // source وlicenseNote للمرجع في الريبو فقط، ولا يُعرضان في الواجهة (قرار صاحب المشروع)
    source: 'مشروع «آيات» — جامعة الملك سعود (quran.ksu.edu.sa)',
    licenseNote: 'ترخيص التسجيلات غير مؤكد',
    // ملف لكل آية: SSSAAA.mp3 (رقم السورة 3 خانات + رقم الآية 3 خانات)
    base: 'https://quran.ksu.edu.sa/ayat/mp3/Ghamadi_40kbps/',
    cacheName: 'offline-audio-ghamadi-v1'
  };
})(typeof self !== 'undefined' ? self : this);
