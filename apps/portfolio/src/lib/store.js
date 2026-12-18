// Store API for the editor: Supabase, or demo mode in the browser. See AGENTS.md before changing it.
// mode 'supabase' when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set, else 'demo' (browser localStorage).
import { seedContent, prepareContent } from './content.js';

const URL_ENV = import.meta.env.VITE_SUPABASE_URL;
const KEY_ENV = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const mode = URL_ENV && KEY_ENV ? 'supabase' : 'demo';
/** Email links and codes on the sign in screen. On only when the site's own mail sender is set up in Supabase. Demo mode shows them. */
export const emailSignIn = mode === 'demo' || import.meta.env.VITE_EMAIL_SIGN_IN === 'on';
export const OWNER_EMAIL_DEFAULT = 'nvaidya@sdsu.edu';

export const KEYS = {
  draft: 'nv-draft',
  published: 'nv-published',
  history: 'nv-history',
  messages: 'nv-messages',
  user: 'nv-user',
  blobs: 'nv-blobs',
  preview: 'nv-preview',
  joins: 'nv-joins',
  cvs: 'nv-cvs',
};

const ABSENT = { $absent: true };
const isAbsent = (v) => v && typeof v === 'object' && v.$absent === true && Object.keys(v).length === 1;
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const uid = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));

/* ---------------------------------------------------------------- events */

const listeners = new Set();
/** Subscribe to store changes. Returns an unsubscribe function. */
export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit(kind) {
  for (const fn of listeners) {
    try { fn(kind); } catch (e) { console.warn(e); }
  }
}

/* ------------------------------------------------------------ JSON diffs */

function escPtr(k) { return String(k).replace(/~/g, '~0').replace(/\//g, '~1'); }
function unescPtr(k) { return k.replace(/~1/g, '/').replace(/~0/g, '~'); }
export function toPointer(path) { return '/' + path.map(escPtr).join('/'); }
export function fromPointer(ptr) { return ptr === '/' || ptr === '' ? [] : ptr.slice(1).split('/').map(unescPtr); }

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** List the leaf changes between two content objects. Arrays that change length are one change. */
export function diff(a, b, path = [], out = []) {
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (isObj(a) && isObj(b)) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) diff(k in a ? a[k] : ABSENT, k in b ? b[k] : ABSENT, [...path, k], out);
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
    a.forEach((_, i) => diff(a[i], b[i], [...path, i], out));
    return out;
  }
  out.push({ path, before: a === undefined ? ABSENT : a, after: b === undefined ? ABSENT : b });
  return out;
}

function setAt(obj, path, value) {
  if (!path.length) return isAbsent(value) ? obj : clone(value);
  let cur = obj;
  for (let i = 0; i < path.length - 1; i++) {
    const k = path[i];
    if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = /^\d+$/.test(path[i + 1]) ? [] : {};
    cur = cur[k];
  }
  const last = path[path.length - 1];
  if (isAbsent(value)) {
    if (Array.isArray(cur)) cur.splice(Number(last), 1);
    else delete cur[last];
  } else cur[last] = clone(value);
  return obj;
}

/** Apply a { pointer: value } patch to a copy of content. */
export function applyPatch(content, patch) {
  let out = clone(content) ?? {};
  // Deeper paths first for deletions inside arrays; plain order otherwise.
  const entries = Object.entries(patch || {}).sort((x, y) => y[0].length - x[0].length);
  for (const [ptr, v] of entries) out = setAt(out, fromPointer(ptr), v);
  return out;
}

function changesToPatches(changes) {
  const before = {}, after = {};
  for (const c of changes) {
    const p = toPointer(c.path);
    before[p] = c.before;
    after[p] = c.after;
  }
  return { before, after };
}

/** Short human text for a stored value, used by History. */
export function summarize(v) {
  if (v === undefined || isAbsent(v) || v === null || v === '') return '';
  if (typeof v === 'string') {
    if (v.startsWith('data:image') || v.startsWith('nvblob:') || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(v)) return 'a photo';
    return v.length > 90 ? v.slice(0, 88) + '…' : v;
  }
  if (typeof v === 'number' || typeof v === 'boolean') return String(v === true ? 'On' : v === false ? 'Off' : v);
  if (Array.isArray(v)) return v.length + (v.length === 1 ? ' item' : ' items');
  const name = v.title || v.label || v.name || v.text || v.venue || v.outlet || v.degree;
  return name ? summarize(String(name)) : 'details';
}

