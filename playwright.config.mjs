// إعدادات Playwright — اختبارات واجهة التطبيق في متصفح حقيقي بمقاس موبايل.
// بيشتغل محليًا بـ `npm run test:e2e` وعلى GitHub Actions في .github/workflows/ci.yml
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PLAYWRIGHT_PORT || 8080);

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.05, threshold: 0.3 },
  },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: 'ar-EG',
    // في الـCI بنستخدم كروم المثبّت على الرانر بدل ما ننزّل ١٥٠ ميجا كل رن
    channel: process.env.PW_CHANNEL || undefined,
    colorScheme: 'light',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      // مقاس موبايل حقيقي قريب من أجهزة أندرويد الشائعة
      name: 'mobile-chrome',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 430, height: 932 },
      },
    },
  ],
  webServer: {
    command: `npx --yes http-server www -p ${PORT} -c-1 --silent`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 90_000,
  },
});
