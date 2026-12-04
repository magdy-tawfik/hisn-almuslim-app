# تعليمات النشر

- الفرع اللي بيتنشر: `main`، والمجلد المنشور `www/` فقط (فيه .github/workflows/pages.yml لو اتضاف، بيرفع www/ بعد كل push على main).
- قبل النشر لازم تتعمل إعادة بناء الـservice worker بعد أي تعديل في www:
  `rm -f www/sw.js www/workbox-*.js; NODE_PATH=<مسار node_modules فيه workbox-build> node tools/build-sw.js && rm -f www/*.map && sed -i 's|^//# sourceMappingURL=.*$||' www/sw.js www/workbox-*.js`
  (بدونها المتصفح يعرض ملفات قديمة من الكاش).
- كل المسارات نسبية، فالموقع يشتغل من أي مسار فرعي (github.io/<repo>/).
- ملفات التفسير الكبيرة (ابن كثير) خارج الـprecache وتتخزن وقت التشغيل.
