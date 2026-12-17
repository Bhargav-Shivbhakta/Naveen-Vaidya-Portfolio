// Read API for published content. Pages must only read data through getContent().
// Order: Supabase (when configured) -> demo copy in this browser -> bundled content.json.
import seed from '../data/content.json';

const DEMO_KEY = 'nv-published';
const PREVIEW_KEY = 'nv-preview';

/**
 * Preview mode. The editor's Preview opens a page with ?preview=1 and the draft in localStorage.
 * The tab then stays in preview while the professor moves between pages (sessionStorage flag),
 * until he presses "Exit preview" or closes the tab. ?preview=0 also ends it.
 */
const PREVIEW_ON = 'nv-preview-on';

export function isPreview() {
  try {
    const q = new URLSearchParams(location.search).get('preview');
    // The editor's live preview frame: show the draft here only, without changing the rest of the tab.
    if (q === 'live') return window.top !== window.self;
    if (q === '0') sessionStorage.removeItem(PREVIEW_ON);
    else if (q !== null) sessionStorage.setItem(PREVIEW_ON, '1');
    return sessionStorage.getItem(PREVIEW_ON) === '1';
  } catch {
    return false;
  }
}

function readPreview() {
  try {
    if (!isPreview()) return null;
    const raw = localStorage.getItem(PREVIEW_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** A bar across the top of every page while previewing, with a way out. */
function showPreviewBar() {
  if (typeof document === 'undefined' || document.getElementById('nv-preview-bar')) return;
  if (window.top !== window.self) return; // inside the editor's live preview
  const bar = document.createElement('div');
  bar.id = 'nv-preview-bar';
  bar.setAttribute('role', 'status');
  bar.style.cssText = 'position:sticky;top:0;z-index:1000;display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px 16px;background:#16181D;color:#FFFFFF;font:500 15px/1.4 system-ui,sans-serif';
  const text = document.createElement('span');
  text.textContent = 'Preview of your changes. Only you can see this until you publish.';
  const exit = document.createElement('a');
  const live = new URL(location.href);
  live.searchParams.set('preview', '0');
  exit.href = live.pathname + live.search + live.hash;
  exit.textContent = 'Exit preview';
  exit.style.cssText = 'color:#FFFFFF;text-decoration:underline;text-underline-offset:3px;font-weight:600';
  bar.append(text, exit);
  const place = () => document.body.prepend(bar);
  if (document.body) place();
  else document.addEventListener('DOMContentLoaded', place, { once: true });
}

export function supabaseConfig() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

function readDemo() {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function readSupabase(cfg) {
  try {
    const res = await fetch(`${cfg.url}/rest/v1/site_content?select=content&id=eq.published`, {
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` },
    });
    if (!res.ok) return null;
    const rows = await res.json();
    return rows[0]?.content ?? null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------ upgrades
 * Saved content (in Supabase or a demo browser) can be older than the code.
 * prepareContent() makes it safe to use with the current code, in two steps.
 *
 * 1. Migrations. When a field is renamed, moved or reshaped, raise "version" in
 *    content.json and add a function here that turns version N into N + 1.
 *    Never rename a field without one: the professor's saved text would be lost.
 * 2. Defaults. Any object key that the saved copy lacks is filled from content.json.
 *    Lists (arrays) are the professor's own data and are never merged or reordered,
 *    so a new field inside list items must have a safe default where it is read.
 */
export const MIGRATIONS = {
  // Version 6 to 7: the Join form takes a link instead of a CV file, so the first step stops asking
  // for a PDF. Only the original wording is replaced; words he changed himself stay.
  6: (c) => {
    for (const st of c.lab?.join?.steps || []) {
      if (st && st.text === 'It takes about five minutes. Have a PDF of your CV ready.') st.text = 'It takes about five minutes. If you have a CV or a project online, have the link ready.';
    }
    return c;
  },
  // Version 5 to 6: each figure in a Numbers block can count by itself (count names what it counts).
  5: (c) => {
    const walk = (o) => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (Array.isArray(o.blocks)) for (const b of o.blocks) if (b?.type === 'numbers' && Array.isArray(b.figures)) for (const f of b.figures) if (f && typeof f === 'object' && !('count' in f)) f.count = '';
      for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v);
    };
    walk(c);
    return c;
  },
  // Version 1 to 2 (December 2026): the Research page drops "How we work" and "How we model",
  // and its four area blocks become one editable list of research areas.
  1: (c) => {
    const r = c.lab?.research;
    if (!r) return c;
    const gone = ['how', 'models'];
    if (Array.isArray(r.sectionOrder)) r.sectionOrder = r.sectionOrder.filter((id) => !gone.includes(id));
    if (Array.isArray(r.hidden)) r.hidden = r.hidden.filter((id) => !gone.includes(id));
    if (Array.isArray(r.rail)) r.rail = r.rail.filter((x) => !['s-how', 's-models'].includes(x?.id));
    delete r.how;
    delete r.models;
    if (r.areas && !Array.isArray(r.areas.groups)) delete r.areas; // refilled from content.json
    return c;
  },
  // Version 2 to 3: the Research page shows papers submitted, counted from the Submitted list,
  // in place of the typed number of diseases modeled.
  2: (c) => {
    const nums = c.lab?.research?.hero?.numbers;
    if (Array.isArray(nums)) {
      const i = nums.findIndex((n) => n?.id === 'diseases');
      if (i >= 0) nums[i] = { id: 'submitted', auto: true, value: '', label: 'papers submitted', labelOne: 'paper submitted' };
    }
    return c;
  },
  // Version 4 to 5: each person gets a Home country, so the map shows where students come from.
  4: (c) => {
    const list = c.lab?.people?.list;
    if (Array.isArray(list)) for (const p of list) if (p && typeof p === 'object' && !('country' in p)) p.country = '';
    return c;
  },
  // Version 3 to 4: Join the lab no longer takes a CV file. Applicants can share a link to it instead.
  3: (c) => {
    const f = c.lab?.join?.form;
    if (f && typeof f === 'object') {
      for (const k of ['cvLabel', 'cvHint', 'cvHintRequired', 'cvHintOptional', 'cvChoose', 'cvChooseRest', 'cvRemove', 'cvMaxMB', 'cvRequiredFor']) delete f[k];
    }
    return c;
  },
};

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** Fill keys missing from saved with values from defaults. Saved values always win. */
export function withDefaults(saved, defaults) {
  if (!isPlainObject(saved) || !isPlainObject(defaults)) return saved === undefined ? structuredClone(defaults) : saved;
  const out = { ...saved };
  for (const [k, v] of Object.entries(defaults)) {
    if (!(k in out)) out[k] = structuredClone(v);
    else if (isPlainObject(out[k]) && isPlainObject(v)) out[k] = withDefaults(out[k], v);
  }
  return out;
}

/** Bring any saved content up to the shape the current code expects. */
export function prepareContent(saved) {
  if (!isPlainObject(saved)) return null;
  let c = structuredClone(saved);
  const target = seed.version ?? 1;
  let v = Number(c.version) || 1;
  while (v < target) {
    const step = MIGRATIONS[v];
    if (step) c = step(c) ?? c;
    v += 1;
  }
  c = withDefaults(c, seed);
  c.version = target;
  return c;
}

let cache;
export async function getContent() {
  if (cache) return cache;
  const preview = readPreview();
  if (preview) {
    showPreviewBar();
    return (cache = prepareContent(preview) ?? seed);
  }
  const cfg = supabaseConfig();
  const remote = cfg ? await readSupabase(cfg) : null;
  cache = prepareContent(remote) ?? prepareContent(readDemo()) ?? seed;
  return cache;
}

export function seedContent() {
  return structuredClone(seed);
}

export const DEMO_PUBLISHED_KEY = DEMO_KEY;
