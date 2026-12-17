// Writing check for every text field in the admin.
// Rules come from docs/content/writing-rules.md. checkText returns a list of plain sentences, one per thing to fix.

export const AVOID_WORDS = [
  'delve', 'leverage', 'harness', 'unlock', 'empower', 'foster', 'seamless', 'robust',
  'cutting edge', 'cutting-edge', 'groundbreaking', 'pivotal', 'transformative', 'holistic', 'synergy',
  'journey', 'landscape', 'realm', 'tapestry', 'testament', 'ever evolving', 'ever-evolving',
  'game changer', 'game-changer', 'in today’s world', "in today's world", 'at the intersection of',
  'passionate about', 'world class', 'world-class',
];

export const MAX_SENTENCE_WORDS = 25;

// Hyphenated words that belong to names or facts and may stay.
const HYPHEN_OK = new Set(['covid-19', 'sars-cov-2', 'sars-cov', 'mers-cov', 'hiv-1', 'hiv-2', 'h1n1', 'e-mail', 'editor-in-chief']);

function stripNonProse(text) {
  return String(text)
    .replace(/\bhttps?:\/\/\S+/gi, ' ')
    .replace(/\bwww\.\S+/gi, ' ')
    .replace(/\bmailto:\S+/gi, ' ')
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(/\b10\.\d{4,9}\/\S+/g, ' '); // DOIs
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hyphenAllowed(token) {
  const t = token.toLowerCase();
  if (HYPHEN_OK.has(t)) return true;
  if (/\d/.test(token)) return true; // COVID-19, grant numbers, phone numbers, year ranges
  const parts = token.split('-');
  // Codes and acronyms (SARS-CoV, NIH-NIGMS) and names (Jean-Pierre, Missouri-Kansas)
  if (parts.every((p) => /^[A-Z]/.test(p))) return true;
  if (parts.some((p) => p.length > 1 && p === p.toUpperCase() && /[A-Z]/.test(p))) return true;
  return false;
}

export function countWords(text) {
  const t = String(text || '').trim();
  return t ? t.split(/\s+/).length : 0;
}

export function splitSentences(text) {
  return String(text)
    .replace(/\b(Dr|Prof|Mr|Ms|Mrs|St|vs|e\.g|i\.e|etc|Inc|Jr|Sr|No|Vol|al)\./gi, '$1․')
    .replace(/\b([A-Z])\./g, '$1․') // initials like K. or F.-B.
    .split(/(?<=[.?!])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Check a piece of text against the writing rules.
 * @param {string} text
 * @returns {string[]} one plain message per issue, empty when the text passes
 */
export function checkText(text) {
  const issues = [];
  if (text == null) return issues;
  const raw = String(text);
  if (!raw.trim()) return issues;
  const prose = stripNonProse(raw);
  const lower = prose.toLowerCase();

  const seen = new Set();
  for (const w of AVOID_WORDS) {
    const base = w.replace(/-/g, ' ').replace(/'/g, '’');
    if (seen.has(base)) continue;
    const re = new RegExp('(^|[^a-z])' + escapeRe(w.toLowerCase()) + '(?![a-z])', 'i');
    if (re.test(lower)) {
      seen.add(base);
      issues.push('“' + base + '” sounds like an advert. Say what happened instead.');
    }
  }

  if (/—/.test(prose) || /\s[–-]\s/.test(prose) || /\s--\s?/.test(prose)) {
    issues.push('Replace the dash with a full stop or a comma.');
  }

  const hyphenated = prose.match(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g) || [];
  const bad = [...new Set(hyphenated.filter((t) => !hyphenAllowed(t)))];
  if (bad.length) {
    issues.push('Rewrite ' + bad.slice(0, 3).map((t) => '“' + t + '”').join(', ') + ' in plain words, without the hyphen.');
  }

  if (/'/.test(prose)) issues.push('Use a curly apostrophe (’) instead of a straight one.');
  if (/"/.test(prose)) issues.push('Use curly quotes (“ ”) instead of straight ones.');
  if (/!/.test(prose)) issues.push('Remove the exclamation mark.');
  if (/\p{Extended_Pictographic}/u.test(prose.replace(/[©®™]/g, ''))) issues.push('Remove the emoji.');

  for (const s of splitSentences(prose)) {
    const n = countWords(s);
    if (n > MAX_SENTENCE_WORDS) {
      const start = s.split(/\s+/).slice(0, 5).join(' ').replace(/․/g, '.');
      issues.push('The sentence starting “' + start + '…” has ' + n + ' words. Keep sentences under ' + MAX_SENTENCE_WORDS + ' words.');
    }
  }
  return issues;
}

export default checkText;