/** before / after text for one history entry. */
export function describeEntry(entry) {
  // Order and Hide changes are lists of section names inside the code. The change's own title
  // already says it in words ("About: hid Outside work"), so no before and after is shown.
  const keys = Object.keys(entry.after || entry.before || {});
  if (keys.length && keys.every((k) => /\/(hidden|sectionOrder|rail)(\/|$)/.test(k))) return { beforeText: '', afterText: '', count: 1 };
  const b = Object.values(entry.before || {}).map(summarize).filter(Boolean);
  const a = Object.values(entry.after || {}).map(summarize).filter(Boolean);
  const join = (l) => (l.length > 2 ? l.slice(0, 2).join(', ') + ' and ' + (l.length - 2) + ' more' : l.join(', '));
  const count = Object.keys(entry.after || {}).length;
  // Many small changes at once (moving someone in a long list) read better as a count than as a word list.
  if (count > 3) return { beforeText: '', afterText: '', count };
  return { beforeText: join(b), afterText: join(a), count };
}

/* --------------------------------------------------- demo backend (local) */

function lsGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    const err = new Error('This browser is out of space. Remove a few photos, or connect Supabase to store more.');
    err.code = 'quota';
    err.cause = e;
    throw err;
  }
}

// Photos are data: URLs in demo mode. Draft and history keep a short reference to save space;
// the published copy keeps the full data: URL so public pages can show it.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 7) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36) + str.length.toString(36);
}
function walkStrings(v, fn) {
  if (typeof v === 'string') return fn(v);
  if (Array.isArray(v)) return v.map((x) => walkStrings(x, fn));
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walkStrings(x, fn)]));
  return v;
}
function dehydrate(v) {
  const blobs = lsGet(KEYS.blobs, {});
  let added = false;
  const out = walkStrings(v, (s) => {
    if (!s.startsWith('data:')) return s;
    const id = hash(s);
    if (!blobs[id]) { blobs[id] = s; added = true; }
    return 'nvblob:' + id;
  });
  if (added) lsSet(KEYS.blobs, blobs);
  return out;
}
function hydrate(v) {
  const blobs = lsGet(KEYS.blobs, {});
  return walkStrings(v, (s) => (s.startsWith('nvblob:') ? blobs[s.slice(7)] || '' : s));
}
function collectBlobs() {
  const used = new Set();
  const scan = (v) => walkStrings(v, (s) => { if (s.startsWith('nvblob:')) used.add(s.slice(7)); return s; });
  scan(lsGet(KEYS.draft));
  scan(lsGet(KEYS.history, []));
  const blobs = lsGet(KEYS.blobs, {});
  let changed = false;
  for (const id of Object.keys(blobs)) if (!used.has(id)) { delete blobs[id]; changed = true; }
  if (changed) { try { localStorage.setItem(KEYS.blobs, JSON.stringify(blobs)); } catch { /* ignore */ } }
}

const SAMPLE_MESSAGES = [
  { topic: 'Joining the lab', subject: 'PhD in disease modeling, Fall 2027', name: 'Sample student', org: 'UC San Diego', role: 'Student', email: 'student@example.com', body: 'This is a sample message, so you can see how messages from your contact form look here.', daysAgo: 0 },
  { topic: 'Speaking invitation', subject: 'Seminar on dengue and climate', name: 'Sample organizer', org: 'a university in Nepal', role: 'Organizer', email: 'organizer@example.com', body: 'This is a sample message, so you can see how messages from your contact form look here.', daysAgo: 1 },
  { topic: 'Media or interview', subject: 'Question about measles models', name: 'Sample reporter', org: '', role: 'Reporter', email: 'reporter@example.com', body: 'This is a sample message, so you can see how messages from your contact form look here.', daysAgo: 3 },
];

