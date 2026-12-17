// Both sites keep their header pinned at the top while the page scrolls.
import { test, expect } from '@playwright/test';
import { ready } from './helpers.js';

for (const [path, bar] of [['index.html', '.site-header-bar'], ['about.html', '.site-header-bar'], ['dimolab/index.html', '.lh-bar'], ['dimolab/publications.html', '.lh-bar']]) {
  test(`${path}: the header stays at the top while scrolling`, async ({ page }) => {
    await page.goto(path);
    await ready(page);
    await page.mouse.wheel(0, 1500);
    await page.waitForTimeout(400);
    const top = await page.locator(bar).first().evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThan(2);
  });
}
