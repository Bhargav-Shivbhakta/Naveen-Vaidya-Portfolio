// Home: the name keeps one line per name line in every layout, at every size.
import { test, expect } from '@playwright/test';
import { watch, ready } from './helpers.js';
import seed from '../src/data/content.json' with { type: 'json' };

for (const layout of ['1', 'G', '5', '6']) {
  test(`the name fits its column in layout ${layout}`, async ({ page }) => {
    await watch(page);
    const c = structuredClone(seed);
    c.settings.layout = layout;
    await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
    await page.goto('index.html');
    await ready(page);
    const fit = await page.locator('.h-name').evaluate((n) => n.scrollWidth <= n.clientWidth + 1);
    expect(fit).toBe(true);
  });
}