const demo = {
  async getContent(which) {
    const key = which === 'draft' ? KEYS.draft : KEYS.published;
    const v = lsGet(key);
    return v ? hydrate(v) : null;
  },
  async setContent(which, content) {
    if (which === 'draft') lsSet(KEYS.draft, dehydrate(content));
    else lsSet(KEYS.published, hydrate(content));
  },
  async listHistory() {
    return hydrate(lsGet(KEYS.history, []));
  },
  async writeHistory(list) {
    let rows = dehydrate(list);
    for (;;) {
      try {
        lsSet(KEYS.history, rows);
        break;
      } catch (e) {
        if (rows.length <= 1) throw e;
        rows = rows.slice(0, Math.floor(rows.length * 0.8)); // keep the newest when space runs out
      }
    }
    collectBlobs();
  },
  async insertHistory(entry) {
    const list = await this.listHistory();
    list.unshift(entry);
    await this.writeHistory(list.slice(0, 400));
  },
  async updateHistory(id, patch) {
    const list = await this.listHistory();
    const i = list.findIndex((e) => e.id === id);
    if (i >= 0) list[i] = { ...list[i], ...patch };
    await this.writeHistory(list);
  },
  async deleteHistory(id) {
    const list = await this.listHistory();
    await this.writeHistory(list.filter((e) => e.id !== id));
  },
  async listMessages() {
    let list = lsGet(KEYS.messages);
    if (!list) {
      const now = Date.now();
      list = SAMPLE_MESSAGES.map(({ daysAgo, ...m }) => ({ id: uid(), at: new Date(now - daysAgo * 86400000).toISOString(), fields: {}, read: false, sample: true, ...m }));
      lsSet(KEYS.messages, list);
    }
    return list.sort((a, b) => (a.at < b.at ? 1 : -1));
  },
  async insertMessage(msg) {
    const list = lsGet(KEYS.messages) || [];
    list.unshift(msg);
    lsSet(KEYS.messages, list);
  },
  async updateMessage(id, patch) {
    const list = await this.listMessages();
    lsSet(KEYS.messages, list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  },
  async deleteMessage(id) {
    const list = await this.listMessages();
    lsSet(KEYS.messages, list.filter((m) => m.id !== id));
  },
  async listJoins() {
    return (lsGet(KEYS.joins) || []).sort((a, b) => (a.at < b.at ? 1 : -1));
  },
  async insertJoin(req) {
    const list = lsGet(KEYS.joins) || [];
    list.unshift(req);
    lsSet(KEYS.joins, list);
  },
  async updateJoin(id, patch) {
    lsSet(KEYS.joins, (lsGet(KEYS.joins) || []).map((m) => (m.id === id ? { ...m, ...patch } : m)));
  },
  async deleteJoin(id) {
    lsSet(KEYS.joins, (lsGet(KEYS.joins) || []).filter((m) => m.id !== id));
    const cvs = lsGet(KEYS.cvs, {}); delete cvs[id];
    try { lsSet(KEYS.cvs, cvs); } catch { /* ignore */ }
  },
  async cvUrl(path) {
    return lsGet(KEYS.cvs, {})[path] || '';
  },
  async upload(name, blob) {
    return blobToDataURL(blob);
  },
};

/* ----------------------------------------------------- supabase backend */

let sbPromise;
function sb() {
  if (!sbPromise) {
    sbPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(URL_ENV, KEY_ENV, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } }));
  }
  return sbPromise;
}
function check({ data, error }) {
  if (error) throw new Error(error.message || 'Supabase request failed');
  return data;
}

