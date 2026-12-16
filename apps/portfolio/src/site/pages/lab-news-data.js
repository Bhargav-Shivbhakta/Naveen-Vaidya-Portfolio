// News stories: the ones the professor posts, plus new paper and graduation stories made from
// Publications and People, so the News page keeps itself up to date.
import { people, papers, today, year, fill, slug, txt } from '../lab-common.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

export function storyDate(d) {
  const p = String(d || '').split('-');
  return p.length > 1 && MONTHS[Number(p[1]) - 1] ? MONTHS[Number(p[1]) - 1] + ' ' + p[0] : p[0] || '';
}
const key = (d) => { const p = String(d || '').split('-').map(Number); return (p[0] || 0) * 100 + (p[1] || 0); };
const count = (n) => (n < WORDS.length ? WORDS[n] : String(n));

/** All stories, newest first. Each has kind photo, paper or grad. */
export function newsStories(c, now = today()) {
  const N = c.lab?.news || {};
  const out = (N.stories || []).filter((s) => txt(s.title)).map((s) => ({ ...s, id: s.id || slug(s.title).slice(0, 48), kind: 'photo' }));
  const span = Number(N.autoYears || 2);
  const thisYear = now.getFullYear();
  if (N.autoPapers !== false) {
    const by = {};
    papers(c).filter((p) => p.year > thisYear - span && p.year <= thisYear).forEach((p) => { (by[p.year] = by[p.year] || []).push(p); });
    for (const [y, ps] of Object.entries(by)) {
      const t = ps.length === 1 ? N.paperTitle?.one : N.paperTitle?.many;
      out.push({ kind: 'paper', id: 'papers-' + y, tag: 'New papers', date: String(y), title: fill(t || '{n} new papers in {year}', { n: count(ps.length), year: y }), papers: ps });
    }
  }
  if (N.autoGraduations !== false) {
    const by = {};
    people(c, now).alumni.filter((r) => !r.members).forEach((r) => { const y = year(r.end); if (y > thisYear - span && y <= thisYear) (by[y] = by[y] || []).push(r); });
    for (const [y, rs] of Object.entries(by)) {
      const t = rs.length === 1 ? N.gradTitle?.one : N.gradTitle?.many;
      out.push({ kind: 'grad', id: 'graduates-' + y, tag: 'Graduation', date: String(y), title: fill(t || '{n} students finish with the lab in {year}', { n: count(rs.length), year: y }), grads: rs });
    }
  }
  const order = { photo: 0, grad: 1, paper: 2 };
  return out.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || year(b.date) - year(a.date) || order[a.kind] - order[b.kind] || key(b.date) - key(a.date));
}
