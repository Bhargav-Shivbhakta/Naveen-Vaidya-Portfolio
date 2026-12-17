// The full CV in his own format: sections fill in from the website, and he can add lines and parts himself.
import { test, expect } from '@playwright/test';
import { signIn } from './helpers.js';
import seed from '../src/data/content.json' with { type: 'json' };
import { buildFullCvHtml } from '../src/admin/cv-full.js';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

test('the full CV holds his sections, every paper and page numbers, and leaves out empty sections', () => {
  const html = buildFullCvHtml(seed, {});
  for (const t of ['Education', 'Teaching/Research Positions', 'Refereed Journal Articles', 'Research Grants', 'Professional Presentation Experience']) expect(html).toContain('<h2>' + t);
  expect(html).not.toContain('<h2>Non-refereed Proceedings');
  expect(html).toContain('counter(pages)');
  const papers = seed.publications.filter((p) => p.title).length;
  expect((html.match(/<li>/g) || []).length).toBeGreaterThan(papers);
});

test('he adds a line to Other Talks and it shows in the CV, numbered', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/cv');
  await page.getByRole('radio', { name: /Full CV/ }).click();
  await page.locator('.item-toggle', { hasText: 'Professional Presentation Experience' }).click();
  await page.locator('.item-toggle', { hasText: 'Other Talks' }).click();
  const part = page.locator('.item', { has: page.locator('.item-toggle', { hasText: 'Other Talks' }) }).last();
  await part.getByRole('button', { name: '+ Add line' }).click();
  await part.getByRole('textbox', { name: 'The line, exactly as it should read in your CV' }).fill('2024. Contributed talk, SIAM Life Sciences, Portland, Oregon.');
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', { name: 'Read it in a new tab' }).click()]);
  await expect(popup.locator('h3', { hasText: 'B. Other Talks' })).toBeVisible();
  await expect(popup.locator('li', { hasText: 'Contributed talk, SIAM Life Sciences' })).toBeVisible();
});
