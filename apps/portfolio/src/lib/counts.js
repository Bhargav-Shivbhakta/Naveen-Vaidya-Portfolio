// Numbers the site counts from its own content, shared by the built-in numbers in the editor and by
// Numbers blocks on any page. They follow the content: add a paper, a talk or a person and they go up.

const year = () => new Date().getFullYear();
const ended = (end) => { const m = String(end || '').match(/\d{4}/); return !!m && Number(m[0]) <= year(); };
const filled = (v) => String(v ?? '').trim() !== '';
const people = (c) => (c.lab?.people?.list || []).filter((r) => r && filled(r.name));
const rows = (c, k) => (c.teaching?.panels?.[k]?.rows || []).filter((r) => r && filled(r.name));
const nsf = (g) => /national science foundation|\bnsf\b/i.test(String(g.funder || '') + ' ' + String(g.shortFunder || ''));

export function money(n) {
  n = Number(n) || 0;
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
  return '$' + n;
}

/** [id, what it counts, run(content) → text]. The order is the order of the choices in the editor. */
export const COUNTS = [
  ['papers', 'Refereed papers (Papers)', (c) => (c.publications || []).length],
  ['submitted', 'Submitted papers', (c) => (c.submitted || []).filter((x) => x && filled(x.title)).length],
  ['talks', 'Talks listed in News', (c) => (c.news?.talks || []).filter((t) => t && (filled(t.title) || filled(t.venue))).length],
  ['members', 'Current lab members (People)', (c) => people(c).filter((r) => r.group !== 'alum' && !ended(r.end)).length],
  ['alumni', 'Lab alumni (People)', (c) => people(c).filter((r) => r.group === 'alum' || ended(r.end)).length],
  ['phdGrads', 'Graduated PhD students (Teaching)', (c) => rows(c, 'phd').filter((r) => /graduat/i.test(String(r.status || ''))).length],
  ['phd', 'PhD students listed (Teaching)', (c) => rows(c, 'phd').length],
  ['ms', 'Master’s students listed (Teaching)', (c) => rows(c, 'ms').length],
  ['ug', 'Undergraduates listed (Teaching)', (c) => rows(c, 'ug').length],
  ['advised', 'All students listed (Teaching)', (c) => rows(c, 'phd').length + rows(c, 'ms').length + rows(c, 'ug').length],
  ['awards', 'Student awards listed (Teaching)', (c) => rows(c, 'aw').length],
  ['courses', 'Courses (Teaching)', (c) => (c.teaching?.courses || []).length],
  ['honors', 'Honors (About)', (c) => (c.about?.honors || []).length],
  ['grants', 'Grants, added up (Research funding)', (c) => money((c.grants || []).reduce((a, g) => a + (Number(g.amount) || 0), 0))],
  ['grantCount', 'Number of grants', (c) => (c.grants || []).length],
  ['nsf', 'Grants from the National Science Foundation', (c) => (c.grants || []).filter(nsf).length],
  ['news', 'Lab news stories', (c) => (c.lab?.news?.stories || []).filter((s) => s && filled(s.title)).length],
];
const BY_ID = new Map(COUNTS.map(([id, what, run]) => [id, { what, run }]));

/** The counted value as text, or null when the id is unknown. */
export function countValue(id, c) {
  const r = BY_ID.get(String(id || ''));
  if (!r || !c) return null;
  try { return String(r.run(c)); } catch { return null; }
}
export const countWhat = (id) => BY_ID.get(String(id || ''))?.what || '';

// The content the page is drawn from, so blocks can count from it.
let current = null;
export const useContent = (c) => { current = c; };
export const content = () => current;
