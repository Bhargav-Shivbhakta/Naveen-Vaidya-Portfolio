// Numbers that count by themselves from the content.
import { shortMoney } from './ui.js';

const nsf = (g) => /national science foundation|\bnsf\b/i.test(String(g.funder || '') + ' ' + String(g.shortFunder || ''));

/** Rules by stat id. Each returns the text to show. */
export const AUTO_RULES = {
  papers: { label: 'Counts your publications', run: (c) => String((c.publications || []).length) },
  submitted: { label: 'Counts your submitted papers', run: (c) => String((c.submitted || []).filter((x) => x && String(x.title || '').trim()).length) },
  nsf: { label: 'Counts grants from the National Science Foundation', run: (c) => String((c.grants || []).filter(nsf).length) },
  grants: { label: 'Adds up your grants', run: (c) => shortMoney((c.grants || []).reduce((a, g) => a + (Number(g.amount) || 0), 0)) },
  courses: { label: 'Counts your courses', run: (c) => String((c.teaching?.courses || []).length) },
  honors: { label: 'Counts your honors', run: (c) => String((c.about?.honors || []).length) },
};

export function autoRule(stat) {
  return stat && AUTO_RULES[stat.id] ? AUTO_RULES[stat.id] : null;
}

export function autoValue(stat, content) {
  const r = autoRule(stat);
  return r ? r.run(content) : null;
}

const STAT_LISTS = ['home.stats', 'lab.research.hero.numbers', 'teaching.numbers'];

/** Keep every number that counts by itself up to date. Changes content in place. */
export function syncAuto(content) {
  for (const p of STAT_LISTS) {
    const arr = p.split('.').reduce((o, k) => (o ? o[k] : undefined), content);
    if (!Array.isArray(arr)) continue;
    for (const s of arr) {
      if (s && s.auto === true) {
        const v = autoValue(s, content);
        if (v != null && s.value !== v) s.value = v;
      }
    }
  }
  return content;
}

/** Numbers for the dashboard. */
export function siteNumbers(c) {
  const grantsTotal = (c.grants || []).reduce((a, g) => a + (Number(g.amount) || 0), 0);
  const students = (c.teaching?.numbers || []).find((n) => n.id === 'all')?.value;
  const out = [
    { v: String((c.publications || []).length), l: 'refereed papers' },
    { v: c.news?.talksTotal || String((c.news?.talks || []).length), l: 'invited talks' },
  ];
  if (students) out.push({ v: String(students), l: 'students advised' });
  out.push({ v: shortMoney(grantsTotal), l: 'research grants' });
  return out;
}
