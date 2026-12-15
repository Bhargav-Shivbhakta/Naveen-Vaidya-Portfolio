// DiMoLab Publications: every paper with smart search (synonyms, close spellings, best match),
// area filters, Jump to year, BibTeX export, Copy citation and Download PDF.
import { bootLab, esc, txt, href, fill, papers, areaMap, studentKeys, authorTokens, authorsHtml, url } from '../lab-common.js';

const nz = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function edits(x, y) {
  if (Math.abs(x.length - y.length) > 2) return 9;
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return d[x.length][y.length];
}

/** Search papers. Returns { rows: [{p, score, hits}], extra: [...synonyms used], fuzzy, searching }. */
export function search(list, q, syn, areaNames) {
  let rest = ' ' + nz(q).trim() + ' ';
  const needs = []; const extra = new Set(); let fuzzy = false;
  const SYN = {}; for (const [k, v] of Object.entries(syn || {})) SYN[nz(k)] = (v || []).map(nz);
  Object.keys(SYN).filter((k) => k.includes(' ')).forEach((k) => { if (rest.includes(' ' + k + ' ')) { needs.push([k, ...SYN[k]]); rest = rest.replace(' ' + k + ' ', ' '); } });
  rest.split(/[\s,]+/).filter(Boolean).forEach((w) => {
    const alts = [w];
    if (w.length > 4 && w.endsWith('s')) alts.push(w.slice(0, -1));
    (SYN[w] || SYN[w.replace(/s$/, '')] || []).forEach((x) => alts.push(x));
    needs.push(alts);
  });
  const rows = [];
  for (const p of list) {
    if (!needs.length) { rows.push({ p, score: 0, hits: [] }); continue; }
    const F = { t: nz(p.title), a: nz(p.authors), v: nz(p.venue), y: String(p.year), g: nz((p.tags || '') + ' ' + (p.theme === 'more' ? '' : areaNames[p.theme] || '')) };
    const toks = (F.t + ' ' + F.a + ' ' + F.v).split(/[^a-z0-9]+/).filter((x) => x.length > 3);
    let score = 0; const hits = []; let ok = true;
    for (const alts of needs) {
      let best = 0;
      alts.forEach((w, i) => {
        const isSyn = i > 0 && !alts[0].startsWith(w);
        const clean = w.replace(/[^a-z0-9 -]/g, '');
        if (!clean) return;
        const has = clean.length <= 3 ? (x) => new RegExp('(^|[^a-z0-9])' + reEsc(clean) + '([^a-z0-9]|$)').test(x) : (x) => x.includes(clean);
        let sc = 0;
        if (F.y === clean) sc = 4;
        if (has(F.t)) { sc = Math.max(sc, 3); hits.push(clean); }
        if (has(F.a)) sc = Math.max(sc, 3);
        if (has(F.g)) sc = Math.max(sc, 2);
        if (has(F.v)) sc = Math.max(sc, 1);
        if (sc && isSyn) { sc -= 0.5; extra.add(w); }
        best = Math.max(best, sc);
      });
      if (!best && alts[0].length >= 5) {
        const w = alts[0]; const lim = w.length >= 10 ? 2 : 1;
        const t = toks.find((x) => edits(w, x) <= lim);
        if (t) { best = 1.5; hits.push(t); fuzzy = true; }
      }
      if (!best) { ok = false; break; }
      score += best;
    }
    if (ok) rows.push({ p, score, hits });
  }
  return { rows, extra: [...extra], fuzzy, searching: needs.length > 0 };
}

function mark(title, hits) {
  const terms = [...new Set(hits.filter((h) => h.length > 1))].sort((a, b) => b.length - a.length);
  if (!terms.length) return esc(title);
  const re = new RegExp('(' + terms.map(reEsc).join('|') + ')', 'ig');
  return title.split(re).filter((x) => x !== '').map((x) => (terms.includes(nz(x)) ? `<mark>${esc(x)}</mark>` : esc(x))).join('');
}

export function citation(p) {
  return `${p.authors} (${p.year}). ${p.title}. ${p.venue}.${p.doi ? ' https://doi.org/' + p.doi : ''}`;
}

export function bibtex(list) {
  const clean = (x) => String(x || '').replace(/[{}]/g, '');
  const used = new Set();
  return list.map((p) => {
    const first = (String(p.authors).split(',')[0] || 'paper').trim().split(/\s+/).pop().normalize('NFD').replace(/[^A-Za-z]/g, '');
    const word = (p.title.split(/\s+/).find((w) => w.replace(/[^A-Za-z]/g, '').length > 3) || 'paper').replace(/[^A-Za-z]/g, '').toLowerCase();
    let k = first + p.year + word; let n = 2; while (used.has(k)) k = first + p.year + word + n++; used.add(k);
    const f = [`  author = {${clean(String(p.authors).split(/\s*,\s*/).join(' and '))}}`, `  title = {${clean(p.title)}}`, `  journal = {${clean(p.journal || p.venue)}}`, `  year = {${p.year}}`];
    if (p.doi) f.push(`  doi = {${p.doi}}`);
    return `@article{${k},\n${f.join(',\n')}\n}`;
  }).join('\n\n') + '\n';
}

