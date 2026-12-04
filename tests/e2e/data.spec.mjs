// سلامة بيانات التطبيق: البلوكات المدمجة في index.html لازم تتقرا كـJSON سليم،
// والأعداد لازم تطابق المصدر. الاختبار ده هو اللي بيمسك أخطاء التصدير
// (سطر جديد جوه نص، حرف مقطوع، عدد أبواب أو آيات ناقص) قبل ما توصل للموبايل.
import { test, expect } from '@playwright/test';

const BLOCKS = ['app-data', 'uq-data', 'dalail-data'];

test('كل بلوكات البيانات بتتقرا كـJSON سليم', async ({ page }) => {
  await page.goto('/index.html');

  const result = await page.evaluate((ids) => {
    return ids.map((id) => {
      const el = document.getElementById(id);
      if (!el) return { id, ok: false, error: 'البلوك مش موجود' };
      const raw = el.textContent;
      const ctrl = [...raw].findIndex(
        (ch) => ch.charCodeAt(0) < 0x20 && ch !== '\n' && ch !== '\r' && ch !== '\t',
      );
      try {
        JSON.parse(raw);
        return { id, ok: true, ctrl };
      } catch (e) {
        return { id, ok: false, error: String(e), ctrl };
      }
    });
  }, BLOCKS);

  for (const r of result) {
    expect(r.ok, `${r.id}: ${r.error ?? ''}`).toBe(true);
  }
});

test('مفيش حروف تحكّم جوه البيانات', async ({ page }) => {
  await page.goto('/index.html');

  const bad = await page.evaluate((ids) => {
    const out = [];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      const raw = el.textContent;
      for (let i = 0; i < raw.length; i++) {
        const c = raw.charCodeAt(i);
        if (c < 0x20) {
          out.push({ id, index: i, code: c, around: raw.slice(Math.max(0, i - 30), i + 30) });
          break;
        }
      }
    }
    return out;
  }, BLOCKS);

  expect(bad, 'فيه سطر جديد أو حرف تحكّم جوه JSON — بيكسّر التطبيق كله').toEqual([]);
});

test('أعداد المحتوى مطابقة للمصدر', async ({ page }) => {
  await page.goto('/index.html');

  const stats = await page.evaluate(() => {
    const app = JSON.parse(document.getElementById('app-data').textContent);
    const dalail = JSON.parse(document.getElementById('dalail-data').textContent);
    return {
      chapters: app.chapters.length,
      adhkar: app.chapters.reduce((a, c) => a + c.items.length, 0),
      surahs: app.quran.length,
      ayat: app.quran.reduce((a, s) => a + s[3].length, 0),
      emptyChapters: app.chapters.filter((c) => !c.items.length).map((c) => c.n),
      dalailSections: dalail.sections.length,
    };
  });

  expect(stats.chapters).toBe(132);
  expect(stats.adhkar).toBe(268);
  expect(stats.surahs).toBe(114);
  expect(stats.ayat).toBe(6236);
  expect(stats.emptyChapters, 'أبواب من غير أذكار').toEqual([]);
  expect(stats.dalailSections).toBeGreaterThan(0);
});
