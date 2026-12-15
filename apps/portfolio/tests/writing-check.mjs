// npm run check:writing
// Opens every public page of the built site and checks the words a visitor can read
// (including text in tabs and "Show all" lists) against docs/content/writing-rules.md.
// Portfolio pages must pass. DiMoLab pages are reported but do not fail the check.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { build, preview } from 'vite';
import { chromium } from '@playwright/test';
import { checkText } from '../src/lib/writing-check.js';

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html', 'about.html', 'teaching.html', 'news.html', 'contact.html', '404.html'];
const REPORT_ONLY = ['dimolab/index.html', 'dimolab/research.html', 'dimolab/publications.html', 'dimolab/people.html', 'dimolab/news.html', 'dimolab/join.html'];

// Published titles and quoted names keep their own spelling and punctuation.
const VERBATIM = '[data-verbatim], cite, .pub-title, .paper-title, .v-t, .v-c, .f-profiles';

if (!existsSync(resolve(appDir, 'dist/index.html'))) await build({ root: appDir, logLevel: 'warn' });
const server = await preview({ root: appDir, logLevel: 'warn', preview: { port: 4174, strictPort: false } });
const base = server.resolvedUrls.local[0];

const executablePath = process.env.CI ? undefined : process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath });
const page = await browser.newPage();
await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());

async function blocks() {
  return page.evaluate((verbatim) => {
    const BLOCK = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,td,th,figcaption,button,label,legend,summary,blockquote,option,a';
    const out = [];
    const seen = new Set();
    for (const el of document.querySelectorAll('body *')) {
      if (el.closest('script,style,noscript,svg,[aria-hidden="true"]') || el.closest(verbatim)) continue;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
      if (!own) continue;
      const blk = el.closest(BLOCK) || el;
      if (seen.has(blk)) continue;
      seen.add(blk);
      // textContent keeps hidden tab panels; join child blocks with a space so words do not run together.
      const text = [...blk.childNodes].map((n) => (n.nodeType === 3 ? n.textContent : n.closest?.(verbatim) ? ' ' : ' ' + n.textContent + ' ')).join('').replace(/\s+/g, ' ').trim();
      const chrome = !!blk.closest('#site-header, #site-footer, .site-footer, .menu-panel');
      out.push({ tag: blk.tagName.toLowerCase(), cls: String(blk.className || '').split(' ')[0], text, chrome });
    }
    return out;
  }, VERBATIM);
}

let failures = 0;
let warnings = 0;
const report = (strict, where, text, issues) => {
  if (strict) failures += issues.length; else warnings += issues.length;
  console.log(`${strict ? 'FAIL' : 'NOTE'}  ${where}\n      “${text.slice(0, 140)}${text.length > 140 ? '…' : ''}”\n      ${issues.join('\n      ')}`);
};

for (const path of [...PAGES, ...REPORT_ONLY]) {
  const strict = !REPORT_ONLY.includes(path);
  const texts = new Map();
  await page.goto(base + path);
  await page.waitForSelector('#main *', { timeout: 10000 });
  for (const b of await blocks()) if (!texts.has(b.text)) texts.set(b.text, b);
  // Duplicate information: the same long sentence twice on one page (outside header and footer).
  const sentences = new Map();
  for (const [text, b] of texts) {
    const issues = checkText(text);
    if (issues.length) report(strict, `${path} <${b.tag}${b.cls ? '.' + b.cls : ''}>`, text, issues);
    if (b.chrome) continue;
    for (const s of text.split(/(?<=[.?!])\s+/)) {
      if (s.length < 60) continue;
      if (sentences.has(s) && sentences.get(s) !== text) report(strict, `${path} duplicate`, s, ['This sentence appears twice on the page. Keep it in one place.']);
      else sentences.set(s, text);
    }
  }
}

await browser.close();
await new Promise((r) => server.httpServer.close(r));
console.log(`\nWriting check: ${failures} to fix on portfolio pages, ${warnings} noted on DiMoLab pages.`);
process.exit(failures ? 1 : 0);
