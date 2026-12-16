// Read API for published content. Pages must only read data through getContent().
// Order: Supabase (when configured) -> demo copy in this browser -> bundled content.json.
import seed from '../data/content.json';

const DEMO_KEY = 'nv-published';
const PREVIEW_KEY = 'nv-preview';

/** The editor's "Preview on my site" opens a page with ?preview=1 and the draft in localStorage. */
function readPreview() {
  try {
    if (!new URLSearchParams(location.search).has('preview')) return null;
    const raw = localStorage.getItem(PREVIEW_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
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
  // 1: (c) => { c.example = c.oldExample; delete c.oldExample; return c; },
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
  if (preview) return (cache = prepareContent(preview) ?? seed);
  const cfg = supabaseConfig();
  const remote = cfg ? await readSupabase(cfg) : null;
  cache = prepareContent(remote) ?? prepareContent(readDemo()) ?? seed;
  return cache;
}

export function seedContent() {
  return structuredClone(seed);
}

export const DEMO_PUBLISHED_KEY = DEMO_KEY;
