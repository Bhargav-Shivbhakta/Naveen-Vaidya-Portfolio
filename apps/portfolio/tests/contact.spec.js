// Contact form: validation messages, topic fields, sending, and the message arriving in the editor.
import { test, expect } from '@playwright/test';
import { watch, ready, signIn } from './helpers.js';

test.describe('contact form', () => {
  test.beforeEach(async ({ page }) => {
    await watch(page);
    await page.goto('contact.html');
    await ready(page);
  });

  test('an empty form shows every error and focuses the first one', async ({ page }) => {
    await page.getByRole('button', { name: 'Send message' }).click();
    for (const msg of ['Choose what your message is about.', 'Enter your name.', 'Enter an email address like name@university.edu.', 'Add a short subject.', 'Please write a little more so I can give you a proper reply.', 'Please tick the box so I can keep your message.']) {
      await expect(page.getByText(msg)).toBeVisible();
    }
    await expect(page.locator('input[name="topic"]').first()).toBeFocused();
    await expect(page.getByLabel(/Full name/)).toHaveAttribute('aria-invalid', 'true');
  });

  test('a bad email and a short message are caught, and errors clear when fixed', async ({ page }) => {
    await page.locator('label.topic').first().click();
    await page.getByLabel(/Full name/).fill('Test Visitor');
    await page.getByLabel(/^Email/).fill('not an email');
    await page.getByLabel(/^Subject/).fill('Hello');
    await page.getByLabel(/^Message/).fill('Too short');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Enter an email address like name@university.edu.')).toBeVisible();
    await expect(page.getByText('Please write a little more so I can give you a proper reply.')).toBeVisible();
    await expect(page.getByText('Enter your name.')).toBeHidden();
    await expect(page.getByLabel(/^Email/)).toBeFocused();
    await page.getByLabel(/^Email/).fill('visitor@example.edu');
    await expect(page.getByText('Enter an email address like name@university.edu.')).toBeHidden();
  });

  test('each topic shows its own extra fields', async ({ page }) => {
    const topics = page.locator('label.topic');
    const n = await topics.count();
    expect(n).toBeGreaterThan(1);
    for (let i = 0; i < n; i++) {
      await topics.nth(i).click();
      const value = await topics.nth(i).locator('input').getAttribute('value');
      const extra = page.locator(`.extra[data-topic="${value}"]`);
      if (await extra.count()) await expect(extra).toBeVisible();
      await expect(page.locator('.extra:not([hidden])')).toHaveCount(await extra.count());
    }
  });

  test('a valid message is sent, confirmed and shows in the editor inbox', async ({ page }) => {
    await page.locator('label.topic').first().click();
    await page.getByLabel(/Full name/).fill('Test Visitor');
    await page.getByLabel(/^Email/).fill('visitor@example.edu');
    await page.getByLabel(/^Subject/).fill('Playwright test message');
    await page.getByLabel(/^Message/).fill('This is a test message long enough to pass the check.');
    await expect(page.locator('.count .n')).toHaveText(String('This is a test message long enough to pass the check.'.length));
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible();
    await expect(page.locator('.sent-text')).toContainText('Thank you, Test.');
    await expect(page.locator('.sent-text')).toContainText('visitor@example.edu');

    await page.getByRole('button', { name: 'Send another message' }).click();
    await expect(page.getByLabel(/Full name/)).toHaveValue('Test Visitor');
    await expect(page.getByLabel(/^Subject/)).toHaveValue('');

    // A second message right away waits a few minutes.
    await page.locator('label.topic').first().click();
    await page.getByLabel(/^Subject/).fill('Second message');
    await page.getByLabel(/^Message/).fill('This is a second message that is long enough to pass.');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('.send-err')).toContainText('Please wait');

    await signIn(page);
    await page.goto('admin/#/messages');
    await expect(page.locator('#view')).toContainText('Playwright test message');
  });

  test('spam rules: too many links, and the hidden field', async ({ page }) => {
    await page.locator('label.topic').first().click();
    await page.getByLabel(/Full name/).fill('Link Sender');
    await page.getByLabel(/^Email/).fill('links@example.com');
    await page.getByLabel(/^Subject/).fill('Offer');
    await page.getByLabel(/^Message/).fill('Visit https://a.example https://b.example https://c.example https://d.example today.');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Please keep it to 3 web links or fewer.')).toBeVisible();
    await page.getByLabel(/^Message/).fill('A message that a program wrote, long enough to pass the checks.');
    await page.locator('input[name="website"]').evaluate((el) => { el.value = 'filled'; });
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('nv-messages') || '[]').some((m) => m.name === 'Link Sender'))).toBe(false);
  });
});
