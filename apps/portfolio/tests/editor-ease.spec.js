// The editor is easy for someone who rarely uses computers: moving in long lists, throwing away drafts,
// a tidy menu and a live preview that follows every change.
import { test, expect } from '@playwright/test';
import { signIn } from './helpers.js';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

async function everyone(page) {
  await signIn(page);
  await page.goto('admin/#/page/lab-people?section=list');
  await expect(page.locator('.list-find')).toBeVisible();
}

test('Move to puts a person after any other person in one step, and Undo puts them back', async ({ page }) => {
  await everyone(page);
  const names = await page.locator('.items > .item .ttl').allTextContents();
  await page.getByRole('button', { name: 'Move to: ' + names[0] }).click();
  await page.locator('.move-panel select').selectOption({ label: 'After ' + names[10] });
  await page.getByRole('button', { name: 'Move here' }).click();
  await expect(page.locator('.items > .item .ttl').nth(10)).toHaveText(names[0]);
  await expect(page.getByText(/Moved “.*” to place 11/)).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('.items > .item .ttl').first()).toHaveText(names[0]);
});

test('dragging by the handle moves a person', async ({ page }) => {
  await everyone(page);
  const names = await page.locator('.items > .item .ttl').allTextContents();
  const grip = await page.locator('.drag-grip').nth(1).boundingBox();
  const target = await page.locator('.items > .item').nth(4).boundingBox();
  await page.mouse.move(grip.x + 8, grip.y + 8);
  await page.mouse.down();
  await page.mouse.move(grip.x + 8, target.y + target.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(page.locator('.items > .item .ttl').nth(4)).toHaveText(names[1]);
});

test('Find in this list narrows a long list', async ({ page }) => {
  await everyone(page);
  const name = (await page.locator('.items > .item .ttl').nth(7).textContent()).trim();
  await page.locator('.list-find').fill(name.split(' ')[0]);
  await expect(page.locator('.items > .item:not([hidden])').first()).toContainText(name.split(' ')[0]);
  expect(await page.locator('.items > .item:not([hidden])').count()).toBeLessThan(5);
});

test('a draft change can be undone or all drafts thrown away from History', async ({ page }) => {
  await everyone(page);
  const names = await page.locator('.items > .item .ttl').allTextContents();
  await page.getByRole('button', { name: 'Move down: ' + names[0] }).click();
  await page.goto('admin/#/history');
  await page.getByRole('tab', { name: 'Drafts' }).click();
  await expect(page.getByRole('button', { name: /^Undo, not published/ }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Throw away all unpublished changes' }).click();
  await page.getByRole('button', { name: 'Yes, throw them away' }).click();
  await expect(page.getByText('Your unpublished changes are gone.')).toBeVisible();
  await page.goto('admin/#/page/lab-people?section=list');
  await expect(page.locator('.items > .item .ttl').first()).toHaveText(names[0]);
});

test('the menu folds into Personal website and DiMoLab website, and remembers it', async ({ page }) => {
  await signIn(page);
  const lab = page.getByRole('button', { name: 'DiMoLab website' });
  await expect(lab).toHaveAttribute('aria-expanded', 'true');
  await lab.click();
  await expect(page.getByRole('link', { name: 'Lab home' })).toBeHidden();
  await page.reload();
  await expect(page.getByRole('button', { name: 'DiMoLab website' })).toHaveAttribute('aria-expanded', 'false');
  await page.locator('.a-nav').getByRole('link', { name: 'About', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Personal website' })).toHaveAttribute('aria-expanded', 'true');
});

test('the live preview shows a change while he types, before publishing', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/home');
  const frame = page.frameLocator('.livep-frame');
  await expect(frame.locator('main')).toBeVisible();
  await page.locator('.pe-panel textarea').first().fill('Alt text written in the test');
  await expect(frame.locator('img[alt="Alt text written in the test"]')).toHaveCount(1, { timeout: 8000 });
  await page.getByRole('button', { name: 'Phone' }).click();
  await expect(page.locator('.livep-frame')).toHaveCSS('width', '390px');
  await page.getByLabel('Other screen to preview on').selectOption({ label: 'Folding phone, closed (cover screen), 280 wide' });
  await expect(page.locator('.livep-frame')).toHaveCSS('width', '280px');
  await page.getByLabel('Other screen to preview on').selectOption({ label: 'Two-screen phone, both screens (Surface Duo), 1114 wide' });
  await expect(page.locator('.livep-hinges span')).toHaveCount(1);
});

test('the photo library shows every picture, grouped by page, and finds one by name', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/photos');
  const thumbs = page.locator('.ph-lib .thumb');
  expect(await thumbs.count()).toBeGreaterThan(5);
  for (const box of await thumbs.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(box).toBeGreaterThan(60);
  await expect(page.locator('.ph-group').first()).toContainText('Home portrait');
  await page.getByLabel('Find a photo').fill('Olympe');
  await expect(page.locator('.ph-lib button')).toHaveCount(1);
});

test('no stray words on the CV screen, and a missing {n} is caught and can be put back', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/cv');
  await page.getByRole('radio', { name: /Full CV/ }).click();
  await expect(page.locator('#view')).not.toContainText('null');
  await page.goto('admin/#/page/lab-news?section=hero');
  const f = page.getByRole('textbox', { name: /Meet line/ });
  await f.fill('Meet the team.');
  await expect(page.locator('.token-warn')).toContainText('Keep {names}');
  await page.getByRole('button', { name: 'Put it back' }).click();
  await expect(f).toHaveValue(/\{names\}/);
  await expect(page.locator('.token-warn')).toBeHidden();
});

test('papers submitted counts by itself in the editor, as on the website', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/lab-research?section=hero');
  await expect(page.locator('.pe-panel')).not.toContainText('Nothing to count this from yet');
});

test('a number he typed shows what the lists count, and his number stays', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/home?section=numbers');
  const note = page.locator('.count-note').filter({ hasText: 'talks listed in News' });
  await expect(note).toContainText(/Counted from your lists: \d+ talks listed in News\. Visitors see the number you typed, 70\+\./);
  await page.goto('admin/#/page/news?section=talks');
  await expect(page.locator('.count-note').first()).toContainText(/Counted from your list: \d+ talks listed below\. Visitors see the number you typed, 70\+\./);
});
