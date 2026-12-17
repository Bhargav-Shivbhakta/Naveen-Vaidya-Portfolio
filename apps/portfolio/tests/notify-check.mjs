// Checks the email alert function without sending anything: wrong secret refused, only new rows
// count, recipients come from settings, and visitor text cannot break the subject or reply-to.
import { buildSync } from 'esbuild';
import { rmSync } from 'node:fs';
import assert from 'node:assert/strict';

const out = new URL('../.notify-test.mjs', import.meta.url);
buildSync({ entryPoints: [new URL('../supabase/functions/notify/index.ts', import.meta.url).pathname], outfile: out.pathname, format: 'esm' });
let handler; const sent = [];
const E = { WEBHOOK_SECRET: 'test-only', RESEND_API_KEY: 'test-only', SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'test-only' };
globalThis.Deno = { env: { get: (k) => E[k] }, serve: (h) => { handler = h; } };
globalThis.fetch = async (u, o) => {
  if (String(u).includes('/rest/v1/settings')) return new Response(JSON.stringify([{ key: 'owner_email', value: 'owner@example.edu' }, { key: 'alert_email_1', value: 'not an email' }]));
  sent.push(JSON.parse(o.body)); return new Response('{}');
};
try {
  await import(out.href);
  const call = (body, secret = 'test-only') => handler(new Request('http://f', { method: 'POST', headers: { 'x-webhook-secret': secret }, body: JSON.stringify(body) }));
  assert.equal((await call({ type: 'INSERT', table: 'messages', record: {} }, 'wrong')).status, 401);
  assert.equal((await call({ type: 'UPDATE', table: 'messages', record: {} })).status, 200);
  assert.equal(sent.length, 0);
  await call({ type: 'INSERT', table: 'messages', record: { name: 'Ann', email: 'ann@example.org, x@evil.com', subject: 'Hi\nBcc: x@evil.com', body: '<script>x</script>' } });
  await call({ type: 'INSERT', table: 'join_requests', record: { name: 'Raj', email: 'raj@example.org', path: 'phd', areas: ['hiv'] } });
  assert.equal(sent.length, 2);
  assert.deepEqual(sent[0].to, ['owner@example.edu']);
  assert.ok(!/\n/.test(sent[0].subject));
  assert.equal(sent[0].reply_to, undefined);
  assert.ok(!sent[0].html.includes('<script>'));
  assert.equal(sent[1].reply_to, 'raj@example.org');
  assert.match(sent[1].subject, /PhD/);
  console.log('Email alerts: all checks passed.');
} finally { rmSync(out, { force: true }); }
