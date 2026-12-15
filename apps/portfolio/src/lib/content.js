// Read API for published content. Pages must only read data through getContent().
// Order: Supabase (when configured) -> demo copy in this browser -> bundled content.json.
import seed from '../data/content.json';

const DEMO_KEY = 'nv-published';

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

let cache;
export async function getContent() {
  if (cache) return cache;
  const cfg = supabaseConfig();
  const remote = cfg ? await readSupabase(cfg) : null;
  cache = remote ?? readDemo() ?? seed;
  return cache;
}

export function seedContent() {
  return structuredClone(seed);
}

export const DEMO_PUBLISHED_KEY = DEMO_KEY;