const supa = {
  async getContent(which) {
    const c = await sb();
    const data = check(await c.from('site_content').select('content').eq('id', which).maybeSingle());
    return data?.content ?? null;
  },
  async setContent(which, content) {
    const c = await sb();
    check(await c.from('site_content').upsert({ id: which, content, updated_at: new Date().toISOString() }));
  },
  async listHistory() {
    const c = await sb();
    return check(await c.from('history').select('*').order('at', { ascending: false }).limit(400)) || [];
  },
  async insertHistory(entry) {
    const c = await sb();
    check(await c.from('history').insert(entry));
  },
  async updateHistory(id, patch) {
    const c = await sb();
    check(await c.from('history').update(patch).eq('id', id));
  },
  async deleteHistory(id) {
    const c = await sb();
    check(await c.from('history').delete().eq('id', id));
  },
  async listMessages() {
    const c = await sb();
    return check(await c.from('messages').select('*').order('at', { ascending: false }).limit(500)) || [];
  },
  async insertMessage(msg) {
    const c = await sb();
    check(await c.from('messages').insert(msg));
  },
  async updateMessage(id, patch) {
    const c = await sb();
    check(await c.from('messages').update(patch).eq('id', id));
  },
  async deleteMessage(id) {
    const c = await sb();
    check(await c.from('messages').delete().eq('id', id));
  },
  async listJoins() {
    const c = await sb();
    return check(await c.from('join_requests').select('*').order('at', { ascending: false }).limit(500)) || [];
  },
  async insertJoin(req) {
    const c = await sb();
    const { error } = await c.from('join_requests').insert(req);
    if (error) throw new Error(/recent request/i.test(error.message) ? 'We already have a recent request from this email. Dr. Vaidya will reply to it soon.' : error.message);
  },
  async updateJoin(id, patch) {
    const c = await sb();
    check(await c.from('join_requests').update(patch).eq('id', id));
  },
  async deleteJoin(id) {
    const c = await sb();
    const row = check(await c.from('join_requests').select('cv_path').eq('id', id).maybeSingle());
    if (row?.cv_path) await c.storage.from('cvs').remove([row.cv_path]);
    check(await c.from('join_requests').delete().eq('id', id));
  },
  async cvUrl(path) {
    const c = await sb();
    return check(await c.storage.from('cvs').createSignedUrl(path, 600))?.signedUrl || '';
  },
  async upload(name, blob) {
    const c = await sb();
    const path = new Date().toISOString().slice(0, 10) + '/' + uid().slice(0, 8) + '-' + name;
    check(await c.storage.from('photos').upload(path, blob, { contentType: blob.type || 'image/jpeg', cacheControl: '31536000', upsert: false }));
    return c.storage.from('photos').getPublicUrl(path).data.publicUrl;
  },
};

const backend = mode === 'supabase' ? supa : demo;

/* ------------------------------------------------------------------ auth */

/**
 * Sign in. Demo mode signs in at once as Naveen Vaidya.
 * Supabase: 'google' starts Google OAuth; 'sdsu' and 'email' send a sign in link to `email`.
 */
// Demo mode only. A gate for showing the editor before Supabase is connected, not real security:
// it ships in the public code, and demo edits stay in the visitor's own browser anyway.
export const DEMO_LOGIN = { email: 'nvaidya@sdsu.edu', password: 'DiMoLab2026' };

/** Whether Continue with Google is turned on in Supabase (Authentication, Sign In / Providers). */
export async function googleEnabled() {
  if (mode !== 'supabase') return true;
  try {
    const r = await fetch(URL_ENV.replace(/\/$/, '') + '/auth/v1/settings', { headers: { apikey: KEY_ENV } });
    if (!r.ok) return false;
    return !!(await r.json())?.external?.google;
  } catch {
    return false;
  }
}

export async function signIn(method = 'google', email = OWNER_EMAIL_DEFAULT, password = '') {
  if (mode === 'demo') {
    if (method === 'password' && (email.trim().toLowerCase() !== DEMO_LOGIN.email || password !== DEMO_LOGIN.password)) {
      throw new Error('That email and password do not match. Check both and try again.');
    }
    const user = { email: OWNER_EMAIL_DEFAULT, name: 'Naveen Vaidya', method };
    lsSet(KEYS.user, user);
    emit('auth');
    return user;
  }
  const c = await sb();
  // No # in the return address: Supabase adds ?code=… to it, and after a # the sign in code would
  // be lost, so the editor would ask to sign in again. The editor opens the Dashboard by itself.
  const back = location.origin + location.pathname;
  if (method === 'password') {
    const { data, error } = await c.auth.signInWithPassword({ email: String(email).trim(), password });
    if (error) throw new Error(/invalid login/i.test(error.message) ? 'That email and password do not match. Check both, or set a new password.' : error.message);
    const u = data?.user;
    emit('auth');
    return { email: u.email, name: u.user_metadata?.full_name || u.user_metadata?.name || u.email };
  }
  if (method === 'google') {
    check(await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back, queryParams: { prompt: 'select_account' } } }));
    return null; // the browser leaves for Google
  }
  check(await c.auth.signInWithOtp({ email, options: { emailRedirectTo: back, shouldCreateUser: false } }));
  return { pending: true, email };
}

/** Email a link to choose a new password. It works for a first password too. */
export async function sendPasswordReset(email) {
  if (mode === 'demo') return;
  const c = await sb();
  check(await c.auth.resetPasswordForEmail(String(email).trim(), { redirectTo: location.origin + location.pathname + '?reset=1' }));
}

