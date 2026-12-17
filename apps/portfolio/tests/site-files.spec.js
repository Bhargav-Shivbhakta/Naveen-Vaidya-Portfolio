// The Dashboard card that offers the website folder for RohanCP and says whether it is up to date.
import { test, expect } from '@playwright/test';
import { signIn } from './helpers.js';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

const release = (commit) => ({ body: `Ready to upload to public_html on RohanCP. Built from commit ${commit} on December 16, 2026.`, published_at: '2026-12-16T10:00:00Z', assets: [{ name: 'nvaidya-website.zip', updated_at: '2026-12-16T10:00:00Z' }] });

async function open(page, { rel, live }) {
  await signIn(page);
  await page.route('https://api.github.com/**', (r) => (rel ? r.fulfill({ json: rel }) : r.fulfill({ status: 404, json: {} })));
  await page.route('https://nvaidya.sdsu.edu/version.json', (r) => (live ? r.fulfill({ json: live, headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  await page.goto('admin/#/');
  await page.reload();
  return page.getByTestId('site-files-status');
}

test('says a newer version is ready, with a download link', async ({ page }) => {
  const status = await open(page, { rel: release('abc1234'), live: { commit: '0000000' } });
  await expect(status).toHaveText(/A newer version is ready, made on December 16, 2026/);
  await expect(page.getByRole('link', { name: 'Download website files' })).toHaveAttribute('href', /\/releases\/download\/website\/nvaidya-website\.zip$/);
});

test('says the site is up to date when the versions match', async ({ page }) => {
  const status = await open(page, { rel: release('abc1234'), live: { commit: 'abc1234' } });
  await expect(status).toHaveText('Your site at nvaidya.sdsu.edu is up to date.');
});

test('waits for the first download', async ({ page }) => {
  const status = await open(page, { rel: null, live: null });
  await expect(status).toContainText('still being made');
  await expect(page.locator('a.btn', { hasText: 'Download website files' })).toHaveAttribute('aria-disabled', 'true');
});
