// Every internal link and image on every page opens something real, and every #anchor exists.
import { test, expect } from '@playwright/test';
import { PAGES, watch, ready } from './helpers.js';

test.describe('links', () => {
  test.skip(({ viewport }) => viewport.width !== 1440, 'Links are the same at every size; checked once on desktop.');

  for (const p of PAGES) {
    test(`${p.name}: internal links and images work`, async ({ page, request, baseURL }) => {
      await watch(page);
      await page.goto(p.path);
      await ready(page);
      const origin = new URL(baseURL).origin;
      const { links, images } = await page.evaluate(() => ({
        links: [...document.querySelectorAll('a[href]')].map((a) => a.href),
        images: [...document.querySelectorAll('img[src]')].map((i) => i.currentSrc || i.src),
      }));
      const internal = [...new Set(links)].filter((h) => h.startsWith(origin));
      expect(internal.length, 'the page has internal links').toBeGreaterThan(0);
      const files = [...new Set([...internal, ...images.filter((s) => s.startsWith(origin))].map((h) => h.split('#')[0]))];
      for (const f of files) {
        const res = await request.get(f);
        expect(res.status(), `${f} (linked from ${p.path})`).toBe(200);
      }
      // Anchors: the target page must have an element with that id.
      const anchors = internal.filter((h) => h.includes('#') && h.split('#')[1]);
      const byPage = {};
      for (const a of anchors) (byPage[a.split('#')[0]] ??= new Set()).add(decodeURIComponent(a.split('#')[1]));
      for (const [target, ids] of Object.entries(byPage)) {
        if (target !== page.url().split('#')[0]) { await page.goto(target); await ready(page); }
        for (const id of ids) {
          expect(await page.locator(`[id="${id}"]`).count(), `#${id} on ${target}`).toBeGreaterThan(0);
        }
      }
    });
  }

  test('header and menu links open the right pages', async ({ page }) => {
    await watch(page);
    for (const [label, title] of [['About', /About/], ['Teaching', /Teaching/], ['News', /News/], ['DiMoLab', /DiMoLab|Disease Modeling Lab/], ['Contact', /Contact|Get in touch/], ['Home', /Naveen/]]) {
      await page.goto('about.html');
      await ready(page);
      await page.getByRole('navigation', { name: 'Main' }).first().getByRole('link', { name: label, exact: true }).click();
      await ready(page);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page).toHaveTitle(title);
    }
  });

  test('the DiMoLab menu opens every lab page', async ({ page }) => {
    await watch(page);
    for (const [label, re] of [['Research', /Research/], ['Publications', /Publications/], ['People', /People/], ['News', /News/], ['Join the lab', /Join/], ['Lab', /Disease Modeling Lab/]]) {
      await page.goto('dimolab/index.html');
      await ready(page);
      await page.getByRole('navigation', { name: 'DiMoLab' }).first().getByRole('link', { name: label, exact: true }).click();
      await ready(page);
      await expect(page).toHaveTitle(re);
      await expect(page.locator('h1').first()).toBeVisible();
    }
  });

  test('a missing page is a 404, and the 404 page links home', async ({ page, request }) => {
    expect((await request.get('no-such-page.html')).status()).toBe(404);
    await watch(page);
    await page.goto('404.html');
    await ready(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await page.getByRole('link', { name: 'Go to the home page' }).click();
    await ready(page);
    expect(new URL(page.url()).pathname).toMatch(/\/index\.html$/);
  });
});
