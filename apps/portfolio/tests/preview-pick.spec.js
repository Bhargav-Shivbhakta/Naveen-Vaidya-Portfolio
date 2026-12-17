// Clicking in the live preview opens that part in the editor.
import { test, expect } from '@playwright/test';
import { signIn } from './helpers.js';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

const PAGES = ['home', 'about', 'teaching', 'news', 'contact', 'lab-home', 'lab-research', 'lab-publications', 'lab-people', 'lab-news', 'lab-join'];


test('clicking a number in the preview opens its section and the box with that number', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/teaching');
  const frame = page.frameLocator('.livep-frame');
  await frame.getByText('44', { exact: true }).first().click();
  await expect(page.locator('.pe-sec.on .n')).toContainText('Teaching in numbers');
  await expect(page.locator(':focus')).toHaveValue('44');
  await expect(page).toHaveURL(/admin\//);
});

test('links in the preview do not leave the editor', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/home');
  const frame = page.frameLocator('.livep-frame');
  const link = frame.locator('main a[href]').first();
  await link.click();
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(/admin\/#\/page\/home/);
  expect(await page.locator('.livep-frame').evaluate((f) => f.contentWindow.location.search)).toContain('preview=live');
});

test('clicking a paper in the preview opens it under Papers', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/lab-publications');
  const frame = page.frameLocator('.livep-frame');
  const title = frame.locator('.paper h3').last();
  const words = (await title.innerText()).trim();
  await title.click();
  await expect(page).toHaveURL(/#\/publications\?paper=\d+/);
  await expect(page.locator('.msg-layout')).toContainText(words.slice(0, 30));
});

test('clicking a course in a closed list opens that course with the cursor in it', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/teaching');
  await page.frameLocator('.livep-frame').getByText('Calculus for Biological Sciences').click();
  await expect(page.locator(':focus')).toHaveValue('Calculus for Biological Sciences');
});

test('a new Numbers block can count by itself, shows in the preview, and opens from a click there', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/about');
  await page.getByRole('button', { name: '+ Add a block' }).click();
  await page.locator('.blk-kind', { hasText: 'Numbers' }).click();
  await page.getByRole('textbox', { name: 'Heading' }).fill('Research so far');
  await page.locator('.item-toggle').first().click();
  await page.getByRole('textbox', { name: 'Label' }).first().fill('papers in journals');
  await page.getByLabel('Count it by itself?').first().selectOption('papers');
  await expect(page.locator('[data-count-note]').first()).toContainText(/Counts by itself: \d+ right now/);
  const frame = page.frameLocator('.livep-frame');
  const fig = frame.locator('.blk-nv').first();
  await expect(fig).toHaveText(/^\d+$/, { timeout: 10000 });
  // Pick another section, then click the block in the preview: the editor comes back to it.
  await page.locator('.pe-pick').first().click();
  await frame.getByText('papers in journals').click();
  await expect(page.locator('#pe-sec-h')).toHaveText('Research so far');
  await expect(page.locator(':focus')).toHaveValue('papers in journals');
});

test('clicks in the preview work before its photos finish loading', async ({ page }) => {
  // Slow photos, as on a slow connection: the page shows and can be clicked long before 'load'.
  await page.route(/\.(jpe?g|png|webp)(\?|$)/, async (r) => { await new Promise((res) => setTimeout(res, 4000)); await r.continue().catch(() => {}); });
  await signIn(page);
  await page.goto('admin/#/page/teaching');
  const frame = page.frameLocator('.livep-frame');
  await frame.getByText('44', { exact: true }).first().click();
  await expect(page.locator('.pe-sec.on .n')).toContainText('Teaching in numbers', { timeout: 3000 });
});
