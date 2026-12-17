// DiMoLab pages: the parts that work by themselves, the smart search, the Join form, and the admin editors behind them.
import { test, expect } from '@playwright/test';
import { watch, ready, signIn } from './helpers.js';

const desktopOnly = ({ viewport }) => viewport.width !== 1440;

test.describe('DiMoLab', () => {
  let errors;
  test.beforeEach(async ({ page }) => { errors = await watch(page); });
  test.afterEach(() => { expect(errors, 'console errors').toEqual([]); });

  test('research: one dot per paper, numbers count themselves, areas link to their papers', async ({ page }) => {
    await page.goto('dimolab/research.html');
    await ready(page);
    const dots = await page.locator('.chart-card circle.pd').count();
    const papers = Number(await page.locator('.nums .v').first().textContent());
    expect(dots).toBe(papers);
    expect(papers).toBeGreaterThan(50);
    await expect(page.locator('.nums .l').first()).toHaveText(/papers since \d{4}/);
    await expect(page.locator('.nums')).toContainText(/\$\d+K/);
    await expect(page.locator('.chart-card .ct')).toHaveText(/^\d+ years of papers$/);
    await page.locator('.legend button').first().click();
    await expect(page.locator('.chart-card')).toHaveAttribute('data-hl', 'hiv');
    // The removed sections stay removed.
    await expect(page.locator('#s-how, #s-models, .cycle')).toHaveCount(0);
    // Every area count matches the Publications search its link opens.
    const first = page.locator('#s-areas a.ra-a').first();
    const shown = Number((await first.locator('.ra-c').textContent()).match(/\d+/)[0]);
    await first.click();
    await expect(page).toHaveURL(/publications\.html\?q=/);
    await ready(page);
    await expect(page.locator('.paper')).toHaveCount(shown);
    // Projects stay hidden until there is one, and so does their side menu link.
    await expect(page.locator('#s-projects')).toHaveCount(0);
    await expect(page.locator('.lab-rail a[href="#s-projects"]')).toHaveCount(0);
  });

  test('publications: synonyms, close spellings, highlights, filters and BibTeX', async ({ page }) => {
    await page.goto('dimolab/publications.html');
    await ready(page);
    const count = page.locator('#pb-count');
    await expect(count).toHaveText(/Showing all \d+ papers/);
    await page.fill('#pb-q', 'coronavirus');
    await expect(page.locator('#pb-also')).toContainText('Also searched');
    await expect(page.locator('.paper').first()).toBeVisible();
    await page.fill('#pb-q', 'maleria');
    await expect(page.locator('#pb-also')).toContainText('close spellings');
    await expect(page.locator('.paper mark').first()).toBeVisible();
    await page.fill('#pb-q', 'zzzz qqqq');
    await expect(page.locator('.pb-none')).toBeVisible();
    await page.getByRole('button', { name: 'Show all papers' }).click();
    await expect(count).toHaveText(/Showing all/);
    await page.locator('.chip2[data-f="covid"]').click();
    await expect(count).toHaveText(/Showing \d+ of/);
    await expect(page).toHaveURL(/#covid$/);
    const download = page.waitForEvent('download');
    await page.locator('#pb-bib').click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/\.bib$/);
    const text = await (await file.createReadStream()).toArray().then((b) => Buffer.concat(b).toString());
    expect(text).toMatch(/@article\{/);
    // Jump to year lists only the years that are shown.
    await expect(page.locator('#pb-years a:not(.wide)').first()).toHaveText(/\d{4}/);
  });

  test('people: faces jump to their card, counts match the cards', async ({ page }) => {
    await page.goto('dimolab/people.html');
    await ready(page);
    const faces = await page.locator('.faces .face').count();
    const total = Number(await page.locator('.pp-count .v').textContent());
    expect(faces).toBe(total);
    expect(await page.locator('#s-members .mcard').count()).toBe(total - 1);
    const face = page.locator('.faces .face').nth(2);
    const target = (await face.getAttribute('href')).slice(1);
    await face.click();
    await expect(page).toHaveURL(new RegExp('#' + target + '$'));
    await expect(page.locator('#' + target)).toBeInViewport();
    expect(await page.locator('#s-alumni .alum li').count()).toBeGreaterThan(10);
    expect(await page.locator('#s-went .went').count()).toBeGreaterThan(0);
  });

  test('news: a featured story, sections by kind and an honor roll', async ({ page }) => {
    await page.goto('dimolab/news.html');
    await ready(page);
    await expect(page.locator('.nw-feat .story.big h2')).toBeVisible();
    for (const id of ['s-awards', 's-milestones', 's-papers']) await expect(page.locator('#' + id)).toBeVisible();
    await expect(page.locator('#honor-roll')).toBeVisible();
    await expect(page.locator('#s-papers .story').first()).toContainText(/new papers? in \d{4}|paper in \d{4}/i);
    const jump = page.locator('.side-item').first();
    const id = (await jump.getAttribute('href')).slice(1);
    await expect(page.locator('#' + id)).toHaveCount(1);
  });

  test('join: rules, SDSU email for undergraduates, thank you, and one request per email', async ({ page }) => {
    await page.goto('dimolab/join.html');
    await ready(page);
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.locator('#jsum')).toBeFocused();
    await expect(page.locator('#jsum-t')).toHaveText(/things need fixing/);
    await page.getByRole('radio', { name: /Undergraduate/ }).click();
    await page.getByLabel(/Full name/).fill('Test Student');
    await page.locator('#email').fill('test.student@gmail.com');
    await page.locator('#major').fill('Applied Mathematics');
    await page.locator('#level').selectOption({ index: 1 });
    await page.locator('#hours').selectOption({ index: 1 });
    await page.locator('#start').selectOption({ index: 1 });
    await page.locator('input[name="areas"]').first().check();
    await page.locator('#why').fill('I want to learn how models of disease are built and tested against real data, and I am curious how dengue spreads with the seasons in Nepal and in San Diego.');
    await page.locator('#consent').check();
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.locator('#email-err')).toContainText('sdsu.edu');
    await page.locator('#email').fill('tstudent@sdsu.edu');
    // There is no file upload. A CV is shared as a link.
    await expect(page.locator('input[type="file"]')).toHaveCount(0);
    // Too many web links in the answer are refused.
    const why = await page.locator('#why').inputValue();
    await page.locator('#why').fill(why + ' https://a.example https://b.example https://c.example https://d.example');
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.locator('#why-err')).toContainText('web links');
    await page.locator('#why').fill(why);
    await page.locator('#link').fill('https://example.edu/tstudent-cv.pdf');
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.locator('#jdone h2')).toHaveText('Thank you, Test.');
    await expect(page.locator('#jdone')).toBeFocused();
    // The same browser, and the same email, cannot send again within the days he set.
    await page.getByRole('button', { name: 'Send another request' }).click();
    await ready(page);
    await page.getByRole('radio', { name: /Undergraduate/ }).click();
    await page.getByLabel(/Full name/).fill('Test Student');
    await page.locator('#email').fill('tstudent@sdsu.edu');
    await page.locator('#major').fill('Applied Mathematics');
    await page.locator('#level').selectOption({ index: 1 });
    await page.locator('#hours').selectOption({ index: 1 });
    await page.locator('#start').selectOption({ index: 1 });
    await page.locator('input[name="areas"]').last().check();
    await page.locator('#why').fill('x'.repeat(200));
    await page.locator('#consent').check();
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.locator('#send-err')).toContainText('recent request from this browser');
    await page.evaluate(() => localStorage.removeItem('nv-sent-join'));
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.locator('#send-err')).toContainText('recent request from this email');
  });

  test('join: a program that fills the hidden field gets a thank you but nothing is sent', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await page.goto('dimolab/join.html#phd');
    await ready(page);
    await page.getByLabel(/Full name/).fill('Spam Program');
    await page.locator('#email').fill('spam@example.com');
    await page.locator('#major').fill('Spam');
    await page.locator('#level').selectOption({ index: 1 });
    await page.locator('#hours').selectOption({ index: 1 });
    await page.locator('#start').selectOption({ index: 1 });
    await page.locator('input[name="areas"]').first().check();
    await page.locator('#why').fill('z'.repeat(200));
    await page.locator('#consent').check();
    await page.locator('input[name="website"]').evaluate((el) => { el.value = 'http://spam.example'; });
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.locator('#jdone')).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('nv-joins') || '[]').some((r) => r.name === 'Spam Program'))).toBe(false);
  });

  test('join: a PhD request with a CV link lands in the Join requests inbox', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await page.goto('dimolab/join.html#phd');
    await ready(page);
    await expect(page.getByRole('radio', { name: /PhD student/ })).toHaveAttribute('aria-checked', 'true');
    await page.getByLabel(/Full name/).fill('Pat Applicant');
    await page.locator('#email').fill('pat@example.edu');
    await page.locator('#major').fill('Computational Science');
    await page.locator('#level').selectOption({ index: 2 });
    await page.locator('#hours').selectOption({ index: 3 });
    await page.locator('#start').selectOption({ index: 3 });
    await page.locator('input[name="areas"]').nth(1).check();
    await page.locator('#why').fill('y'.repeat(180));
    await page.locator('#consent').check();
    await page.locator('#link').fill('https://example.edu/pat-cv.pdf');
    await page.getByRole('button', { name: 'Send my request' }).click();
    await expect(page.locator('#jdone .phd')).toBeVisible();

    await signIn(page);
    await page.goto('admin/#/join-requests');
    await page.getByRole('button', { name: /Pat Applicant/ }).click();
    await expect(page.locator('#jr-name')).toHaveText('Pat Applicant');
    await expect(page.getByRole('link', { name: 'https://example.edu/pat-cv.pdf' })).toHaveAttribute('rel', /noopener/);
    await expect(page.getByRole('button', { name: 'Download CV' })).toHaveCount(0);
    await page.getByLabel('Status', { exact: true }).selectOption('replied');
    await expect(page.getByText('Status saved.')).toBeVisible();
  });

  test('admin: an end date moves a member to alumni, and a PDF shows Download PDF', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await signIn(page);
    await page.goto('admin/#/page/lab-people');
    await page.locator('[data-sec="list"]').click();
    // Her first record is the current PhD. The others are her finished degrees.
    await page.locator('.item-toggle').filter({ hasText: 'Audrey Oliver' }).first().click();
    const item = page.locator('.item').filter({ has: page.locator('.item-toggle[aria-expanded="true"]') });
    await expect(item.getByLabel('Group', { exact: true })).toHaveValue('phd');
    await item.getByLabel('End date', { exact: true }).fill('2020-05');
    await page.getByRole('button', { name: 'Publish changes' }).click();
    await expect(page.getByText('Published. Your changes are live')).toBeVisible();
    await page.goto('dimolab/people.html');
    await ready(page);
    await expect(page.locator('#s-alumni #m-audrey-oliver')).toHaveCount(1);
    await expect(page.locator('#s-members #m-audrey-oliver')).toHaveCount(0);

    await page.goto('admin/#/publications');
    await page.locator('.row-btn').first().click();
    await page.getByLabel('PDF of the paper').fill('https://example.org/paper.pdf');
    await page.getByRole('button', { name: 'Publish papers' }).click();
    await expect(page.getByText(/Published/).first()).toBeVisible();
    await page.goto('dimolab/publications.html');
    await ready(page);
    await expect(page.getByRole('link', { name: /^Download PDF/ }).first()).toHaveAttribute('href', 'https://example.org/paper.pdf');
  });

  test('admin: Check for new papers lists what Crossref has that the site does not', async ({ page }) => {
    test.skip(desktopOnly({ viewport: page.viewportSize() }), 'Runs once, on desktop');
    await page.route(/api\.crossref\.org\/works\?/, (route) => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ message: { items: [
        { DOI: '10.9999/test.new.paper', title: ['A brand new test paper on measles'], author: [{ given: 'Naveen K.', family: 'Vaidya' }], issued: { 'date-parts': [[2026, 11]] }, 'container-title': ['Test Journal'], volume: '1', page: '1-10' },
        { DOI: 'x', title: ['Spatiotemporal dynamics of HIV in the brain: perspective of mathematical modeling for its control via antiretroviral therapy'], author: [], issued: { 'date-parts': [[2026]] } },
      ] } }),
    }));
    await signIn(page);
    await page.goto('admin/#/publications');
    await page.getByRole('button', { name: 'Check for new papers' }).click();
    const box = page.locator('section[aria-labelledby="pub-new-h"]');
    await expect(box).toContainText('One paper is on Crossref but not on your site');
    await expect(box).toContainText('A brand new test paper on measles');
    await box.getByRole('button', { name: 'Add this paper' }).click();
    await expect(box).toContainText('Added: A brand new test paper on measles');
  });
});
