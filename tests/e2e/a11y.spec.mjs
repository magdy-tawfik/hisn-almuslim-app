// فحص الوصولية بـaxe-core: بيمسك مشاكل حقيقية زي أزرار من غير اسم، تباين ألوان ضعيف،
// وترتيب عناوين غلط. بنفشل بس على المخالفات الحرجة، والتقرير الكامل بيتحفظ كـartifact.
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test('الرئيسية من غير مخالفات وصولية حرجة', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('#view-home')).toHaveClass(/active/);

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();

  await test.info().attach('axe-report.json', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const critical = results.violations
    .filter((v) => v.impact === 'critical')
    .map((v) => `${v.id}: ${v.help} — ${v.nodes.length} عنصر`);

  expect(critical, 'مخالفات وصولية حرجة').toEqual([]);
});
