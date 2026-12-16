// Preview must stay on while the professor moves between pages, until he exits it.
import { test, expect } from '@playwright/test';
import { watch } from './helpers.js';
import seed from '../src/data/content.json' with { type: 'json' };

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

function draft() {
  const c = structuredClone(seed);
  c.about.lead = 'Draft lead from the editor';
  c.lab.people.hero.title = 'Draft people title';
  c.settings.theme = 'ocean';
  return c;
}

test('preview follows every link, then exits', async ({ page }) => {
  const errors = await watch(page);
  await page.addInitScript((c) => localStorage.setItem('nv-preview', JSON.stringify(c)), draft());
  await page.goto('index.html?preview=1');
  const bar = page.locator('#nv-preview-bar');
  await expect(bar).toBeVisible();

  // Move with the site's own links, without ?preview in the address.
  await page.locator('header a[href$="about.html"]').first().click();
  await expect(page).toHaveURL(/about\.html$/);
  await expect(bar).toBeVisible();
  await expect(page.locator('main')).toContainText('Draft lead from the editor');

  await page.goto('dimolab/people.html');
  await expect(bar).toBeVisible();
  await expect(page.locator('main h1')).toContainText('Draft people title');

  await bar.getByRole('link', { name: 'Exit preview' }).click();
  await expect(bar).toHaveCount(0);
  await expect(page.locator('main h1')).toContainText(seed.lab.people.hero.title);
  await page.goto('about.html');
  await expect(page.locator('#nv-preview-bar')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the theme chosen in the draft shows on every previewed page', async ({ page }) => {
  await page.addInitScript((c) => localStorage.setItem('nv-preview', JSON.stringify(c)), draft());
  await page.goto('index.html?preview=1');
  for (const p of ['about.html', 'teaching.html', 'dimolab/index.html', 'dimolab/news.html']) {
    await page.goto(p);
    const t = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(t, p).toBe('ocean');
  }
});
