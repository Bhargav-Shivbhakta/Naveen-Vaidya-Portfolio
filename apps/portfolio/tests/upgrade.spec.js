// Saved content can be older than the code. These tests prove that pages still work
// when the professor's saved copy lacks fields that a later code change added.
import { test, expect } from '@playwright/test';
import { PAGES, watch } from './helpers.js';
import seed from '../src/data/content.json' with { type: 'json' };

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

/** An old saved copy: whole sections and single fields removed, one value changed by the professor. */
function oldCopy() {
  const c = structuredClone(seed);
  delete c.lab.join;
  delete c.lab.news;
  delete c.person.nameLines;
  delete c.settings.lists;
  delete c.settings.words;
  delete c.contact.page.words;
  delete c.contact.page.extras;
  delete c.about.recognitionTabs;
  delete c.lab.publications.searchPlaceholderShort;
  c.person.tagline = 'Saved by the professor';
  c.version = 1;
  return c;
}

for (const p of PAGES.filter((x) => x.path !== '404.html')) {
  test(`${p.name} works with an older saved copy`, async ({ page }) => {
    const errors = await watch(page);
    await page.addInitScript((c) => localStorage.setItem('nv-published', JSON.stringify(c)), oldCopy());
    await page.goto(p.path);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('main')).not.toContainText('undefined');
    await expect(page.locator('main')).not.toContainText('[object Object]');
    expect(errors).toEqual([]);
  });
}

test('missing parts come from the defaults, saved text stays', async ({ page }) => {
  const c = oldCopy();
  c.lab.people.hero.title = 'Saved by the professor';
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
  await page.goto('dimolab/join.html');
  await expect(page.locator('main form')).toBeVisible();
  await expect(page.locator('main h1')).toHaveText(seed.lab.join.title);
  await page.goto('dimolab/news.html');
  await expect(page.locator('main h1')).toHaveText(seed.lab.news.title);
  await page.goto('dimolab/people.html');
  await expect(page.locator('main h1')).toContainText('Saved by the professor');
  await page.goto('index.html');
  await expect(page.locator('main')).toContainText(seed.person.nameLines[1]);
});

test('a copy saved when Join the lab took CV files keeps its words and drops the file fields', async ({ page }) => {
  const c = structuredClone(seed);
  c.version = 3;
  Object.assign(c.lab.join.form, { cvLabel: 'Your CV', cvMaxMB: 5, cvRequiredFor: ['phd'], cvChoose: 'Choose a PDF' });
  c.lab.join.form.whyLabel = 'Saved question from the professor';
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
  await page.goto('dimolab/join.html');
  await expect(page.locator('label[for="why"]')).toContainText('Saved question from the professor');
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Choose a PDF');
});

test('a copy saved before Home country existed gets the box for every person, and the map still draws', async ({ page }) => {
  const c = structuredClone(seed);
  c.version = 4;
  for (const p of c.lab.people.list) delete p.country;
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
  await page.goto('dimolab/index.html');
  await expect(page.locator('.reach-box svg')).toBeVisible();
});

test('a Numbers block saved before figures could count still shows, and gets the choice', async ({ page }) => {
  const c = structuredClone(seed);
  c.version = 5;
  c.about.blocks = [{ id: 'blk-old1', type: 'numbers', heading: 'Old figures', figures: [{ value: '12', label: 'things' }] }];
  c.about.sectionOrder = [...(c.about.sectionOrder || []), 'blk-old1'];
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
  await page.goto('about.html');
  await expect(page.locator('#s-blk-old1 .blk-nv')).toHaveText('12');
});

test('a copy saved before the site words were editable gets every word back', async ({ page }) => {
  const c = oldCopy();
  c.settings.lists = { courses: 1 };
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
  await page.goto('contact.html');
  await expect(page.locator('.c-form .send')).toHaveText(seed.contact.page.words.sendLabel);
  await expect(page.locator('label[for="f-name"]')).toContainText(seed.contact.page.words.nameLabel);
  await page.locator('.topic').first().click();
  await expect(page.locator('.extra:not([hidden]) label').first()).toBeVisible();
  await page.goto('teaching.html');
  await expect(page.locator('.btn-more').first()).toContainText('Show all');
  await page.goto('about.html');
  await expect(page.locator('#rec-t0')).toHaveText(seed.about.recognitionTabs.honors);
});

test('the old Join step about a CV file changes, and his own wording stays', async ({ page }) => {
  const c = structuredClone(seed);
  c.version = 6;
  c.lab.join.steps[0].text = 'It takes about five minutes. Have a PDF of your CV ready.';
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
  await page.goto('dimolab/join.html');
  await expect(page.locator('main')).not.toContainText('Have a PDF of your CV ready');
  const mine = structuredClone(seed);
  mine.version = 6;
  mine.lab.join.steps[0].text = 'Saved step from the professor.';
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), mine);
  await page.goto('dimolab/join.html');
  await expect(page.locator('main')).toContainText('Saved step from the professor.');
});
