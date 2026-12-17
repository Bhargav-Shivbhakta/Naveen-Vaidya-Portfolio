// The full CV, in the professor's own format: his sections in his order, numbered as he numbers them,
// with page numbers "x of N". Content lives in content.cv and is edited on the CV screen:
// each section can fill itself from the website (papers, talks, students and more), and every section
// can hold lines of its own. Nothing here is invented: empty sections are left out of the CV.
import { CV_SECTIONS } from './cv-build.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const yearOf = (v) => { const m = String(v ?? '').match(/(19|20)\d{2}/g); return m ? Number(m[m.length - 1]) : 0; };
const byId = (id) => CV_SECTIONS.find((s) => s.id === id);

/** What a section can fill itself from. [value, label for the editor, items(c), line(item, o)] */
export const CV_SOURCES = [
  ['', 'Nothing, only the lines below'],
  ['education', 'Education, from About'],
  ['positions', 'Positions, from About'],
  ['publications', 'Refereed papers, from Publications'],
  ['submitted', 'Papers submitted or in revision, from Publications'],
  ['honors', 'Honors and awards, from About'],
  ['grants', 'Research grants, from Teaching and Research'],
  ['talks', 'Invited talks, from News'],
  ['press', 'Press and media, from News'],
  ['courses', 'Classes taught, from Teaching'],
  ['phd', 'PhD students, from Teaching'],
  ['ms', 'Master’s students, from Teaching'],
  ['ug', 'Undergraduate students, from Teaching'],
  ['service', 'Service, from About'],
];

const student = (e) => `${esc(e.name || e.names)}${e.where ? ', ' + esc(e.where) : ''}${e.years || e.year ? ', ' + esc(e.years || e.year) : ''}${e.status ? ' (' + esc(e.status) + ')' : ''}${e.topic ? '. ' + esc(e.topic) : ''}`;

const FROM = {
  education: { items: (c) => c.about?.education || [], line: byId('education').line },
  positions: { items: (c) => c.about?.positions || [], line: byId('positions').line },
  publications: { items: (c) => c.publications || [], line: byId('publications').line, year: (e) => e.year },
  submitted: {
    items: (c) => c.submitted || [],
    line: (e, o) => `${o.bold(e.authors || '')}${e.authors ? '. ' : ''}${esc(e.title)}${e.venue ? '. <i>' + esc(e.venue) + '</i>' : ''}${e.status ? ' (' + esc(e.status) + ')' : ''}.`,
  },
  honors: { items: (c) => c.about?.honors || [], line: byId('honors').line, year: (e) => e.year },
  grants: { items: (c) => c.grants || [], line: byId('grants').line },
  talks: { items: (c) => c.news?.talks || [], line: byId('talks').line, year: (e) => e.date },
  press: { items: (c) => c.news?.press || [], line: byId('press').line, year: (e) => e.year },
  courses: { items: (c) => c.teaching?.courses || [], line: byId('teaching').line },
  phd: { items: (c) => c.teaching?.panels?.phd?.rows || [], line: student },
  ms: { items: (c) => c.teaching?.panels?.ms?.rows || [], line: student },
  ug: { items: (c) => c.teaching?.panels?.ug?.rows || [], line: student },
  service: { items: (c) => c.about?.service || [], line: byId('service').line },
};

/** A new, empty section for the editor. */
export const newCvSection = () => ({ id: 'cv-' + Date.now().toString(36), title: '', text: '', from: '', numbered: true, byYear: false, leaveOut: false, items: [], parts: [] });

