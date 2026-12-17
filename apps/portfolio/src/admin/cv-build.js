// Builds the CV from the site content. Used by the CV screen; the public site may import it too.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const PLACEHOLDER = /\b(to add|to confirm)\b/i;
const clean = (s) => (s && !PLACEHOLDER.test(String(s)) ? String(s) : '');
const yearOf = (v) => { const m = String(v ?? '').match(/(19|20)\d{2}/g); return m ? Number(m[m.length - 1]) : 0; };
const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');

export const MODES = ['None', 'Selected', 'Recent', 'All'];

/** Sections: id, name, items(c), line(item) html, lines per item, how many count as Selected. */
export const CV_SECTIONS = [
  { id: 'education', name: 'Contact and education', count: (n) => n + (n === 1 ? ' degree' : ' degrees'), items: (c) => c.about?.education || [], per: 1, sel: 99,
    line: (e) => `<b>${esc(e.year)}</b> ${esc(e.degree)}, ${esc(e.place)}` },
  { id: 'positions', name: 'Positions', count: (n) => n + (n === 1 ? ' position' : ' positions'), items: (c) => c.about?.positions || [], per: 1, sel: 4,
    line: (e) => `<b>${esc(e.years)}</b> ${esc(e.title)}, ${esc(e.place)}` },
  { id: 'honors', name: 'Honors and awards', count: (n) => n + (n === 1 ? ' award' : ' awards'), items: (c) => c.about?.honors || [], per: 1, sel: 5,
    line: (e) => `<b>${esc(e.year)}</b> ${esc(e.title)}${e.detail ? ', ' + esc(e.detail) : ''}${e.major ? ' <span class="major">Major honor</span>' : ''}` },
  { id: 'grants', name: 'Research grants', count: (n, c) => n + (n === 1 ? ' grant' : ' grants') + ', ' + money((c.grants || []).reduce((a, g) => a + (Number(g.amount) || 0), 0)), items: (c) => c.grants || [], per: 2, sel: 3,
    line: (e) => `<b>${esc(e.years)}</b> ${esc(e.title)}. ${esc(e.funder)}. ${esc(e.role)}${e.amount ? ', ' + money(e.amount) : ''}` },
  { id: 'publications', name: 'Publications', count: (n) => n + (n === 1 ? ' paper' : ' papers'), items: (c) => c.publications || [], per: 2, sel: 6,
    line: (e, o) => `${o.bold(clean(e.authors))}${clean(e.authors) ? ' ' : ''}(${esc(e.year)}). ${esc(clean(e.title) || e.title)}. <i>${esc(e.venue)}</i>.${e.doi ? ' doi:' + esc(e.doi) : ''}` },
  { id: 'talks', name: 'Invited talks', count: (n, c) => (c.news?.talksTotal ? c.news.talksTotal + ' talks, ' + n + ' listed' : n + ' talks'), items: (c) => c.news?.talks || [], per: 1, sel: 5,
    line: (e) => `<b>${esc(e.date)}</b> ${esc(e.kind)}, ${esc(e.venue)}` },
  { id: 'teaching', name: 'Teaching', count: (n) => n + (n === 1 ? ' class' : ' classes'), items: (c) => c.teaching?.courses || [], per: 1, sel: 5,
    line: (e) => `<b>${esc(e.code)}</b> ${esc(e.title)}${e.when ? ', ' + esc(e.when) : ''}` },
  { id: 'students', name: 'Students mentored', count: (n) => n + (n === 1 ? ' student' : ' students'), per: 1, sel: 6,
    items: (c) => {
      const p = c.teaching?.panels || {};
      const rows = [...(p.phd?.rows || []).map((r) => ({ ...r, level: 'PhD' })), ...(p.ms?.rows || []).map((r) => ({ ...r, level: 'MS' })), ...(p.ug?.rows || []).map((r) => ({ ...r, level: 'Undergraduate', name: r.names }))];
      return rows.length ? rows : (c.about?.mentoring || []);
    },
    line: (e) => `${e.level ? '<b>' + esc(e.level) + '</b> ' : ''}${esc(e.name)}${e.where ? ', ' + esc(e.where) : ''}${e.years || e.year ? ', ' + esc(e.years || e.year) : ''}${e.topic ? '. ' + esc(e.topic) : ''}${e.detail ? ', ' + esc(e.detail) : ''}` },
  { id: 'service', name: 'Service and editorial work', count: (n) => n + (n === 1 ? ' role' : ' roles'), items: (c) => c.about?.service || [], per: 1, sel: 4,
    line: (e) => `${esc(e.title)}${e.detail ? ', ' + esc(e.detail) : ''}` },
  { id: 'press', name: 'Press', count: (n) => n + (n === 1 ? ' story' : ' stories'), items: (c) => c.news?.press || [], per: 1, sel: 3,
    line: (e) => `<b>${esc(e.year)}</b> ${esc(e.outlet)}. ${esc(e.text)}` },
];

export const PRESETS = [
  { name: 'One page', d: 'For applications and bios', modes: [3, 1, 1, 1, 1, 0, 0, 0, 0, 0] },
  { name: 'Two pages', d: 'For nominations and grants', modes: [3, 1, 1, 1, 1, 1, 1, 1, 1, 0] },
  { name: 'Three pages', d: 'A fuller picture, recent work', modes: [3, 3, 2, 3, 2, 1, 2, 1, 2, 1] },
  { name: 'Full CV', d: 'In your own format, every section', modes: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3] },
];

export const DEFAULT_CV = { preset: 3, modes: null, style: 'classic', paper: 'letter', boldName: true, useOnSite: true };

export function cvSettings(c) {
  const s = { ...DEFAULT_CV, ...(c.settings?.cv || {}) };
  if (!Array.isArray(s.modes) || s.modes.length !== CV_SECTIONS.length) s.modes = PRESETS[s.preset ?? 3].modes.slice();
  return s;
}