main();

async function main() {
const c = await bootLab('publications');
const L = c.lab?.publications || {};
const areas = areaMap(c);
const names = {}; Object.values(areas).forEach((a) => { names[a.id] = a.name; });
const keys = studentKeys(c);
const all = papers(c).map((p, i) => ({ ...p, id: p.id || 'p' + i, au: authorTokens(p.authors, keys) }));
const first = all.length ? Math.min(...all.map((p) => p.year || 9999)) : '';
const state = { filter: 'all', q: '', sort: null, list: all };
const h = location.hash.slice(1);
if (areas[h]) state.filter = h;

const SEARCH_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4" stroke-linecap="round"/></svg>';
const DL_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const chips = [{ id: 'all', name: L.allLabel || 'All papers' }, ...Object.values(areas)].map((a) => {
  const n = a.id === 'all' ? all.length : all.filter((p) => p.theme === a.id).length;
  if (!n) return '';
  return `<button type="button" class="chip2" id="${esc(a.id)}" data-f="${esc(a.id)}" aria-pressed="${a.id === state.filter}">${a.color ? `<span class="dot" style="background:${esc(a.color)}"></span>` : ''}${esc(a.name)} <span class="n">${n}</span></button>`;
}).join('');

document.getElementById('main').innerHTML = `<div class="pb-top"><h1 class="lab-h1">${esc(L.title)}</h1>${txt(L.lead) ? `<p class="lab-lead">${esc(fill(L.lead, { n: all.length, first }))}</p>` : ''}
<div class="card pb-tools"><div class="pb-row" style="flex-wrap:wrap"><label class="pb-search"><span class="sr-only">${esc(L.searchLabel)}</span>${SEARCH_ICON}<input id="pb-q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(L.searchPlaceholder)}"></label>
<button type="button" class="pb-btn" id="pb-sort" aria-live="polite"></button><button type="button" class="pb-bib" id="pb-bib">${DL_ICON}${esc(L.bibtexLabel)}</button></div>
<div class="chips" role="group" aria-label="Research area">${chips}</div>
<div class="pb-meta"><div><span id="pb-count" aria-live="polite"></span><span class="also" id="pb-also"></span></div>
<div class="pb-key"><span><strong style="color:var(--ink)">${esc(c.lab?.people?.director?.name || 'Naveen K. Vaidya')}</strong> ${esc(L.boldNote)}</span><span><span class="st-u">${esc(L.studentWord)}</span> ${esc(L.studentNote)}</span>${L.researchLinkLabel ? `<a class="tlink"${href(L.researchLinkHref)}>${esc(L.researchLinkLabel)}</a>` : ''}</div></div></div></div>
<div class="lab-wrap lab-cols"><div id="pb-out"></div><aside class="lab-rail" id="pb-rail"><nav aria-label="${esc(L.jumpLabel)}"><div class="rt">${esc(L.jumpLabel)}</div><div class="years" id="pb-years"></div></nav></aside></div>`;

const out = document.getElementById('pb-out'), yearsBox = document.getElementById('pb-years');

function draw() {
  const pool = all.filter((p) => state.filter === 'all' || p.theme === state.filter);
  const r = search(pool, state.q, L.synonyms, names);
  const mode = r.searching ? (state.sort || 'best') : (state.sort === 'old' ? 'old' : 'new');
  const rows = r.rows.slice();
  if (mode === 'best') rows.sort((a, b) => b.score - a.score || b.p.year - a.p.year);
  else if (mode === 'old') rows.sort((a, b) => a.p.year - b.p.year);
  else rows.sort((a, b) => b.p.year - a.p.year);
  state.list = rows.map((x) => x.p);
  document.getElementById('pb-sort').textContent = (L.sortLabels || {})[mode] || mode;
  document.getElementById('pb-count').textContent = rows.length === all.length ? `Showing all ${all.length} papers` : `Showing ${rows.length} of ${all.length} papers`;
  const ex = r.extra.slice(0, 4);
  document.getElementById('pb-also').textContent = r.searching && rows.length ? (ex.length ? 'Also searched ' + ex.join(', ') : '') + (r.fuzzy ? (ex.length ? ', and close spellings' : 'Including close spellings') : '') : '';
  const byYear = mode !== 'best';
  let prev = null; let html = '';
  if (!rows.length) {
    html = `<div class="card pb-none"><p style="margin:0 0 14px">${esc(fill(L.noneText, { q: state.q.trim() }))}</p><button type="button" class="lbtn lbtn-o" id="pb-clear">${esc(L.showAllLabel)}</button></div>`;
  } else {
    html = '<ol class="pb-list">' + rows.map(({ p, hits }) => {
      let head = '';
      if (byYear && p.year !== prev) { head = `</ol><h2 class="pb-year" id="y-${p.year}">${p.year}</h2><ol class="pb-list">`; prev = p.year; }
      const a = areas[p.theme];
      const link = p.doi ? 'https://doi.org/' + p.doi : 'https://scholar.google.com/scholar?q=' + encodeURIComponent('"' + p.title + '"');
      return head + `<li class="paper"><span class="dot" style="background:${esc(a?.color || '#B9B4A8')}" aria-hidden="true"></span><div>
<h3>${mark(p.title, hits)}</h3><div class="au">${authorsHtml(p.au)}</div><div class="ve">${esc(p.venue)}${byYear ? '' : `, ${p.year}`}${a && p.theme !== 'more' ? `<span class="ar">${esc(a.name)}</span>` : ''}</div>
<div class="acts"><a href="${esc(link)}" target="_blank" rel="noopener">${esc(p.doi ? L.readLabel : L.scholarLabel)}<span class="sr-only">, ${esc(p.title)}</span></a>${p.pdf ? `<a href="${esc(url(p.pdf))}" download>${esc(L.pdfLabel)}<span class="sr-only">, ${esc(p.title)}</span></a>` : ''}<button type="button" data-copy="${esc(p.id)}">${esc(L.copyLabel)}</button></div></div></li>`;
    }).join('') + '</ol>';
    html = html.replace(/^<ol class="pb-list"><\/ol>/, '');
  }
  out.innerHTML = html;
  const ys = [...new Set(state.list.map((p) => p.year))];
  document.getElementById('pb-rail').hidden = !byYear || !ys.length;
  yearsBox.innerHTML = ys.map((y) => `<a href="#y-${y}">${y}</a>`).join('');
  spy();
}

function spy() {
  const heads = [...out.querySelectorAll('.pb-year')];
  const mark = Math.min(innerHeight * 0.35, 320); let cur = '';
  heads.forEach((e) => { if (e.getBoundingClientRect().top <= mark) cur = e.id; });
  if (!cur && heads[0]) cur = heads[0].id;
  yearsBox.querySelectorAll('a').forEach((a) => { if (a.getAttribute('href') === '#' + cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}
addEventListener('scroll', spy, { passive: true });

let t;
document.getElementById('pb-q').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value; state.sort = null; draw(); }, 120); });
document.getElementById('pb-sort').addEventListener('click', () => {
  const searching = search([], state.q, L.synonyms, names).searching;
  const order = searching ? ['best', 'new', 'old'] : ['new', 'old'];
  const cur = searching ? (state.sort || 'best') : (state.sort === 'old' ? 'old' : 'new');
  state.sort = order[(order.indexOf(cur) + 1) % order.length]; draw();
});
document.querySelector('.chips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  state.filter = b.dataset.f;
  document.querySelectorAll('.chip2').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  history.replaceState(null, '', state.filter === 'all' ? location.pathname + location.search : '#' + state.filter);
  draw();
});
out.addEventListener('click', async (e) => {
  if (e.target.id === 'pb-clear') { state.q = ''; state.filter = 'all'; state.sort = null; document.getElementById('pb-q').value = ''; document.querySelectorAll('.chip2').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.f === 'all'))); draw(); return; }
  const b = e.target.closest('[data-copy]'); if (!b) return;
  const p = all.find((x) => x.id === b.dataset.copy);
  try { await navigator.clipboard.writeText(citation(p)); } catch { /* the browser may block the clipboard */ }
  b.textContent = L.copiedLabel || 'Copied';
  setTimeout(() => { b.textContent = L.copyLabel; }, 2000);
});
document.getElementById('pb-bib').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bibtex(state.list)], { type: 'application/x-bibtex' }));
  a.download = L.bibtexFile || 'publications.bib';
  document.body.appendChild(a); a.click(); a.remove();
});

addEventListener('hashchange', () => {
  const k = location.hash.slice(1);
  if (!areas[k] && k !== 'all') return;
  state.filter = areas[k] ? k : 'all';
  document.querySelectorAll('.chip2').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.f === state.filter)));
  draw();
});
draw();
if (/^y-\d{4}$/.test(h)) document.getElementById(h)?.scrollIntoView();
}
