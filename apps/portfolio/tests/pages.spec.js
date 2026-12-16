// Every page at 1440, 768 and 390: no console errors, no sideways scrolling, no serious or critical axe issues.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAGES, ADMIN_SCREENS, watch, ready, signIn, noSidewaysScroll } from './helpers.js';

async function axe(page, label) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  const summary = bad.map((v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n    ')}`);
  expect(summary, `${label}: axe found serious or critical issues`).toEqual([]);
}

for (const p of PAGES) {
  test(`${p.name} works and is accessible`, async ({ page }) => {
    const errors = await watch(page);
    await page.goto(p.path);
    await ready(page);
    await expect(page.locator('h1').first()).toBeVisible();
    await noSidewaysScroll(page);
    await axe(page, p.name);
    // Open the phone menu where it shows, and check the page again.
    const menu = page.locator('.menu-btn:not(.menu-close)');
    if (await menu.isVisible()) {
      await menu.click();
      await expect(page.locator('#site-menu')).toBeVisible();
      await noSidewaysScroll(page);
      await page.keyboard.press('Escape');
    }
    const labMenu = page.locator('.lh .lh-menu-btn');
    if (await labMenu.isVisible()) {
      await labMenu.click();
      await expect(page.locator('#lab-menu')).toBeVisible();
      await expect(page.locator('#lab-menu .lh-close')).toBeFocused();
      await noSidewaysScroll(page);
      await page.keyboard.press('Escape');
      await expect(page.locator('#lab-menu')).toBeHidden();
      await expect(labMenu).toBeFocused();
    }
    expect(errors, 'console errors').toEqual([]);
  });
}

test('the home page fits in every layout and theme', async ({ page }) => {
  const errors = await watch(page);
  await page.goto('index.html');
  await ready(page);
  for (const [layout, theme] of [['1', 'sdsu-classic'], ['G', 'sdsu-red'], ['5', 'midnight'], ['6', 'ocean']]) {
    // The editor's Themes screen writes these settings; here they go straight into the demo copy.
    await page.evaluate(([l, t]) => {
      const raw = localStorage.getItem('nv-published');
      if (!raw) return;
      const c = JSON.parse(raw);
      c.settings = { ...c.settings, layout: l, theme: t };
      localStorage.setItem('nv-published', JSON.stringify(c));
    }, [layout, theme]);
    if (!(await page.evaluate(() => !!localStorage.getItem('nv-published')))) {
      // No demo copy yet: publish one through the editor once.
      await signIn(page);
      await page.goto('admin/#/themes');
      await page.getByRole('button', { name: 'Apply' }).click();
      await expect(page.getByText('is now live on every page').first()).toBeVisible();
      await page.evaluate(([l, t]) => {
        const c = JSON.parse(localStorage.getItem('nv-published'));
        c.settings = { ...c.settings, layout: l, theme: t };
        localStorage.setItem('nv-published', JSON.stringify(c));
      }, [layout, theme]);
    }
    await page.goto('index.html');
    await ready(page);
    await expect(page.locator('html')).toHaveAttribute('data-layout', layout);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await noSidewaysScroll(page);
    await axe(page, `Home, layout ${layout}, ${theme}`);
  }
  expect(errors, 'console errors').toEqual([]);
});

test('the website editor is accessible on every screen', async ({ page }) => {
  const errors = await watch(page);
  await page.goto('admin/');
  await ready(page);
  await axe(page, 'Sign in');
  await signIn(page);
  for (const s of ADMIN_SCREENS) {
    await page.goto('admin/#/' + s);
    await expect(page.locator('#view h1')).toBeVisible();
    await noSidewaysScroll(page);
    await axe(page, 'Editor, ' + s);
  }
  expect(errors, 'console errors').toEqual([]);
});
