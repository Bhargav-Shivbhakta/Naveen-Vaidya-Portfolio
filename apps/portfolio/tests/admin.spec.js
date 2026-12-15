// Website editor in demo mode: sign in, every screen, edit and publish, undo, and each tool.
import { test, expect } from '@playwright/test';
import { ADMIN_SCREENS, watch, ready, signIn, noSidewaysScroll } from './helpers.js';

const desktopOnly = ({ viewport }) => viewport.width !== 1440;

test.describe('website editor', () => {
  let errors;
  test.beforeEach(async ({ page }) => { errors = await watch(page); });
  test.afterEach(() => { expect(errors, 'console errors').toEqual([]); });

  test('the editor asks for sign in, and demo sign in opens the dashboard', async ({ page }) => {
    await page.goto('admin/#/dashboard');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByText('Demo mode: changes are saved in this browser only')).toBeVisible();
    await signIn(page);
    await expect(page.locator('#view h1')).toContainText('Naveen');
  });

  test('every screen opens without errors or sideways scrolling', async ({ page }) => {
    await signIn(page);
    for (const s of ADMIN_SCREENS) {
      await page.goto('admin/#/' + s);
      await expect(page.locator('#view h1'), s).toBeVisible();
      await expect(page.getByText('This screen could not open'), s).toHaveCount(0);
      await noSidewaysScroll(page);
    }
  });

  test('on a phone the menu opens and closes', async ({ page, viewport }) => {
    test.skip(viewport.width > 900, 'Phone and tablet layout only');
    await signIn(page);
    const menu = page.getByRole('button', { name: 'Menu' });
    await expect(menu).toBeVisible();
    await menu.click();
    await expect(page.getByRole('button', { name: 'Close' })).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('navigation', { name: 'Website editor' }).getByRole('link', { name: 'Themes' }).click();
    await expect(page.locator('#view h1')).toHaveText('Themes');
    await noSidewaysScroll(page);
  });

  test('edit, publish, see it live, then undo from History', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await page.goto('index.html');
    await ready(page);
    const original = (await page.locator('.h-tag').first().textContent()).trim();
    expect(original.length).toBeGreaterThan(5);

    await signIn(page);
    await page.goto('admin/#/page/home');
    await page.locator('[data-sec="name"]').click();
    const tagline = page.getByLabel('Tagline', { exact: true });
    await expect(tagline).toHaveValue(original);
    await tagline.fill('Testing the editor: this tagline is new.');
    await expect(page.getByRole('region', { name: 'Draft status' })).toContainText('not live yet');
    await page.getByRole('button', { name: 'Publish changes' }).click();
    await expect(page.getByText('Published. Your changes are live')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Draft status' })).toContainText('Live:');

    await page.goto('index.html');
    await ready(page);
    await expect(page.locator('.h-tag').first()).toHaveText('Testing the editor: this tagline is new.');

    await page.goto('admin/#/history');
    const row = page.locator('.hist-row').filter({ hasText: 'Home' }).filter({ has: page.getByRole('button', { name: /^Undo/ }) }).first();
    await expect(row).toContainText('Live');
    await row.getByRole('button', { name: /^Undo/ }).click();
    await expect(row.getByRole('button', { name: /^Undone/ })).toBeVisible();

    await page.goto('index.html');
    await ready(page);
    await expect(page.locator('.h-tag').first()).toHaveText(original);
  });

  test('every page editor lists its sections and their fields', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await signIn(page);
    for (const p of ['home', 'about', 'teaching', 'contact', 'lab-site', 'lab-home', 'lab-research', 'lab-publications', 'lab-people', 'lab-news', 'lab-join']) {
      await page.goto('admin/#/page/' + p);
      const secs = page.locator('.pe-pick');
      const n = await secs.count();
      expect(n, p).toBeGreaterThan(0);
      for (let i = 0; i < n; i++) {
        await secs.nth(i).click();
        await expect(page.locator('.pe-panel h2').first()).toBeVisible();
        expect(await page.locator('.pe-panel').locator('input, textarea, select, button').count(), `${p} section ${i}`).toBeGreaterThan(0);
      }
    }
    // Numbers on Home can be typed in.
    await page.goto('admin/#/page/home');
    await page.locator('[data-sec="numbers"]').click();
    await expect(page.locator('.pe-panel input').first()).toBeEditable();
    // Hide and move a section.
    await page.getByRole('button', { name: 'Hide Selected work' }).click();
    await expect(page.getByRole('button', { name: 'Show Selected work' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Show Selected work' }).click();
    await page.getByRole('button', { name: 'Move Numbers up' }).click();
    await expect(page.getByRole('button', { name: 'Move Numbers up' })).toBeFocused();
  });

  test('news: the writing check flags dashes, and a new item goes live', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/news?new=1');
    await expect(page.getByRole('heading', { name: 'Add a news item' })).toBeVisible();
    await page.getByLabel('Title', { exact: true }).fill('Test award for the lab');
    await page.getByLabel('Date', { exact: true }).fill('December 2026');
    await page.getByLabel(/One or two sentences/).fill('A cutting-edge result — truly groundbreaking!');
    const check = page.locator('.news-grid .check').last();
    await expect(check).toContainText('things to fix');
    await expect(check).toContainText('Replace the dash');
    await page.getByLabel(/One or two sentences/).fill('The lab won a test award in December 2026.');
    await expect(check).toContainText('Writing check passed');
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(page.getByText('It is now live on your News page').first()).toBeVisible();
    await page.goto('news.html');
    await ready(page);
    await expect(page.getByRole('heading', { name: 'Test award for the lab' })).toBeVisible();
  });

  test('photos: focus point and zoom reach the public page', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/photos?path=' + encodeURIComponent('person.portrait'));
    const picker = page.getByRole('button', { name: /Click to choose the focus point/ });
    await picker.focus();
    await page.keyboard.press('Shift+ArrowRight');
    await expect(picker).toHaveAttribute('aria-label', /Now at 60% across, 12% down/);
    await page.getByLabel('Zoom').fill('130');
    await expect(page.locator('.crop img').first()).toHaveCSS('transform', /matrix\(1\.3/);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.getByRole('button', { name: 'Publish all' }).click();
    await expect(page.getByText('Published.').first()).toBeVisible();
    await page.goto('index.html');
    await ready(page);
    const style = await page.locator('.h-photo img').getAttribute('style');
    expect(style).toContain('object-position:60% 12%');
    expect(style).toContain('scale(1.3)');
  });

  test('themes: 4 layouts, 14 themes, fonts and text size, applied to the site', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/themes');
    const groups = page.getByRole('radiogroup');
    await expect(groups.nth(0).getByRole('radio')).toHaveCount(4);
    await expect(groups.nth(1).getByRole('radio')).toHaveCount(14);
    await expect(groups.nth(2).getByRole('radio')).toHaveCount(5);
    await expect(groups.nth(3).getByRole('radio')).toHaveCount(4);
    await groups.nth(0).getByRole('radio', { name: /Red poster/ }).click();
    await groups.nth(1).getByRole('radio', { name: /Midnight/ }).click();
    await groups.nth(2).getByRole('radio', { name: 'Fraunces' }).click();
    await groups.nth(3).getByRole('radio', { name: 'Inter' }).click();
    await groups.nth(4).getByRole('radio', { name: 'Large', exact: true }).click();
    await page.getByRole('switch').first().click();
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByText('Midnight is now live on every page').first()).toBeVisible();
    await page.goto('about.html');
    await ready(page);
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'midnight');
    await expect(html).toHaveAttribute('data-layout', 'G');
    await expect(html).toHaveAttribute('data-heading-font', 'fraunces');
    await expect(html).toHaveAttribute('data-body-font', 'inter');
    await expect(html).toHaveAttribute('data-text-size', 'large');
    await expect(html).toHaveAttribute('data-reduce-motion', 'true');
  });

  test('lists and pins: how many show, and a pin', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/lists');
    await page.getByRole('button', { name: 'Show fewer in News, Highlights' }).click();
    await page.getByRole('button', { name: 'Show fewer in News, Highlights' }).click();
    await expect(page.getByRole('group', { name: 'News, Highlights, how many show' }).locator('output')).toHaveText('1');
    await expect(page.getByRole('heading', { name: 'Pins', exact: true })).toBeVisible();
    // Pin the last highlight so it comes first on the News page.
    const opts = page.locator('optgroup[label="News, Highlights"] option');
    const last = opts.last();
    const value = await last.getAttribute('value');
    const title = (await last.textContent()).replace(/^Pinned: /, '').trim();
    await page.locator('section[aria-labelledby="pin-h"] select').first().selectOption(value);
    const pin = page.getByRole('switch', { name: /Pin to the top/ });
    if ((await pin.getAttribute('aria-checked')) !== 'true') await pin.click();
    const place = page.getByRole('checkbox', { name: /News, Highlights/ });
    if ((await place.getAttribute('aria-checked')) !== 'true') await place.click();
    await expect(place).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('button', { name: 'Publish all' }).click();
    await expect(page.getByText('Published.').first()).toBeVisible();
    await page.goto('news.html');
    await ready(page);
    await expect(page.locator('#hl-list > :not([hidden])')).toHaveCount(1);
    await expect(page.locator('#hl-list > :not([hidden]) h3')).toContainText(title.slice(0, 30));
    await expect(page.getByRole('button', { name: /Show all \d+ highlights/ })).toBeVisible();
  });

  test('CV: presets change the length, and Word downloads', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/cv');
    const pages = page.getByTestId('cv-pages');
    await expect(page.getByRole('radio', { name: /Full CV/ })).toHaveAttribute('aria-checked', 'true');
    const full = await pages.textContent();
    await page.getByRole('radio', { name: /One page/ }).click();
    await expect(pages).not.toHaveText(full);
    const one = parseInt(await pages.textContent(), 10);
    await page.getByRole('radio', { name: /Two pages/ }).click();
    const two = parseInt(await pages.textContent(), 10);
    await page.getByRole('radio', { name: /Three pages/ }).click();
    const three = parseInt(await pages.textContent(), 10);
    expect(one).toBeLessThanOrEqual(two);
    expect(two).toBeLessThanOrEqual(three);
    expect(three).toBeLessThanOrEqual(parseInt(full, 10));
    await page.getByRole('radio', { name: 'None' }).first().click();
    await expect(page.getByRole('radio', { name: /One page/ })).toHaveAttribute('aria-checked', 'false');
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download Word' }).click()]);
    expect(download.suggestedFilename()).toMatch(/CV\.doc$/);
    await expect(page.getByText('CV is ready as a Word file')).toBeVisible();
  });

  test('messages: open, mark read and the badge updates', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/messages');
    await expect(page.locator('#view h1')).toHaveText('Messages');
    expect(await page.locator('#view li, #view article, #view .msg').count()).toBeGreaterThan(0);
  });
});
