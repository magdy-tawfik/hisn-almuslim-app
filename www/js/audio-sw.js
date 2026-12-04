/* يُستورد داخل sw.js. يخدم ملفات صوت الأوفلاين من مخزنها المنفصل فقط لو المستخدم نزّلها بنفسه.
 * لا يخزّن أي صوت تلقائيًا: الشبكة هي الافتراضي. */
(function () {
  var C = self.OFFLINE_AUDIO;
  if (!C || !C.enabled) return;
  self.addEventListener('fetch', function (event) {
    var req = event.request;
    if (req.method !== 'GET' || req.url.indexOf(C.base) !== 0) return;
    event.respondWith(
      caches.open(C.cacheName)
        .then(function (cache) { return cache.match(req.url, { ignoreSearch: true, ignoreVary: true }); })
        .then(function (hit) { return hit || fetch(req); })
    );
  });
})();
