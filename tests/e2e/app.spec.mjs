// اختبارات الواجهة: بندوس على الزراير الحقيقية ونتأكد إن كل شاشة بتفتح وبتشتغل.
// الهدف: أي كسر في الـJS يبان هنا قبل ما يتبني APK.
import { test, expect } from '@playwright/test';

const VIEWS = ['hisn', 'quran', 'dalail', 'calendar', 'prayer', 'favorites'];

test.describe('التطبيق بيفتح والأساسيات شغالة', () => {
  test('الصفحة الرئيسية بتفتح من غير أخطاء JS', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    await page.goto('/index.html');

    await expect(page.locator('#view-home')).toHaveClass(/active/);
    await expect(page.locator('nav button[data-view="home"]')).toBeVisible();

    // الرئيسية فيها محتوى فعلي، مش صفحة فاضية
    const text = (await page.locator('#view-home').innerText()).trim();
    expect(text.length, 'الرئيسية فاضية').toBeGreaterThan(80);

    expect(errors, 'أخطاء JS في الكونسول').toEqual([]);
  });

  test('زراير الشريط السفلي بتنقّل بين الرئيسية والمفضلة', async ({ page }) => {
    await page.goto('/index.html');

    await page.locator('nav button[data-view="favorites"]').click();
    await expect(page.locator('#view-favorites')).toHaveClass(/active/);
    await expect(page.getByRole('heading', { name: 'المفضلة' })).toBeVisible();

    await page.locator('nav button[data-view="home"]').click();
    await expect(page.locator('#view-home')).toHaveClass(/active/);
  });

  test('الرئيسية فيها عناصر تفاعلية وبيفتحوا شاشات', async ({ page }) => {
    await page.goto('/index.html');

    const openers = page.locator(
      '#view-home [onclick*="showView"], #view-home [onclick*="openSection"]',
    );
    const count = await openers.count();
    expect(count, 'مفيش عناصر بتفتح شاشات من الرئيسية').toBeGreaterThan(0);

    await openers.first().click();
    await page.waitForTimeout(500);

    const active = await page.evaluate(() => {
      const el = document.querySelector('.view.active');
      return el ? el.id : null;
    });
    expect(active, 'العنصر ما فتحش أي شاشة').not.toBe('view-home');
  });

  for (const view of VIEWS) {
    test(`شاشة ${view} بتترندر`, async ({ page }) => {
      await page.goto('/index.html');
      await page.evaluate((v) => window.showView(v), view);

      await expect(page.locator(`#view-${view}`)).toHaveClass(/active/);
    });
  }
});

test.describe('حصن المسلم', () => {
  test('قائمة الأبواب فيها ١٣٢ باب وبتفتح الباب', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => window.showView('hisn'));

    const rows = page.locator('#hisn-list button.listrow');
    await expect(rows).toHaveCount(132);

    await rows.first().click();
    await expect(page.locator('#view-section')).toHaveClass(/active/);
    await expect(page.locator('#sec-list .dhikr').first()).toBeVisible();
    await expect(page.locator('#sec-prog')).toContainText('أكملت');
  });

  test('زرار العدّ بيقلّل العدد فعليًا', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => window.openSection('morning'));

    const counter = page.locator('#sec-list .tapbtn').first();
    await expect(counter).toBeVisible();
    const before = (await counter.textContent()).trim();

    await counter.click();

    const after = (await page.locator('#sec-list .tapbtn').first().textContent()).trim();
    expect(after, 'العدّاد ما اتغيّرش بعد الضغط').not.toBe(before);
  });

  test('المفضلة بتستقبل الذكر اللي اتضاف', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => window.openSection('morning'));

    await page.locator('#sec-list .favbtn').first().click();
    await page.locator('nav button[data-view="favorites"]').click();

    await expect(page.locator('#view-favorites')).toHaveClass(/active/);
    await expect(page.locator('#fav-list > *').first()).toBeVisible();
  });
});

test.describe('القرآن الكريم', () => {
  test('قائمة السور فيها ١١٤ سورة والسورة بتفتح', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => window.showView('quran'));

    const rows = page.locator('#quran-list button.listrow');
    await expect(rows).toHaveCount(114);

    await rows.first().click();
    await expect(page.locator('#view-reader')).toHaveClass(/active/);
    await expect(page.locator('#reader-text')).toBeVisible();

    const text = (await page.locator('#reader-text').innerText()).trim();
    expect(text.length, 'نص السورة فاضي').toBeGreaterThan(50);
  });
});

test.describe('العربي واتجاه الصفحة', () => {
  test('الاتجاه rtl واللغة عربي ومفيش سكرول أفقي', async ({ page }) => {
    await page.goto('/index.html');
    await expect(page.locator('#view-home')).toHaveClass(/active/);

    const info = await page.evaluate(() => ({
      dir: document.documentElement.getAttribute('dir'),
      lang: document.documentElement.getAttribute('lang'),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));

    expect(info.lang, 'لغة الصفحة').toBe('ar');
    expect(info.dir, 'اتجاه الصفحة').toBe('rtl');
    expect(info.overflow, 'سكرول أفقي على مقاس الموبايل').toBeLessThanOrEqual(1);
  });
});