function boldName(person) {
  const name = String(person?.name || '').trim();
  const last = name.split(/\s+/).pop() || 'Vaidya';
  const re = new RegExp('((?:[A-Z]\\.\\s?-?)+\\s?' + last + '|' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '|' + last + ',?\\s(?:[A-Z]\\.?\\s?)+)', 'g');
  return (authors) => esc(authors).replace(re, '<b>$1</b>');
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Lines of one section or part: from the website first, then his own lines. */
function lines(sec, c, o) {
  const src = FROM[sec.from];
  const auto = src ? src.items(c).filter((x) => x && typeof x === 'object').map((e) => ({ html: src.line(e, o), year: src.year ? yearOf(src.year(e)) : 0 })) : [];
  const own = (sec.items || []).map((x) => (typeof x === 'string' ? x : x?.text)).filter((t) => String(t || '').trim())
    .map((t) => ({ html: esc(t).replace(/\n/g, '<br>'), year: yearOf(t) }));
  return [...auto, ...own];
}

function listHtml(sec, c, o) {
  const all = lines(sec, c, o);
  if (!all.length) return '';
  const tag = sec.numbered === false ? 'ul' : 'ol';
  if (sec.byYear) {
    const years = [...new Set(all.map((l) => l.year))].sort((a, b) => b - a);
    let n = 0;
    return years.map((y) => {
      const these = all.filter((l) => l.year === y);
      const start = n + 1;
      n += these.length;
      return `<h4>${y || 'Other'}</h4><${tag} start="${start}">${these.map((l) => `<li>${l.html}</li>`).join('')}</${tag}>`;
    }).join('');
  }
  return `<${tag}>${all.map((l) => `<li>${l.html}</li>`).join('')}</${tag}>`;
}

/** One section or part, or '' when it has nothing to show. depth 0 is a section, 1 a part, 2 a part of a part. */
function sectionHtml(sec, c, o, depth, index) {
  if (!sec || sec.leaveOut) return '';
  const body = [
    String(sec.text || '').trim() ? `<p>${esc(sec.text).replace(/\n/g, '<br>')}</p>` : '',
    listHtml(sec, c, o),
    ...(sec.parts || []).map((p, i) => sectionHtml(p, c, o, depth + 1, i)),
  ].join('');
  if (!body) return '';
  const label = depth === 1 ? LETTERS[index] + '. ' : '';
  const tag = depth === 0 ? 'h2' : depth === 1 ? 'h3' : 'h4';
  return `<section class="d${depth}">${sec.title ? `<${tag}>${label}${esc(sec.title)}</${tag}>` : ''}${body}</section>`;
}

/** The full CV as one HTML document, ready to print or to open in Word. */
export function buildFullCvHtml(c, s = {}, { forWord = false, logoUrl = '' } = {}) {
  const p = c.person || {};
  const ct = c.contact || {};
  const cv = c.cv || {};
  const hd = cv.header || {};
  const o = { bold: s.boldName === false ? esc : boldName(p) };
  const size = s.paper === 'a4' ? 'A4' : 'letter';
  const contact = String(hd.lines || '').trim()
    ? String(hd.lines).split('\n')
    : [p.department, p.college, p.university, ct.address, ct.phone ? 'Phone: ' + ct.phone : '', (ct.emails || []).filter(Boolean).length ? 'Email: ' + ct.emails.filter(Boolean).join(', ') : '', ...(hd.websites || '').split('\n')].filter((x) => String(x || '').trim());
  const name = hd.name || p.name || '';
  const sections = (cv.sections || []).map((sec, i) => sectionHtml(sec, c, o, 0, i)).join('');
  const footer = `${esc(name)}, CV`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(name)}, CV</title>
<style>
@page { size: ${size}; margin: 0.9in 0.9in 0.8in;
  @bottom-left { content: "${footer.replace(/"/g, '')}"; font: 9pt 'Times New Roman', serif; color: #555; }
  @bottom-right { content: counter(page) " of " counter(pages); font: 9pt 'Times New Roman', serif; color: #555; } }
body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.32; color: #111; max-width: 6.8in; margin: 0 auto; padding: ${forWord ? '0' : '24px'}; }
header { display: flex; justify-content: space-between; align-items: flex-start; gap: 18pt; margin: 0 0 14pt; padding-bottom: 10pt; border-bottom: 1.5pt solid #111; }
header img { height: 46pt; width: auto; }
h1 { font-size: 20pt; margin: 0 0 4pt; font-weight: 700; }
.contact { margin: 0; font-size: 11pt; line-height: 1.35; }
h2 { font-size: 13pt; margin: 16pt 0 6pt; text-transform: uppercase; letter-spacing: .03em; border-bottom: .6pt solid #111; padding-bottom: 2pt; break-after: avoid; }
h3 { font-size: 12pt; margin: 10pt 0 4pt; break-after: avoid; }
h4 { font-size: 12pt; font-weight: 700; font-style: italic; margin: 8pt 0 3pt; break-after: avoid; }
p { margin: 0 0 6pt; text-align: justify; }
ol, ul { margin: 0 0 6pt; padding-left: 26pt; }
li { margin: 0 0 4pt; padding-left: 2pt; break-inside: avoid; }
section.d1 { margin-left: 0; }
section.d2 { margin-left: 12pt; }
.updated { margin-top: 18pt; font-size: 10pt; color: #555; }
@media print { body { padding: 0; } }
</style></head><body>
<header><div><h1>${esc(name)}</h1><p class="contact">${contact.map(esc).join('<br>')}</p></div>${hd.showLogo && logoUrl ? `<img src="${esc(logoUrl)}" alt="">` : ''}</header>
${sections}
<p class="updated">Updated ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}.</p>
</body></html>`;
}

/** Rough page count: about 46 lines a page in his format. */
export function estimateFull(c) {
  const o = { bold: esc };
  let n = 8;
  const walk = (sec, depth) => {
    if (!sec || sec.leaveOut) return;
    n += sec.title ? 2 : 0;
    n += Math.ceil(String(sec.text || '').length / 95);
    for (const l of lines(sec, c, o)) n += Math.max(1, Math.ceil(l.html.replace(/<[^>]+>/g, '').length / 88)) + 0.25;
    if (sec.byYear) n += new Set(lines(sec, c, o).map((l) => l.year)).size * 1.4;
    (sec.parts || []).forEach((p) => walk(p, depth + 1));
  };
  (c.cv?.sections || []).forEach((s) => walk(s, 0));
  return Math.max(1, Math.ceil(n / 46));
}
