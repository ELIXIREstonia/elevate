import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4321';
const baseURL = origin + (process.env.SITE_BASE ?? '/');

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results/playwright',
  timeout: 90000,
  retries: 0,
  workers: 3,
  reporter: 'list',
  use: { baseURL, screenshot: 'only-on-failure', trace:'retain-on-failure', viewport: {width:1366,height:900} },
  webServer: {
    command: 'node scripts/test-server.mjs',
    url: baseURL,
    reuseExistingServer: false,
  },
  projects: [
    // Keep classic scrollbars so tests catch elements wider than the available page.
    { name:'chromium', use:{browserName:'chromium', launchOptions:{ignoreDefaultArgs:['--hide-scrollbars']}} },
    { name:'webkit', use:{browserName:'webkit', viewport:{width:390,height:844}, isMobile:true, hasTouch:true} },
    { name:'firefox', use:{browserName:'firefox',viewport:{width:1024,height:768}} },
  ],
});