/** True after arriving from a password link, until a new password is saved. */
export function wantsNewPassword(set = false) {
  try {
    if (set || /[?&]reset=1/.test(location.search)) sessionStorage.setItem('nv-reset', '1');
    return sessionStorage.getItem('nv-reset') === '1';
  } catch { return /[?&]reset=1/.test(location.search); }
}

/** Save a new password for the signed in person. */
export async function setPassword(password) {
  if (mode === 'demo') return;
  const c = await sb();
  check(await c.auth.updateUser({ password }));
  try { sessionStorage.removeItem('nv-reset'); } catch { /* ignore */ }
}

export async function signOut() {
  if (mode === 'demo') localStorage.removeItem(KEYS.user);
  else await (await sb()).auth.signOut();
  emit('auth');
}

// Why a sign in or password link did not work, to show on the sign in screen. Empty when it did.
let linkTrouble = '';
export function linkProblem() { return linkTrouble; }

/**
 * Finish a link from an email, whichever kind it is.
 * token_hash links (our email templates) work in any browser and survive email scanners that
 * open links before the person does. ?code= links (Supabase's default templates) only work in
 * the browser that asked for them, and say why when they fail.
 */
async function finishEmailLink(c) {
  const q = new URLSearchParams(location.search);
  const h = String(location.hash).replace(/^#/, '');
  const hashQ = new URLSearchParams(h.includes('?') ? h.slice(h.indexOf('?') + 1) : h);
  const errText = q.get('error_description') || hashQ.get('error_description');
  const errCode = q.get('error_code') || hashQ.get('error_code') || '';
  const tokenHash = q.get('token_hash');
  const type = q.get('type');
  const clean = (ok = false) => {
    if (!ok) { try { sessionStorage.removeItem('nv-reset'); } catch { /* ignore */ } }
    history.replaceState(null, '', location.pathname + '#/login');
  };
  if (tokenHash && ['recovery', 'magiclink', 'email', 'signup', 'invite'].includes(type)) {
    const { error } = await c.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) linkTrouble = 'That link has expired or was already used. Ask for a new one below.';
    else if (type === 'recovery') wantsNewPassword(true);
    clean(!error);
    return;
  }
  if (errText || errCode) {
    linkTrouble = /expired|otp_expired|invalid/i.test(errText + ' ' + errCode)
      ? 'That link has expired or was already used. Ask for a new one below.'
      : 'That link did not work: ' + errText;
    clean();
    return;
  }
  if (q.get('code')) {
    const { data } = await c.auth.getSession();
    if (!data?.session) {
      linkTrouble = 'That link must be opened in the browser where you asked for it. Ask for a new one here, or type the code from the email instead.';
      clean();
    }
  }
}

/** Sign in with the 6 digit code from a password or sign in email. */
export async function verifyCode(email, code, kind = 'recovery') {
  if (mode === 'demo') return;
  const c = await sb();
  const { error } = await c.auth.verifyOtp({ email: String(email).trim(), token: String(code).replace(/\s+/g, ''), type: kind === 'recovery' ? 'recovery' : 'email' });
  if (error) throw new Error(/expired|invalid/i.test(error.message) ? 'That code is wrong or has expired. Check it, or ask for a new email.' : error.message);
  linkTrouble = '';
  if (kind === 'recovery') wantsNewPassword(true);
  emit('auth');
}

/** { email, name } or null */
export async function currentUser() {
  if (mode === 'demo') return lsGet(KEYS.user);
  const c = await sb();
  if (/[?&](token_hash|code|error|error_code|error_description)=/.test(location.search + location.hash)) await finishEmailLink(c);
  const { data } = await c.auth.getSession();
  const u = data?.session?.user;
  // After the sign in link, take the one-time code out of the address bar.
  if (u && /[?&](code|reset)=/.test(location.search)) { wantsNewPassword(); history.replaceState(null, '', location.pathname + (location.hash || '#/dashboard')); }
  if (!u) return null;
  return { email: u.email, name: u.user_metadata?.full_name || u.user_metadata?.name || u.email };
}

/** True when the signed in person is the site owner (checked by the database in Supabase mode). */
export async function isOwner() {
  if (mode === 'demo') return !!lsGet(KEYS.user);
  const c = await sb();
  const { data, error } = await c.rpc('is_owner');
  return !error && data === true;
}