/** Items for one section and mode index. */
export function pickItems(sec, c, mode) {
  const all = sec.items(c).filter((x) => x && typeof x === 'object');
  if (!mode) return [];
  if (mode === 3) return all;
  const flagged = all.filter((x) => x.major || x.featured === true || (Array.isArray(x.pinned) ? x.pinned.length : x.pinned === true));
  if (mode === 1) {
    const rest = all.filter((x) => !flagged.includes(x));
    return [...flagged, ...rest].slice(0, Math.max(sec.sel, flagged.length));
  }
  const cut = new Date().getFullYear() - 5;
  const recent = all.filter((x) => yearOf(x.year ?? x.years ?? x.date ?? x.when) >= cut);
  return recent.length >= Math.min(sec.sel, all.length) ? recent : all.slice(0, sec.sel);
}

const LINES_PER_PAGE = { letter: 54, a4: 58 };

/** Page estimate and thumbnail plan. */
export function estimate(c, s) {
  const per = LINES_PER_PAGE[s.paper] || 54;
  const blocks = CV_SECTIONS.map((sec, i) => ({ n: pickItems(sec, c, s.modes[i]).length * sec.per })).filter((b) => b.n > 0);
  const pages = [];
  let page = { first: true, blocks: [], used: 4 };
  for (const b of blocks) {
    let left = b.n;
    while (left > 0) {
      const room = per - page.used;
      if (room < 3) { pages.push(page); page = { first: false, blocks: [], used: 0 }; continue; }
      const take = Math.min(left, room - 2);
      page.blocks.push(take);
      page.used += take + 2;
      left -= take;
    }
  }
  pages.push(page);
  return { pages: pages.length, plan: pages };
}

function boldName(person) {
  const last = String(person?.name || 'Vaidya').trim().split(/\s+/).pop();
  const re = new RegExp('((?:[A-Z]\\.\\s?-?)+\\s?' + last + '|' + String(person?.name || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '|' + last + ',?\\s(?:[A-Z]\\.?\\s?)+)', 'g');
  return (authors) => esc(authors).replace(re, '<b>$1</b>');
}

/** Full CV as a standalone HTML document. */
export function buildCvHtml(c, s = cvSettings(c), { forWord = false } = {}) {
  const p = c.person || {};
  const ct = c.contact || {};
  const bold = s.boldName ? boldName(p) : esc;
  const modern = s.style === 'modern';
  const accent = modern ? '#A6192E' : '#16181D';
  const font = modern ? "'IBM Plex Sans', Arial, sans-serif" : "'Times New Roman', Georgia, serif";
  const size = s.paper === 'a4' ? 'A4' : 'letter';
  const contactBits = [p.fullTitle || p.titleLine1, p.department, p.university, ct.address, (ct.emails || []).filter(Boolean).join(', '), ct.phone, c.links?.scholar ? 'Google Scholar: ' + c.links.scholar : ''].filter(Boolean);
  const body = CV_SECTIONS.map((sec, i) => {
    const items = pickItems(sec, c, s.modes[i]);
    if (!items.length) return '';
    return `<h2>${esc(sec.name)}</h2><ol class="${sec.id === 'publications' ? 'num' : ''}">${items.map((e) => `<li>${sec.line(e, { bold })}</li>`).join('')}</ol>`;
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(p.name || 'CV')}, CV</title>
<style>
@page { size: ${size}; margin: 0.8in 0.8in; }
body { font-family: ${font}; font-size: 11pt; line-height: 1.4; color: #16181D; max-width: 7in; margin: 0 auto; padding: ${forWord ? '0' : '24px'}; }
h1 { font-size: 22pt; margin: 0 0 4pt; font-weight: ${modern ? 600 : 400}; color: ${accent}; }
.contact { margin: 0 0 14pt; color: #3F444C; font-size: 10pt; }
h2 { font-size: 12pt; margin: 14pt 0 6pt; padding-bottom: 2pt; border-bottom: 1px solid ${modern ? '#A6192E' : '#16181D'}; color: ${accent}; text-transform: ${modern ? 'none' : 'uppercase'}; letter-spacing: ${modern ? '0' : '.04em'}; font-weight: 600; }
ol { margin: 0; padding: 0; list-style: none; }
ol.num { list-style: decimal; padding-left: 22pt; }
li { margin: 0 0 4pt; break-inside: avoid; }
.major { font-size: 9pt; color: #A6192E; border: 1px solid #A6192E; padding: 0 3pt; }
.foot { margin-top: 18pt; font-size: 9pt; color: #6C717A; }
@media print { body { padding: 0; } }
</style></head><body>
<h1>${esc(p.name || '')}</h1>
<p class="contact">${contactBits.map(esc).join('<br>')}</p>
${body}
<p class="foot">Updated ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}.</p>
</body></html>`;
}

/** Open a print ready CV in a new window and start printing (Save as PDF). */
export function printCv(c, s) {
  return printHtml(buildCvHtml(c, s));
}

/** Open any CV document in a new window and start printing. */
export function printHtml(html) {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => { try { w.print(); } catch { /* the person can print from the menu */ } }, 300);
  return true;
}

/** Download the CV as a Word file (.doc) that Word opens and edits. */
export function downloadWord(c, s) {
  downloadHtmlAsWord(buildCvHtml(c, s, { forWord: true }), c.person?.name);
}

/** Save a CV document as a Word file (.doc). */
export function downloadHtmlAsWord(doc, name) {
  const html = doc.replace('<html lang="en">', '<html lang="en" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">');
  const blob = new Blob(['﻿', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = String(name || 'CV').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-CV.doc';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
