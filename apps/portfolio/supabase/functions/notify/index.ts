// Sends an email when someone writes through the Contact page or asks to join the lab.
// Supabase runs this when a new row lands in messages or join_requests (a Database Webhook).
//
// It needs these secrets, set in Supabase under Edge Functions, Secrets. None of them live in this repository:
//   RESEND_API_KEY   the key from resend.com
//   WEBHOOK_SECRET   any long random text; the webhook sends it in the x-webhook-secret header
// Optional: ALERT_FROM (the sender, default onboarding@resend.dev) and ADMIN_URL (link to the editor).
// Supabase itself provides SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to every function.
//
// Who gets the email is read from the settings table (alert_email_1, alert_email_2, ...), or the
// owner_email when there are none. Nothing in the visitor's message can change who receives it.

const env = (k: string) => Deno.env.get(k) || '';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const clip = (s: unknown, n: number) => { const t = String(s ?? ''); return t.length > n ? t.slice(0, n) + '…' : t; };
const oneLine = (s: unknown) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim();
const isEmail = (s: unknown) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(String(s ?? '')) && String(s).length <= 200;

const PATHS: Record<string, string> = { ug: 'Undergraduate', ms: 'Master’s', phd: 'PhD' };

function same(a: string, b: string) {
  if (!a || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function recipients(): Promise<string[]> {
  const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY');
  const r = await fetch(`${url}/rest/v1/settings?select=key,value&or=(key.eq.owner_email,key.like.alert_email_*)`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!r.ok) return [];
  const rows: { key: string; value: string }[] = await r.json();
  const alerts = rows.filter((x) => x.key.startsWith('alert_email_')).map((x) => x.value.trim()).filter(isEmail);
  const owner = rows.filter((x) => x.key === 'owner_email').map((x) => x.value.trim()).filter(isEmail);
  return [...new Set(alerts.length ? alerts : owner)].slice(0, 5);
}

function rowsHtml(items: [string, unknown][]) {
  return items.filter(([, v]) => String(v ?? '').trim()).map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#555;vertical-align:top">${esc(k)}</td><td style="padding:4px 0;white-space:pre-wrap">${esc(clip(v, 5000))}</td></tr>`).join('');
}

function build(table: string, r: Record<string, unknown>) {
  const admin = env('ADMIN_URL');
  if (table === 'messages') {
    const subject = 'New message from ' + clip(oneLine(r.name) || 'the website', 80) + (oneLine(r.subject) ? ': ' + clip(oneLine(r.subject), 80) : '');
    const html = `<p>Someone wrote to you through the Contact page.</p><table>${rowsHtml([['Name', r.name], ['Email', r.email], ['Topic', r.topic], ['Organization', r.org], ['Role', r.role], ['Subject', r.subject], ['Message', r.body]])}</table>${admin ? `<p><a href="${esc(admin)}#/messages">Open your messages</a></p>` : ''}`;
    return { subject, html, replyTo: r.email };
  }
  const path = PATHS[String(r.path)] || '';
  const subject = 'New request to join the lab from ' + clip(oneLine(r.name) || 'a student', 80) + (path ? ' (' + path + ')' : '');
  const list = (v: unknown) => (Array.isArray(v) ? v.join(', ') : v);
  const html = `<p>A student asked to join DiMoLab.</p><table>${rowsHtml([['Name', r.name], ['Email', r.email], ['Path', path], ['Major', r.major], ['Level', r.level], ['Program', r.program], ['Hours a week', r.hours], ['Could start', r.start], ['Areas', list(r.areas)], ['Skills', list(r.skills)], ['Why this lab', r.why], ['Link', r.link]])}</table>${admin ? `<p><a href="${esc(admin)}#/join">Open join requests</a></p>` : ''}`;
  return { subject, html, replyTo: r.email };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Not allowed', { status: 405 });
  const secret = env('WEBHOOK_SECRET');
  if (!secret || !same(req.headers.get('x-webhook-secret') || '', secret)) return new Response('Not allowed', { status: 401 });
  let body: { type?: string; table?: string; record?: Record<string, unknown> };
  try { body = await req.json(); } catch { return new Response('Bad request', { status: 400 }); }
  if (body.type !== 'INSERT' || !body.record || !['messages', 'join_requests'].includes(String(body.table))) return new Response('Ignored', { status: 200 });

  const to = await recipients();
  if (!to.length) return new Response('No one to tell', { status: 200 });
  const { subject, html, replyTo } = build(String(body.table), body.record);
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env('ALERT_FROM') || 'Website <onboarding@resend.dev>', to, subject: clip(subject, 180), html, ...(isEmail(replyTo) ? { reply_to: String(replyTo) } : {}) }),
  });
  return new Response(sent.ok ? 'Sent' : 'Could not send', { status: sent.ok ? 200 : 502 });
});