/* --------------------------------------------------------------- content */

async function published() {
  return prepareContent(await backend.getContent('published')) ?? seedContent();
}

/** Full content object: the draft, else the published copy, else content.json. */
export async function loadDraft() {
  return prepareContent(await backend.getContent('draft')) ?? (await published());
}

/** The live copy that visitors see. */
export async function loadPublished() {
  return published();
}

let lastDraftEntry = null;

/** Save the draft and keep a history entry. Saves with the same note in a row merge into one entry. */
export async function saveDraft(content, note = 'Edited the draft') {
  const prev = await loadDraft();
  const changes = diff(prev, content);
  await backend.setContent('draft', content);
  if (changes.length) {
    const { before, after } = changesToPatches(changes);
    const list = await backend.listHistory();
    const top = list[0];
    if (top && top.state === 'Draft' && top.what === note && lastDraftEntry === top.id) {
      // merge: keep the oldest before, newest after
      const mergedBefore = { ...before, ...top.before };
      const mergedAfter = { ...top.after, ...after };
      await backend.updateHistory(top.id, { before: mergedBefore, after: mergedAfter, at: new Date().toISOString() });
    } else {
      const entry = { id: uid(), at: new Date().toISOString(), what: note, before, after, state: 'Draft' };
      await backend.insertHistory(entry);
      lastDraftEntry = entry.id;
    }
  }
  emit('draft');
  return content;
}

function covered(ptr, set) {
  for (const p of set) if (ptr === p || ptr.startsWith(p + '/') || p.startsWith(ptr + '/')) return true;
  return false;
}

/** Make content live. Draft entries become Live; anything not in a draft entry gets its own entry. */
export async function publish(content, note = 'Published changes') {
  const draft = content ?? (await loadDraft());
  const live = await published();
  const changes = diff(live, draft);
  await backend.setContent('draft', draft);
  await backend.setContent('published', draft);
  const list = await backend.listHistory();
  const coveredPaths = new Set();
  for (const e of list.filter((x) => x.state === 'Draft')) {
    await backend.updateHistory(e.id, { state: 'Live' });
    Object.keys(e.after || {}).forEach((p) => coveredPaths.add(p));
  }
  const rest = changes.filter((c) => !covered(toPointer(c.path), coveredPaths));
  if (rest.length) {
    const { before, after } = changesToPatches(rest);
    await backend.insertHistory({ id: uid(), at: new Date().toISOString(), what: note, before, after, state: 'Live' });
  }
  lastDraftEntry = null;
  try { localStorage.removeItem(KEYS.preview); } catch { /* ignore */ }
  emit('publish');
  return draft;
}

function getAtPath(obj, path) {
  let cur = obj;
  for (const k of path) {
    if (cur == null || typeof cur !== 'object' || !(k in cur)) return ABSENT;
    cur = cur[k];
  }
  return cur;
}

/**
 * Publish only some parts of the draft (JSON pointers such as '/settings' or '/news/highlights').
 * The rest of the draft stays a draft. Used by Themes, News and the dashboard.
 */
export async function publishPaths(pointers, note = 'Published changes') {
  const ptrs = pointers.map((p) => (p.startsWith('/') ? p : toPointer(String(p).split('.').filter(Boolean))));
  const draft = await loadDraft();
  const before = await published();
  let live = clone(before);
  for (const p of ptrs) live = setAt(live, fromPointer(p), getAtPath(draft, fromPointer(p)));
  const changes = diff(before, live);
  await backend.setContent('published', live);
  const inScope = (ptr) => ptrs.some((p) => ptr === p || ptr.startsWith(p + '/'));
  const list = await backend.listHistory();
  const coveredPaths = new Set();
  for (const e of list.filter((x) => x.state === 'Draft')) {
    const keys = Object.keys(e.after || {});
    if (keys.length && keys.every(inScope)) {
      await backend.updateHistory(e.id, { state: 'Live' });
      keys.forEach((k) => coveredPaths.add(k));
    }
  }
  const rest = changes.filter((c) => !covered(toPointer(c.path), coveredPaths));
  if (rest.length) {
    const p = changesToPatches(rest);
    await backend.insertHistory({ id: uid(), at: new Date().toISOString(), what: note, before: p.before, after: p.after, state: 'Live' });
  }
  lastDraftEntry = null;
  emit('publish');
  return live;
}

