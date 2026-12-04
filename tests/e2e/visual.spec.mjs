// مقارنة لقطات الشاشة (visual regression) للشاشات الأساسية.
// أول مرة: `npm run test:e2e:update` عشان تتولّد اللقطات المرجعية وتتكمّت في الريبو.
// بعد كده أي تغيير غير مقصود في الشكل بيخلّي الاختبار يفشل.
import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const SNAPSHOT_DIR = path.join(process.cwd(), 'tests/e2e/visual.spec.mjs-snapshots');

test.describe('لقطات الشاشة', () => {
  test.skip(
    !fs.existsSync(SNAPSHOT_DIR),
    'مفيش لقطات مرجعية بعد — شغّل npm run test:e2e:update مرة واحدة وكمّت الناتج',
  );

  test('الرئيسية', async ({ page }) => {
    await page.goto('/index.html');
    await expect(page.locator('#view-home')).toHaveClass(/active/);
    await expect(page).toHaveScreenshot('home.png', { animations: 'disabled' });
  });

  test('قائمة الأبواب', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('button.tile', { hasText: 'أذكار اليوم والليلة' }).first().click();
    await expect(page.locator('#view-hisn')).toHaveClass(/active/);
    await expect(page).toHaveScreenshot('hisn.png', { animations: 'disabled' });
  });

  test('قائمة السور', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('button.tile', { hasText: 'القرآن الكريم' }).first().click();
    await expect(page.locator('#view-quran')).toHaveClass(/active/);
    await expect(page).toHaveScreenshot('quran.png', { animations: 'disabled' });
  });
});
