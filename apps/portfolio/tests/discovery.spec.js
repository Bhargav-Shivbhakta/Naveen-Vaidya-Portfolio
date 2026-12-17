// Files for search engines and AI tools: they exist, match the content and list every page.
import { test, expect } from '@playwright/test';
import { PAGES } from './helpers.js';
import seed from '../src/data/content.json' with { type: 'json' };

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

test('llms.txt and llms-full.txt describe him, his terms and every paper', async ({ request }) => {
  const short = await (await request.get('llms.txt')).text();
  expect(short).toMatch(/^# Dr\. Naveen K\. Vaidya/);
  for (const term of seed.terms) expect(short).toContain(term.term);
  const full = await (await request.get('llms-full.txt')).text();
  for (const term of seed.terms) expect(full).toContain(term.name);
  const withTitle = seed.publications.filter((p) => p.title);
  for (const p of withTitle) expect(full).toContain(p.title.replace(/\s+/g, ' ').trim());
  for (const p of seed.submitted) expect(full).toContain(p.title);
  expect(full).not.toMatch(/undefined|\[object Object\]/);
});

test('sitemap lists every public page, robots keeps the editor out', async ({ request }) => {
  const map = await (await request.get('sitemap.xml')).text();
  for (const p of PAGES.filter((x) => x.path !== '404.html')) expect(map).toContain(p.path);
  const robots = await (await request.get('robots.txt')).text();
  expect(robots).toMatch(/Disallow: .*\/admin\//);
  expect(robots).toMatch(/Sitemap: https:\/\//);
});

test('pages carry valid schema.org data', async ({ request }) => {
  for (const [path, type] of [['index.html', 'WebPage'], ['about.html', 'ProfilePage'], ['dimolab/index.html', 'ResearchOrganization'], ['dimolab/research.html', 'DefinedTermSet'], ['dimolab/publications.html', 'ItemList']]) {
    const html = await (await request.get(path)).text();
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    expect(blocks.flatMap((b) => b['@graph'].map((g) => g['@type'])), path).toContain(type);
  }
  const admin = await (await request.get('admin/')).text();
  expect(admin).not.toContain('application/ld+json');
});

test('this copy names nvaidya.sdsu.edu as the official address and stays out of search results', async ({ request }) => {
  for (const path of ['index.html', 'dimolab/research.html']) {
    const html = await (await request.get(path)).text();
    expect(html).toContain(`<link rel="canonical" href="https://nvaidya.sdsu.edu/${path}">`);
    expect(html).toContain('<meta name="robots" content="noindex">');
  }
  const map = await (await request.get('sitemap.xml')).text();
  expect(map).toContain('<loc>https://nvaidya.sdsu.edu/');
});
