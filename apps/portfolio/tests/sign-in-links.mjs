// Checks the password and sign in links against a pretend Supabase, in a build made for Supabase.
// Run with: npm run check:sign-in
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import os from 'node:os';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nv-signin-'));
execSync(`npx vite build --outDir ${root}`, { stdio: 'ignore', env: { ...process.env, VITE_SUPABASE_URL: 'https://mockproj.supabase.co', VITE_SUPABASE_ANON_KEY: 'sb_publishable_mock', VITE_EMAIL_SIGN_IN: 'on' } });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split('?')[0]).replace(/^\/Naveen-Vaidya-Portfolio/, '');
  let f = path.join(root, u); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(4399);
const user = { id: 'u1', aud: 'authenticated', role: 'authenticated', email: 'bhargav@example.edu', user_metadata: {}, app_metadata: { provider: 'email' } };
const session = { access_token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1MSIsImV4cCI6NDEwMjQ0NDgwMCwiZW1haWwiOiJiaGFyZ2F2QGV4YW1wbGUuZWR1In0.x', token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, refresh_token: 'r1', user };
const calls = [];
// Same browser as the Playwright tests: their own copy on GitHub, this machine's copy elsewhere.
const executablePath = process.env.CI ? undefined : process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const b = await chromium.launch({ executablePath });
let failed = 0;
const expectText = (name, got, want) => { const ok = got.includes(want); if (!ok) failed++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' | got: ' + got.slice(0, 160))); };
const p = await b.newPage();
await p.route('https://mockproj.supabase.co/**', async (r) => {
  const u = r.request().url(); calls.push(r.request().method() + ' ' + u.replace('https://mockproj.supabase.co', '') + ' ' + (r.request().postData() || '').slice(0, 120));
  if (u.includes('/auth/v1/verify')) { const body = JSON.parse(r.request().postData() || '{}'); if (body.token_hash === 'good' || body.token === '123456') return r.fulfill({ json: session }); return r.fulfill({ status: 403, json: { code: 403, error_code: 'otp_expired', msg: 'Email link is invalid or has expired' } }); }
  if (u.includes('/auth/v1/user')) return r.fulfill({ json: user });
  if (u.includes('/rest/v1/rpc/is_owner')) return r.fulfill({ json: true });
  return r.fulfill({ json: [] });
});
const base = 'http://localhost:4399/Naveen-Vaidya-Portfolio/admin/';
const step = async (name, url, want) => { await p.goto(url); await p.waitForTimeout(1800); expectText(name, await p.locator('.a-login-box').innerText().catch(() => ''), want); };
await step('expired link', base + '?error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired#/login', 'expired or was already used');
await step('bad token', base + '?reset=1&token_hash=bad&type=recovery', 'expired or was already used');
await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
await step('code from other browser', base + '?reset=1&code=abc', 'opened in the browser where you asked');
await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
await step('good token', base + '?reset=1&token_hash=good&type=recovery', 'Choose a password');
await p.goto('about:blank'); await p.goto(base + '#/login'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.reload(); await p.waitForTimeout(1500);
await p.getByLabel('Email').fill('bhargav@example.edu');
await p.getByRole('button', { name: 'I have a code from a password email' }).click();
await p.getByLabel('Code from the email').fill('123456');
await p.getByRole('button', { name: /Continue to choose a password/ }).click(); await p.waitForTimeout(2500);
expectText('code from the email', await p.locator('.a-login-box').innerText(), 'Choose a password');
// Without the email switch the screen offers email and password only.
const root2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nv-signin-'));
execSync(`npx vite build --outDir ${root2}`, { stdio: 'ignore', env: { ...process.env, VITE_SUPABASE_URL: 'https://mockproj.supabase.co', VITE_SUPABASE_ANON_KEY: 'sb_publishable_mock', VITE_EMAIL_SIGN_IN: '' } });
fs.cpSync(root2, root, { recursive: true });
await p.goto('about:blank'); await p.goto(base + '#/login'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.reload(); await p.waitForTimeout(1500);
const plain = await p.locator('.a-login-box').innerText();
expectText('password only, without email set up', plain, 'Ask the person who set up your account');
if (/forgot your password\?$|Email me a sign in link|I have a code/m.test(plain.replace('Forgot your password? Ask', ''))) { failed++; console.log('FAIL email options still shown'); }
fs.rmSync(root2, { recursive: true, force: true });
await b.close(); srv.close();
fs.rmSync(root, { recursive: true, force: true });
if (failed) { console.log(failed + ' failed'); process.exit(1); }
console.log('Sign in links: all passed.');
