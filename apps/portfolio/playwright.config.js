import { defineConfig, devices } from '@playwright/test';

// Uses the Chromium already on this machine (downloads are blocked here). Override with CHROME_PATH.
const executablePath = process.env.CI ? undefined : process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const base = 'http://localhost:4173/Naveen-Vaidya-Portfolio/';

export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: base, launchOptions: { executablePath }, trace: 'off' },
  webServer: { command: 'npm run build && npm run preview', url: base, reuseExistingServer: true, timeout: 120_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } } },
    { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
