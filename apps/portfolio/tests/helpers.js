// Shared helpers for the Playwright tests.
import { expect } from '@playwright/test';

/** Public pages, relative to the site base. */
export const PAGES = [
  { path: 'index.html', name: 'Home' },
  { path: 'about.html', name: 'About' },
  { path: 'teaching.html', name: 'Teaching' },
  { path: 'news.html', name: 'News' },
  { path: 'contact.html', name: 'Contact' },
  { path: 'dimolab/index.html', name: 'DiMoLab lab' },
  { path: 'dimolab/research.html', name: 'DiMoLab research' },
  { path: 'dimolab/publications.html', name: 'DiMoLab publications' },
  { path: 'dimolab/people.html', name: 'DiMoLab people' },
  { path: 'dimolab/news.html', name: 'DiMoLab news' },
  { path: 'dimolab/join.html', name: 'DiMoLab join' },
  { path: '404.html', name: 'Page not found' },
];

/** Admin screens (hash routes) that need a signed in owner. */
export const ADMIN_SCREENS = ['dashboard', 'messages', 'page/home', 'page/about', 'page/teaching', 'news', 'page/contact', 'page/lab-home', 'page/lab-research', 'page/lab-publications', 'page/lab-people', 'page/lab-news', 'page/lab-join', 'page/lab-site', 'join-requests', 'publications', 'photos', 'cv', 'history', 'themes', 'lists', 'page/site-words', 'pages'];

/**
 * Serve Google Fonts as empty files (they are blocked on this machine), and record console errors.
 * Returns the list of errors, which fills while the page runs.
 */
export async function watch(page) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** Wait until the page script has drawn the main content. */
export async function ready(page) {
  await page.waitForFunction(() => document.querySelector('#main')?.children.length > 0 || document.querySelector('#app')?.children.length > 0);
  await page.waitForLoadState('networkidle');
}

/** Sign in to the editor in demo mode. */
export async function signIn(page) {
  // The Dashboard asks GitHub and nvaidya.sdsu.edu which website version is newest. Tests stay offline.
  await page.route('https://api.github.com/**', (r) => r.fulfill({ json: { body: '', assets: [] } }));
  await page.route('https://nvaidya.sdsu.edu/version.json', (r) => r.fulfill({ json: { commit: 'local' } }));
  await page.goto('admin/');
  await page.getByLabel('Email').fill('nvaidya@sdsu.edu');
  await page.getByLabel('Password').fill('DiMoLab2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Good (morning|afternoon|evening)|Welcome back/);
  await page.goto('admin/#/dashboard');
  await expect(page.locator('#view h1')).toBeVisible();
}

export async function noSidewaysScroll(page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, 'page scrolls sideways by ' + extra + 'px').toBeLessThanOrEqual(0);
}
