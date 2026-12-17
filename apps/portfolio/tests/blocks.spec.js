// Blocks and the professor's own pages, used the way he would use them in the editor.
import { test, expect } from '@playwright/test';
import { watch, ready, signIn, noSidewaysScroll } from './helpers.js';
import { sample } from './block-sample.mjs';
import seed from '../src/data/content.json' with { type: 'json' };

const desktop = (info) => info.project.name === 'desktop';

test.describe('blocks', () => {
  let errors;
  test.beforeEach(async ({ page }) => { errors = await watch(page); });
  test.afterEach(() => { expect(errors, 'console errors').toEqual([]); });

  test('hide and move work on every personal page', async ({ page }, info) => {
    test.skip(!desktop(info), 'Runs once, on desktop');
    const c = structuredClone(seed);
    c.about.hidden = ['expertise'];
    c.about.sectionOrder = ['outside', 'career', 'recognition'];
    c.teaching.hidden = ['how'];
    c.news.hidden = ['press'];
    c.contact.page.hidden = ['online'];
    await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
    await page.goto('about.html');
    await ready(page);
    await expect(page.locator('#s-expertise')).toHaveCount(0);
    const ids = await page.locator('.about-main > section').evaluateAll((els) => els.map((e) => e.id));
    expect(ids.indexOf('s-outside')).toBeLessThan(ids.indexOf('s-career'));
    await expect(page.locator('.rail a[href="#s-expertise"]')).toHaveCount(0);
    await page.goto('teaching.html');
    await ready(page);
    await expect(page.locator('#s-how')).toHaveCount(0);
    await page.goto('news.html');
    await ready(page);
    await expect(page.locator('#s-press')).toHaveCount(0);
    await page.goto('contact.html');
    await ready(page);
    await expect(page.locator('.tiles')).toHaveCount(0);
  });

  test('every kind of block draws on both sites, empty ones stay out', async ({ page }) => {
    const c = structuredClone(seed);
    c.about.blocks = sample();
    c.lab.people.blocks = sample();
    await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
    for (const p of ['about.html', 'dimolab/people.html']) {
      await page.goto(p);
      await ready(page);
      await expect(page.locator('.blk')).toHaveCount(9);
      await expect(page.locator('#s-blk-ta')).toHaveCount(0);
      await expect(page.locator('main')).not.toContainText('undefined');
      await noSidewaysScroll(page);
    }
  });

  test('make a page, add blocks, publish, see it in the menu, then delete it', async ({ page }, info) => {
    test.skip(!desktop(info), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/pages');
    await page.getByLabel('Page title').fill('Outreach and schools');
    await page.getByRole('button', { name: 'Add the page' }).click();
    await expect(page).toHaveURL(/#\/page\/my-outreach-and-schools/);
    await expect(page.locator('#view h1')).toHaveText('Outreach and schools');

    // A text block
    await page.getByRole('button', { name: 'Text A heading and paragraphs' }).click();
    await page.getByRole('textbox', { name: 'Heading', exact: true }).fill('Talks for schools');
    await page.getByRole('textbox', { name: 'Paragraph' }).first().fill('We visit schools in San Diego to show how mathematics helps stop outbreaks.');
    // A cards block, then move it above the text
    await page.getByRole('button', { name: '+ Add a block' }).click();
    await page.getByRole('button', { name: /^Cards/ }).click();
    await page.getByRole('textbox', { name: 'Heading', exact: true }).fill('Ways to take part');
    await page.getByRole('group', { name: /^Cards/ }).getByRole('button', { name: /^Card 1, empty/ }).first().click();
    await page.getByRole('textbox', { name: 'Title', exact: true }).first().fill('Invite us');
    await page.getByRole('button', { name: 'Move Ways to take part up' }).click();
    await page.getByRole('button', { name: 'Publish changes' }).click();
    await expect(page.getByText('Published. Your changes are live')).toBeVisible();

    await page.goto('index.html');
    await ready(page);
    const link = page.locator('header .site-nav a', { hasText: 'Outreach and schools' });
    await expect(link).toBeVisible();
    await link.click();
    await ready(page);
    await expect(page.locator('main h1')).toHaveText('Outreach and schools');
    const order = await page.locator('main .blk h2').allTextContents();
    expect(order).toEqual(['Ways to take part', 'Talks for schools']);
    await expect(page.locator('main')).toContainText('We visit schools in San Diego');

    // Remove a block, then delete the page
    await page.goto('admin/#/page/my-outreach-and-schools');
    await page.locator('.pe-pick', { hasText: 'Talks for schools' }).click();
    await page.getByRole('button', { name: 'Remove this block' }).click();
    await page.getByRole('button', { name: 'Press again to remove this block' }).click();
    await expect(page.locator('.pe-pick', { hasText: 'Talks for schools' })).toHaveCount(0);
    await page.goto('admin/#/pages');
    await page.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('button', { name: 'Press again to delete' }).click();
    await expect(page.getByText('No pages yet')).toBeVisible();
    await page.getByRole('button', { name: 'Publish changes' }).click();
    await page.goto('index.html');
    await ready(page);
    await expect(page.locator('header .site-nav a', { hasText: 'Outreach and schools' })).toHaveCount(0);
  });

  test('add a block to a built-in DiMoLab page and hide it', async ({ page }, info) => {
    test.skip(!desktop(info), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/page/lab-research');
    await page.getByRole('button', { name: '+ Add a block' }).click();
    await page.getByRole('button', { name: /^Quote/ }).click();
    await page.getByRole('textbox', { name: 'Quote', exact: true }).fill('Models help us act before an outbreak grows.');
    await page.getByRole('button', { name: 'Publish changes' }).click();
    await expect(page.getByText('Published. Your changes are live')).toBeVisible();
    await page.goto('dimolab/research.html');
    await ready(page);
    await expect(page.locator('.blk-quote')).toContainText('Models help us act');
    await page.goto('admin/#/page/lab-research');
    await page.getByRole('button', { name: /^Hide Models help us act/ }).click();
    await page.getByRole('button', { name: 'Publish changes' }).click();
    await page.goto('dimolab/research.html');
    await ready(page);
    await expect(page.locator('.blk-quote')).toHaveCount(0);
  });
});