/** Put a deleted message back. */
export async function restoreMessage(msg) {
  await backend.insertMessage(mode === 'supabase' ? { ...msg, read: false } : msg);
  emit('messages');
}

/** Throw away draft changes and go back to the live copy. */
export async function discardDraft() {
  const live = await published();
  const list = await backend.listHistory();
  for (const e of list.filter((x) => x.state === 'Draft')) await backend.deleteHistory(e.id);
  await backend.setContent('draft', live);
  lastDraftEntry = null;
  emit('draft');
  return live;
}

/** True when the draft differs from what is live. */
export async function hasUnpublished() {
  const [d, p] = await Promise.all([loadDraft(), published()]);
  return JSON.stringify(d) !== JSON.stringify(p);
}

/** [{ id, at, what, before, after, state }] newest first. state: 'Draft' | 'Live' | 'Undone' */
export async function listHistory() {
  return backend.listHistory();
}

/**
 * Undo one change: put back exactly what was there before, for the parts that change touched.
 * Live changes are undone on the live site too. Undoing an 'Undone' entry puts the change back (redo).
 */
export async function undo(id) {
  const list = await backend.listHistory();
  const e = list.find((x) => x.id === id);
  if (!e) throw new Error('That change is no longer in History.');
  const redo = e.state === 'Undone';
  const patch = redo ? e.after : e.before;
  const liveTouched = redo ? e.was_live !== false : e.state === 'Live';
  const draft = applyPatch(await loadDraft(), patch);
  await backend.setContent('draft', draft);
  if (liveTouched) await backend.setContent('published', applyPatch(await published(), patch));
  const upd = redo ? { state: e.was_live === false ? 'Draft' : 'Live' } : { state: 'Undone', was_live: e.state === 'Live' };
  await backend.updateHistory(id, upd);
  lastDraftEntry = null;
  emit(liveTouched ? 'publish' : 'draft');
  return draft;
}

/* ---------------------------------------------------------------- photos */

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a photo this browser can open. Try a JPG or PNG.')); };
    img.src = url;
  });
}

function resize(img, max, type, quality) {
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (type === 'image/jpeg') { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h); }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  return new Promise((resolve) => canvas.toBlob((b) => resolve({ blob: b, w, h }), type, quality));
}

/**
 * Resize a photo into three sizes (1600, 800 and 400 pixels on the long side) and store them.
 * Returns { src, src800, src400, width, height, originalWidth, originalHeight, small }.
 */
