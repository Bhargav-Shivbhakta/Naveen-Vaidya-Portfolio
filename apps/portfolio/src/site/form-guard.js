// Spam rules shared by the Contact and Join the lab forms. They run in the visitor's browser.
// The database keeps its own rules as well (supabase/schema.sql), so these are a first line, not the only one.

// A hidden field people never see. Programs that fill every field fill this one too.
export const HONEYPOT = '<div class="honey" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>';

export const isBot = (form) => !!(form.querySelector('input[name="website"]')?.value || '').trim();

/** How many web links a text holds. Spam messages are usually full of them. */
export const linkCount = (text) => (String(text || '').match(/https?:\/\/|www\./gi) || []).length;

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const key = (name) => 'nv-sent-' + name;

/** Milliseconds this browser still has to wait before sending this form again, or 0. */
export function waitLeft(name, ms) {
  let at = 0;
  try { at = Number(localStorage.getItem(key(name))) || 0; } catch { /* storage off: no wait */ }
  const left = at + ms - Date.now();
  return left > 0 && at <= Date.now() ? left : 0;
}

export function markSent(name) {
  try { localStorage.setItem(key(name), String(Date.now())); } catch { /* storage off */ }
}

/** "3 minutes", "1 minute", "5 days", for a wait in milliseconds. */
export function waitWords(ms) {
  const mins = Math.ceil(ms / 60000);
  if (mins < 120) return mins === 1 ? '1 minute' : `${mins} minutes`;
  const hrs = Math.ceil(ms / 3600000);
  if (hrs < 48) return `${hrs} hours`;
  const days = Math.ceil(ms / 86400000);
  return days === 1 ? '1 day' : `${days} days`;
}

/** A number from content, kept between lo and hi. */
export const clampNum = (v, lo, hi, dflt) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(hi, Math.max(lo, Math.round(n))) : dflt;
};
