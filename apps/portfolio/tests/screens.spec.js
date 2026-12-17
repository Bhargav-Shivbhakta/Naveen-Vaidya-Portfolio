// Every page fits every kind of screen: folding phone cover screens, small and large phones,
// two-screen phones, folding phones open, tablets both ways, trifolds, laptops and large monitors.
// Nothing may stick out sideways.
import { test, expect } from '@playwright/test';
import { PAGES, ready } from './helpers.js';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

const SCREENS = [[280, 653], [320, 568], [344, 882], [360, 740], [430, 932], [540, 720], [690, 829], [820, 1180], [1000, 760], [1114, 705], [1180, 820], [1920, 1080], [2560, 1440]];

for (const p of PAGES) {
  test(`${p.name} fits every screen`, async ({ page }) => {
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      await page.goto(p.path);
      await ready(page);
      const { sw, w } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: document.documentElement.clientWidth }));
      expect(sw, `${p.path} at ${width} pixels wide`).toBeLessThanOrEqual(w + 1);
    }
  });
}
