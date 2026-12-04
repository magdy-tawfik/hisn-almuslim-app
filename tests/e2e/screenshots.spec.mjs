// لقطات شاشة أرشيفية لكل شاشة أساسية، فاتحة وليلية، بمقاس موبايل.
// بتتولّد في الـCI وتترفع كـartifact، فبقى عندنا أرشيف بصري نقارن بيه أي تغيير شكلي.
import { test } from '@playwright/test';

const SCREENS = [
  { name: '01-home' },
  { name: '02-hisn', view: 'hisn' },
  { name: '03-quran', view: 'quran' },
  { name: '04-prayer', view: 'prayer' },
  { name: '05-calendar', view: 'calendar' },
  { name: '06-dalail', view: 'dalail' },
  { name: '07-favorites', nav: 'favorites' },
];

for (const theme of ['light', 'dark']) {
  test.describe(`لقطات ${theme}`, () => {
    for (const screen of SCREENS) {
      test(screen.name, async ({ page }) => {
        await page.goto('/index.html');
        await page.evaluate((t) => {
          document.documentElement.setAttribute('data-theme', t);
        }, theme);

        if (screen.view) {
          await page.evaluate((v) => window.showView(v), screen.view);
        }
        if (screen.nav) {
          await page.locator(`nav button[data-view="${screen.nav}"]`).click();
        }

        await page.waitForTimeout(400);
        await page.screenshot({
          path: `screenshots/${theme}-${screen.name}.png`,
          animations: 'disabled',
        });
      });
    }
  });
}
