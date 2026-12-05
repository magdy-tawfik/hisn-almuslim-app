// يولّد www/sw.js (Workbox، MIT) للـapp shell فقط. تشغيل: npm run build:sw
// الصوت (mp3 وأي طلب لنطاق خارجي) مستبعد عمدًا: لا يُكَش.
const { generateSW } = require('workbox-build');
generateSW({
  globDirectory: 'www',
  globPatterns: ['**/*.{html,js,mjs,css,json,webmanifest,woff2,svg,png}'],
  globIgnores: ['sw.js', 'workbox-*.js', '**/*.mp3', '**/*.map', 'fonts/qpc-v1/**', 'data/tafsir/saadi/**', 'data/tafsir/ibnkathir/**', 'data/tajweed/**'],
  swDest: 'www/sw.js',
  maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
  skipWaiting: true,
  clientsClaim: true,
  cleanupOutdatedCaches: true,
  ignoreURLParametersMatching: [/^utm_/, /^fbclid$/],
  runtimeCaching: [{ urlPattern: /cdn\.islamic\.network\/quran\/audio\/128\/ar\.minshawi\//, handler: 'CacheFirst', options: { cacheName: 'audio-minshawi-v1', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 6236 } } }, { urlPattern: /\/data\/tafsir\/(saadi|ibnkathir)\//, handler: 'CacheFirst', options: { cacheName: 'tafsir-extra', cacheableResponse: { statuses: [200] } } }, { urlPattern: /\/data\/tajweed\//, handler: 'CacheFirst', options: { cacheName: 'tajweed-extra', cacheableResponse: { statuses: [200] } } }],
  // صوت الأوفلاين: يُخدم من مخزن منفصل فقط لو نزّله المستخدم (لا precache للصوت)
  importScripts: ['js/offline-audio-config.js', 'js/audio-sw.js'],
}).then(({ count, size, warnings }) => {
  console.log(`precached ${count} files, ${(size / 1048576).toFixed(2)} MB`);
  warnings.forEach(w => console.warn(w));
});