export async function uploadPhotoSet(file) {
  if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('Choose a photo file (JPG or PNG).');
  const { img, url } = await loadImage(file);
  try {
    const type = file.type === 'image/png' && file.size < 400000 ? 'image/png' : 'image/jpeg';
    const ext = type === 'image/png' ? 'png' : 'jpg';
    const base = (file.name || 'photo').replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'photo';
    const [big, mid, small] = await Promise.all([resize(img, 1600, type, 0.82), resize(img, 800, type, 0.8), resize(img, 400, type, 0.78)]);
    const [src, src800, src400] = await Promise.all([
      backend.upload(base + '-1600.' + ext, big.blob),
      backend.upload(base + '-800.' + ext, mid.blob),
      backend.upload(base + '-400.' + ext, small.blob),
    ]);
    return { src, src800, src400, width: big.w, height: big.h, originalWidth: img.naturalWidth, originalHeight: img.naturalHeight, small: img.naturalWidth < 1000 };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Store a photo and return its URL (demo mode: a data: URL resized to 1600px at most). */
export async function uploadPhoto(file) {
  return (await uploadPhotoSet(file)).src;
}

/** Store a PDF (a paper) and return its link. Demo mode keeps it in this browser, up to 3 MB. */
export async function uploadDocument(file) {
  if (!file || !(file.type === 'application/pdf' || /\.pdf$/i.test(file.name || ''))) throw new Error('Choose a PDF file.');
  if (mode === 'demo') {
    if (file.size > 3 * 1048576) throw new Error('In demo mode a PDF can be up to 3 MB. Connect Supabase for larger files.');
    return blobToDataURL(file);
  }
  if (file.size > 20 * 1048576) throw new Error('This PDF is larger than 20 MB.');
  const c = await sb();
  const base = (file.name || 'paper').replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60) || 'paper';
  const path = uid().slice(0, 8) + '-' + base + '.pdf';
  check(await c.storage.from('papers').upload(path, file, { contentType: 'application/pdf', cacheControl: '31536000', upsert: false }));
  return c.storage.from('papers').getPublicUrl(path).data.publicUrl;
}

/* -------------------------------------------------------------- messages */

/** Contact form messages, newest first. */
export async function listMessages() {
  return backend.listMessages();
}

const LIMITS = { topic: 80, name: 120, email: 200, org: 200, role: 120, subject: 200, body: 5000 };

/** Used by the Contact page. msg: { topic, name, email, org, role, fields, subject, body } */
export async function sendMessage(msg = {}) {
  const clean = { id: uid(), at: new Date().toISOString(), read: false, fields: {} };
  for (const [k, max] of Object.entries(LIMITS)) clean[k] = String(msg[k] ?? '').trim().slice(0, max);
  if (msg.fields && typeof msg.fields === 'object') {
    for (const [k, v] of Object.entries(msg.fields).slice(0, 20)) clean.fields[String(k).slice(0, 60)] = String(v ?? '').slice(0, 1000);
  }
  if (!clean.body && !clean.subject) throw new Error('Please write a message.');
  if (clean.email && !/^\S+@\S+\.\S+$/.test(clean.email)) throw new Error('Please check the email address.');
  await backend.insertMessage(clean);
  emit('messages');
  return { ok: true, id: clean.id };
}

export async function markMessageRead(id, read = true) {
  await backend.updateMessage(id, { read });
  emit('messages');
}

export async function deleteMessage(id) {
  await backend.deleteMessage(id);
  emit('messages');
}

/* --------------------------------------------------------- join requests */

const JOIN_LIMITS = { path: 10, name: 120, email: 200, major: 200, level: 80, program: 120, hours: 60, start: 60, why: 2000, link: 300 };

/**
 * Used by the DiMoLab Join page. req: { path, name, email, major, level, program, hours, start, areas[], skills[], why, link }.
 * Rules (days between requests) come from content lab.join.form. Applicants share a CV as a link, not a file.
 */
export async function sendJoinRequest(req = {}, rules = {}) {
  const clean = { id: uid(), at: new Date().toISOString(), read: false, status: 'new' };
  for (const [k, max] of Object.entries(JOIN_LIMITS)) clean[k] = String(req[k] ?? '').trim().slice(0, max);
  clean.areas = (Array.isArray(req.areas) ? req.areas : []).slice(0, 12).map((x) => String(x).slice(0, 80));
  clean.skills = (Array.isArray(req.skills) ? req.skills : []).slice(0, 20).map((x) => String(x).slice(0, 60));
  clean.email = clean.email.toLowerCase();
  if (!clean.name || !/^\S+@\S+\.\S+$/.test(clean.email)) throw new Error('Please check your name and email.');
  if (clean.link && !/^https:\/\//i.test(clean.link)) throw new Error('The link must start with https://');
  if (mode === 'demo') {
    const days = Number(rules.daysBetween) || 30;
    const since = Date.now() - days * 86400000;
    if ((await backend.listJoins()).some((r) => r.email === clean.email && Date.parse(r.at) > since)) {
      throw new Error('We already have a recent request from this email. Dr. Vaidya will reply to it soon.');
    }
  }
  await backend.insertJoin(clean);
  emit('joins');
  return { ok: true, id: clean.id };
}

/** Join requests, newest first (owner only). */
export async function listJoinRequests() {
  return backend.listJoins();
}

export async function updateJoinRequest(id, patch) {
  const allowed = {};
  for (const k of ['read', 'status', 'notes']) if (k in patch) allowed[k] = patch[k];
  await backend.updateJoin(id, allowed);
  emit('joins');
}

export async function deleteJoinRequest(id) {
  await backend.deleteJoin(id);
  emit('joins');
}

/** A link to download the CV of a request sent before CVs became links (short lived with Supabase). */
export async function getCvUrl(req) {
  if (!req?.cv_path) return '';
  return backend.cvUrl(req.cv_path);
}

/* --------------------------------------------------------------- preview */

/** Put content in localStorage['nv-preview'] so ../index.html?preview=1 can show it. */
export function setPreview(content) {
  try {
    localStorage.setItem(KEYS.preview, JSON.stringify(content));
    return true;
  } catch {
    return false;
  }
}
