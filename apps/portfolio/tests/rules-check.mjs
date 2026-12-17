// Repository rules from AGENTS.md, checked by machine on every pull request (npm run check:rules).
// Each failure names the rule it breaks and the file, so whoever made the change can fix it.
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOCK_KINDS } from '../src/lib/blocks-def.js';

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(app, '../..');
const read = (p) => readFileSync(resolve(repo, p), 'utf8');
const problems = [];
const fail = (rule, where, what) => problems.push(`${rule}  ${where}\n      ${what}`);

/* Rule 2. No secrets in any file the repository tracks. */
const files = execSync('git ls-files', { cwd: repo, encoding: 'utf8' }).split('\n').filter(Boolean);
const SECRET = [
  [/sb_secret_[A-Za-z0-9_-]{10,}/, 'a Supabase secret key'],
  [/service_role["'\s]*[:=]\s*["']?eyJ/i, 'a Supabase service_role key'],
  [/sb_secret_[A-Za-z0-9_-]{10,}/, 'a Supabase secret key'],
  [/eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/, 'a signed token (JWT)'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'a private key'],
  [/(ghp|gho|github_pat)_[A-Za-z0-9_]{20,}/, 'a GitHub token'],
  [/AKIA[0-9A-Z]{16}/, 'a cloud access key'],
];
for (const f of files) {
  if (/(^|\/)\.env(\.|$)/.test(f) && !/\.env\.example$/.test(f)) fail('Rule 2, no secrets', f, 'An environment file is in the repository. Remove it and keep keys in GitHub Actions secrets.');
  if (/\.(png|jpe?g|webp|gif|pdf|woff2?|ico|zip)$/i.test(f) || f.endsWith('package-lock.json')) continue;
  let text;
  try { text = read(f); } catch { continue; }
  for (const [re, what] of SECRET) if (re.test(text)) fail('Rule 2, no secrets', f, `This file seems to contain ${what}. Remove it, and replace the key in Supabase or GitHub if it was real.`);
}

/* Rules 5 and 6. Content shape, versions and migrations. */
const content = JSON.parse(read('apps/portfolio/src/data/content.json'));
const contentJs = read('apps/portfolio/src/lib/content.js');
if (!Number.isInteger(content.version) || content.version < 1) fail('Rule 6, migrations', 'src/data/content.json', '"version" must be a whole number of 1 or more.');
const steps = new Set([...contentJs.matchAll(/^\s{2}(\d+):\s*\(c\)/gm)].map((m) => Number(m[1])));
for (let v = 1; v < content.version; v++) if (!steps.has(v)) fail('Rule 6, migrations', 'src/lib/content.js', `content.json is at version ${content.version}, but MIGRATIONS has no step for version ${v} to ${v + 1}.`);

/* Blocks and his own pages must be valid, or the editor cannot show them. */
const kinds = new Set(BLOCK_KINDS.map((k) => k.type));
const checkBlocks = (where, page) => {
  const ids = new Set();
  for (const b of page?.blocks || []) {
    if (!/^blk-[a-z0-9]+$/.test(String(b?.id))) fail('Blocks', where, `A block has an invalid id: ${JSON.stringify(b?.id)}.`);
    if (!kinds.has(b?.type)) fail('Blocks', where, `A block has an unknown kind: ${JSON.stringify(b?.type)}. Add it to src/lib/blocks-def.js first.`);
    if (ids.has(b?.id)) fail('Blocks', where, `Two blocks share the id ${b.id}.`);
    ids.add(b?.id);
  }
};
const at = (path) => path.split('.').reduce((o, k) => o?.[k], content);
for (const p of ['home', 'about', 'teaching', 'news', 'contact.page', 'lab.home', 'lab.research', 'lab.people', 'lab.news']) checkBlocks(p, at(p));
const pageIds = new Set();
for (const p of content.pages || []) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(p?.id))) fail('Pages', 'content.pages', `A page has an invalid id: ${JSON.stringify(p?.id)}.`);
  if (!['personal', 'lab'].includes(p?.site)) fail('Pages', 'content.pages', `Page ${p?.id} must have site "personal" or "lab".`);
  if (pageIds.has(p?.id)) fail('Pages', 'content.pages', `Two pages share the id ${p.id}.`);
  pageIds.add(p?.id);
  checkBlocks('pages.' + p?.id, p);
}

