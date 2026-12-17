// Checks for the problems found in the December 2026 review of every page and editor screen.
import { test, expect } from '@playwright/test';
import { watch, ready, signIn } from './helpers.js';
import seed from '../src/data/content.json' with { type: 'json' };

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

const withCopy = async (page, change) => {
  const c = structuredClone(seed);
  change(c);
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
};

test('alumni marked as alumni show on People, whatever their end year', async ({ page }) => {
  await watch(page);
  await page.goto('dimolab/people.html');
  await ready(page);
  for (const name of seed.lab.people.list.filter((p) => p.group === 'alum').map((p) => p.name).slice(0, 5)) {
    await expect(page.locator('main')).toContainText(name);
  }
});

test('Contact has the same footer as every other page', async ({ page }) => {
  await watch(page);
  await page.goto('contact.html');
  await ready(page);
  await expect(page.locator('footer.site-footer')).toHaveCount(1);
});

test('the Contact form words and extra questions come from the editor', async ({ page }) => {
  await withCopy(page, (c) => {
    c.contact.page.words.sendLabel = 'Send it';
    c.contact.page.words.nameLabel = 'Your name';
    const first = c.contact.page.topics[0].id;
    c.contact.page.extras[first] = { title: 'One more thing', fields: [{ k: 'x"><img', label: 'Saved question' }] };
  });
  const errors = await watch(page);
  await page.goto('contact.html');
  await ready(page);
  await expect(page.locator('.c-form .send')).toHaveText('Send it');
  await expect(page.locator('label[for="f-name"]')).toContainText('Your name');
  await page.locator('.topic').first().click();
  await expect(page.locator('.extra:not([hidden])')).toContainText('Saved question');
  await expect(page.locator('.extra img')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Show all buttons and the side menu heading use his words', async ({ page }) => {
  await withCopy(page, (c) => {
    c.settings.lists = { ...c.settings.lists, honors: 1, courses: 1 };
    c.settings.words.showAllHonors = 'Every honor ({n})';
    c.settings.words.showAllCourses = 'Every course ({n})';
    c.settings.words.onThisPage = 'Jump to';
  });
  await page.goto('about.html');
  await ready(page);
  await expect(page.locator('.btn-more').first()).toContainText(`Every honor (${seed.about.honors.length})`);
  await expect(page.locator('.rail-h')).toHaveText('Jump to');
  await page.goto('teaching.html');
  await ready(page);
  await expect(page.locator('.btn-more').first()).toContainText('Every course (');
});

test('a course with no code still has a row header', async ({ page }) => {
  await withCopy(page, (c) => { c.teaching.courses[0].code = ''; });
  await page.goto('teaching.html');
  await ready(page);
  const row = page.locator('.course-table tbody tr').first();
  await expect(row.locator('th')).toHaveText(seed.teaching.courses[0].title);
});

test('names like SARS-CoV-2 stay on one line in paper titles', async ({ page }) => {
  await page.goto('dimolab/publications.html');
  await ready(page);
  await page.fill('#pb-q', 'ferrets');
  await expect(page.locator('.paper h3 .nw', { hasText: 'SARS-CoV-2' }).first()).toBeVisible();
});

test('papers in the last research area show their area name', async ({ page }) => {
  const area = seed.lab.areas.find((a) => a.id === 'more');
  test.skip(!area, 'No catch-all area');
  await page.goto('dimolab/publications.html');
  await ready(page);
  await expect(page.locator('main')).toContainText(area.name);
});

test('the Join panel on People asks once', async ({ page }) => {
  await page.goto('dimolab/people.html');
  await ready(page);
  const panel = page.locator('#s-join');
  await expect(panel.getByRole('link', { name: seed.lab.people.join.buttonLabel })).toHaveCount(1);
  const dup = seed.lab.people.join.paths.find((p) => p.href === seed.lab.people.join.buttonHref);
  if (dup) await expect(panel.getByRole('link', { name: dup.label, exact: true })).toHaveCount(0);
});

test('the page-not-found words can be changed', async ({ page }) => {
  await withCopy(page, (c) => { c.settings.words.notFoundTitle = 'Nothing here'; });
  await page.goto('page.html?p=no-such-page');
  await ready(page);
  await expect(page.locator('main h1')).toHaveText('Nothing here');
});

test('the editor has Words on buttons, and logos ask for no description', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/site-words');
  await expect(page.locator('#view h1')).toHaveText('Words on buttons and labels');
  await expect(page.getByLabel('CV button at the top')).toHaveValue(seed.settings.words.downloadCv);
  await page.goto('admin/#/page/contact?section=university');
  await expect(page.locator('#view')).not.toContainText('Add a short description before this photo goes live');
});

test('a photo can be removed and comes back with Undo; a person without one shows initials', async ({ page }) => {
  const who = seed.lab.people.list.find((p) => p.photo?.src && !p.end && p.group !== 'alum');
  await signIn(page);
  await page.goto('admin/#/page/lab-people?section=list');
  await page.locator('#view').getByText(who.name).first().click();
  const field = page.locator('.photo-field').filter({ visible: true }).first();
  await field.getByRole('button', { name: 'Remove photo' }).click();
  const ini = who.name.split(/[\s.]+/).filter(Boolean);
  await expect(field.locator('.ph-ini')).toHaveText(ini[0][0] + ini.at(-1)[0]);
  await expect(field).toContainText('visitors see these initials');
  await page.locator('.toast').getByRole('button', { name: 'Undo' }).click();
  await expect(field.locator('img')).toHaveCount(1);
  await expect(field.getByRole('button', { name: 'Remove photo' })).toBeVisible();
});

test('Publications and Join the lab take his own sections, and their optional parts hide', async ({ page }) => {
  await withCopy(page, (c) => {
    const blk = { id: 'blk-own1', type: 'text', heading: 'A section of his own', paragraphs: ['Words he added himself.'] };
    c.lab.publications.blocks = [blk];
    c.lab.publications.hidden = ['submitted'];
    c.lab.join.blocks = [{ ...blk, id: 'blk-own2' }];
    c.lab.join.hidden = ['intro'];
  });
  const errors = await watch(page);
  await page.goto('dimolab/publications.html');
  await ready(page);
  await expect(page.locator('.lab-own')).toContainText('A section of his own');
  await expect(page.locator('#y-submitted')).toHaveCount(0);
  await page.goto('dimolab/join.html');
  await ready(page);
  await expect(page.locator('.jn-intro')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('#jform')).toBeVisible();
  await expect(page.locator('.lab-own')).toContainText('A section of his own');
  expect(errors).toEqual([]);
});

test('the editor offers Add a section on Publications and Join the lab', async ({ page }) => {
  await signIn(page);
  for (const id of ['lab-publications', 'lab-join']) {
    await page.goto(`admin/#/page/${id}`);
    await expect(page.locator('#view')).toContainText(/Add a section|Add a block/);
  }
});

test('every saved change offers Undo for a few seconds', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/site-words');
  const box = page.getByLabel('CV button at the top');
  await box.fill('My CV');
  const t = page.locator('.toast', { hasText: 'Saved as a draft' });
  await expect(t).toBeVisible();
  await t.getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('.toast', { hasText: 'Undone' })).toBeVisible();
  await expect(page.getByLabel('CV button at the top')).toHaveValue(seed.settings.words.downloadCv);
});
