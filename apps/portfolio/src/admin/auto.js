// Numbers that count by themselves from the content.
import { shortMoney } from './ui.js';
import { countValue } from '../lib/counts.js';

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

// Counts are shared with Numbers blocks and match what the pages show (src/lib/counts.js).
const cnt = (id) => (c) => countValue(id, c);

/** Rules that depend on which list the number sits in, because the same id can mean different things. */
const LIST_RULES = {
  'home.stats': {
    talks: { label: 'Counts the talks listed in News', what: 'talks listed in News', run: cnt('talks') },
    members: { label: 'Counts current members in People', what: 'people in the lab, the director included', run: cnt('members') },
    phd: { label: 'Counts graduated PhD students in Teaching', what: 'graduated PhD students in Teaching', run: cnt('phdGrads') },
  },
  'teaching.numbers': {
    phd: { label: 'Counts the PhD students listed', what: 'PhD students listed below', run: cnt('phd') },
    ms: { label: 'Counts the master’s students listed', what: 'master’s students listed below', run: cnt('ms') },
    ug: { label: 'Counts the undergraduates listed', what: 'undergraduates listed below', run: cnt('ug') },
    aw: { label: 'Counts the awards listed', what: 'awards listed below', run: cnt('awards') },
    all: { label: 'Adds up the students listed', what: 'students listed below', run: cnt('advised') },
  },
};

export function autoRule(stat, listPath) {
  if (!stat) return null;
  return LIST_RULES[listPath]?.[stat.id] || AUTO_RULES[stat.id] || null;
}

export function autoValue(stat, content, listPath) {
  const r = autoRule(stat, listPath);
  return r ? r.run(content) : null;
}

/** "11 talks listed in News", for the note beside a number he typed himself. */
export function countedNote(stat, content, listPath) {
  const r = autoRule(stat, listPath);
  if (!r) return null;
  return { n: r.run(content), what: r.what || String(r.label).replace(/^(Counts|Adds up) (your )?/i, '') };
}

/** The count behind a typed total that is not in a numbers list, such as Talks total in News. */
export function countFor(path, content) {
  if (path === 'news.talksTotal') return { n: String((content.news?.talks || []).filter((t) => t && String(t.title || t.venue || '').trim()).length), what: 'talks listed below' };
  return null;
}

const STAT_LISTS = ['home.stats', 'lab.research.hero.numbers', 'teaching.numbers'];

/** Keep every number that counts by itself up to date. Changes content in place. */
export function syncAuto(content) {
  for (const p of STAT_LISTS) {
    const arr = p.split('.').reduce((o, k) => (o ? o[k] : undefined), content);
    if (!Array.isArray(arr)) continue;
    for (const s of arr) {
      if (s && s.auto === true) {
        const v = autoValue(s, content, p);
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