/* Rule 3. No explanatory notes for visitors in the content. */
const META = /\b(updates? (by )?itself|counts? (by )?itself|added automatically|fills? itself|lorem ipsum|edit (this|it) in the (admin|editor)|TODO|TBD|FIXME)\b/i;
const walk = (v, path) => {
  if (typeof v === 'string') { if (META.test(v)) fail('Rule 3, no notes for visitors', 'content.json ' + path, `"${v.slice(0, 90)}" reads like a note about the website. Keep notes in the editor's help text.`); return; }
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, path + '.' + i));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? path + '.' + k : k);
};
walk(content, '');

/* Rule 7. Security safeguards stay in place. */
const vite = read('apps/portfolio/vite.config.js');
// Frames: only the site's own pages (the editor's live preview). Never an outside site.
if (!/"frame-src '(none|self)'"/.test(vite)) fail('Rule 7, security', 'vite.config.js', "The Content Security Policy must keep frame-src 'none' or 'self', with no outside sites.");
for (const need of ["script-src 'self'", "object-src 'none'", "base-uri 'self'"]) if (!vite.includes(need)) fail('Rule 7, security', 'vite.config.js', `The Content Security Policy must keep ${need}.`);
if (/unsafe-eval/.test(vite)) fail('Rule 7, security', 'vite.config.js', "The Content Security Policy must never allow 'unsafe-eval'.");
const common = read('apps/portfolio/src/site/common.js');
if (!/SAFE_SCHEME/.test(common)) fail('Rule 7, security', 'src/site/common.js', 'url() must keep its list of safe link schemes, so javascript: links stay blocked.');
const schema = read('apps/portfolio/supabase/schema.sql');
for (const m of schema.matchAll(/create table if not exists public\.(\w+)/g)) {
  if (!new RegExp(`alter table public\\.${m[1]}\\s+enable row level security`).test(schema)) fail('Rule 7, security', 'supabase/schema.sql', `Table ${m[1]} must have Row Level Security turned on.`);
}
// Values put into page markup are escaped, and links go through the safe link helpers.
for (const f of files.filter((x) => /^apps\/portfolio\/src\/site\/.*\.js$/.test(x))) {
  const text = read(f);
  for (const m of text.matchAll(/(href|src)="\$\{(?!esc\()([^}]{0,60})/g)) fail('Rule 7, security', f, `${m[1]}="\${${m[2]}…}" must use esc(), and links must also pass through url() or linkAttrs().`);
}

/* The Apache settings for RohanCP keep hidden files private. */
const ht = existsSync(resolve(app, 'public/.htaccess')) ? read('apps/portfolio/public/.htaccess') : '';
if (!/<FilesMatch "\^\\\.">\s*Require all denied/.test(ht)) fail('Rule 7, security', 'public/.htaccess', 'The Apache settings must keep hidden files such as .git and .env from being served.');
if (!/Options -Indexes/.test(ht)) fail('Rule 7, security', 'public/.htaccess', 'The Apache settings must keep folder listings off.');

/* Tests stay complete. */
for (const f of files.filter((x) => /^apps\/portfolio\/tests\/.*\.spec\.js$/.test(x))) {
  if (/\b(test|describe)\.only\(/.test(read(f))) fail('Tests', f, 'Remove .only(, it skips every other test.');
}

/* Sign in comes back to the editor with ?code=… added. A # in the return address would lose it. */
{
  const store = read('apps/portfolio/src/lib/store.js');
  const back = (store.match(/const back = ([^;]+);/) || [])[1] || '';
  if (!back || /#/.test(back)) fail('Sign in', 'apps/portfolio/src/lib/store.js', 'The sign in return address must not contain #, or the sign in code is lost and the editor asks to sign in again.');
}

/* The rule files themselves are in place. */
for (const f of ['AGENTS.md', 'CLAUDE.md', 'docs/security/README.md', 'docs/design/README.md', 'docs/content/writing-rules.md']) if (!existsSync(resolve(repo, f))) fail('Rules', f, 'This rules file is missing.');

if (problems.length) {
  console.log(`Repository rules: ${problems.length} to fix\n`);
  for (const p of problems) console.log('  ' + p + '\n');
  console.log('See AGENTS.md for each rule.');
  process.exit(1);
}
console.log('Repository rules: all passed.');
