// DiMoLab Publications: every paper with smart search (synonyms, close spellings, best match),
// area filters, Jump to year, BibTeX export, Copy citation and Download PDF.
import { bootLab, esc, txt, href, fill, papers, areaMap, studentKeys, authorTokens, authorsHtml, url, keepNames, arrange } from '../lab-common.js';
import { search, nz, reEsc } from '../paper-search.js';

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
// Papers that are submitted or in revision: their own group, searched and filtered like the rest.
const subs = (c.submitted || []).filter((p) => txt(p.title)).map((p, i) => ({ ...p, id: 'sub' + i, year: 0, venue: '', au: authorTokens(p.authors, keys) }));
const h = location.hash.slice(1);
if (areas[h]) state.filter = h;
// publications.html?q=dengue opens with that search, as used by the Research areas list.
const q0 = new URLSearchParams(location.search).get('q');
if (q0) state.q = q0.slice(0, 100);

const SEARCH_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4" stroke-linecap="round"/></svg>';
const DL_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const chips = [{ id: 'all', name: L.allLabel || 'All papers' }, ...Object.values(areas)].map((a) => {
  const n = a.id === 'all' ? all.length : all.filter((p) => p.theme === a.id).length;
  if (!n) return '';
  return `<button type="button" class="chip2" id="${esc(a.id)}" data-f="${esc(a.id)}" aria-pressed="${a.id === state.filter}">${a.color ? `<span class="dot" style="background:${esc(a.color)}"></span>` : ''}${esc(a.name)} <span class="n">${n}</span></button>`;
}).join('');

// Sections he adds himself, under the paper list, in the order and with the Hide switches he chose.
const OWN = arrange(L, {}).html;
const HIDE = new Set(L.hidden || []);
document.getElementById('main').innerHTML = `<div class="pb-top"><h1 class="lab-h1">${esc(L.title)}</h1>${txt(L.lead) ? `<p class="lab-lead">${esc(fill(L.lead, { n: all.length, first }))}</p>` : ''}
<div class="card pb-tools"><div class="pb-row" style="flex-wrap:wrap"><label class="pb-search"><span class="sr-only">${esc(L.searchLabel)}</span>${SEARCH_ICON}<input id="pb-q" value="${esc(state.q)}" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(L.searchPlaceholder)}" data-short="${esc(L.searchPlaceholderShort || L.searchPlaceholder)}"></label>
<button type="button" class="pb-btn" id="pb-sort" aria-live="polite"></button><button type="button" class="pb-bib" id="pb-bib">${DL_ICON}${esc(L.bibtexLabel)}</button></div>
<div class="chips" role="group" aria-label="Research area">${chips}</div>
<div class="pb-meta"><div><span id="pb-count" aria-live="polite"></span><span class="also" id="pb-also"></span></div>
<div class="pb-key"><span><strong style="color:var(--ink)">${esc(c.lab?.publications?.boldName || 'N. K. Vaidya')}</strong> ${esc(L.boldNote)}</span><span><span class="st-u">${esc(L.studentWord)}</span> ${esc(L.studentNote)}</span>${L.researchLinkLabel ? `<a class="tlink"${href(L.researchLinkHref)}>${esc(L.researchLinkLabel)}</a>` : ''}</div></div></div></div>
<div class="lab-wrap lab-cols"><div id="pb-out"></div><aside class="lab-rail" id="pb-rail"><nav aria-label="${esc(L.jumpLabel)}"><div class="rt">${esc(L.jumpLabel)}</div><div class="years" id="pb-years"></div></nav></aside></div>${OWN ? `<div class="lab-wrap lab-own">${OWN}</div>` : ''}`;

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
  const subRows = search(subs.filter((p) => state.filter === 'all' || p.theme === state.filter), state.q, L.synonyms, names).rows;
  const plus = subRows.length ? fill(L.submittedCount || ', plus {n} submitted', { n: subRows.length }) : '';
  document.getElementById('pb-count').textContent = (rows.length === all.length ? `Showing all ${all.length} papers` : `Showing ${rows.length} of ${all.length} papers`) + plus;
  const ex = r.extra.slice(0, 4);
  document.getElementById('pb-also').textContent = r.searching && rows.length ? (ex.length ? 'Also searched ' + ex.join(', ') : '') + (r.fuzzy ? (ex.length ? ', and close spellings' : 'Including close spellings') : '') : '';
  const byYear = mode !== 'best';
  let prev = null; let html = '';
  const subHtml = subRows.length && !HIDE.has('submitted') ? `<h2 class="pb-year pb-sub" id="y-submitted">${esc(L.submittedHeading || 'Submitted')}</h2>${txt(L.submittedNote) ? `<p class="pb-sub-note">${esc(L.submittedNote)}</p>` : ''}<ol class="pb-list">${subRows.map(({ p, hits }) => {
    const a = areas[p.theme];
    return `<li class="paper"><span class="dot" style="background:${esc(a?.color || '#B9B4A8')}" aria-hidden="true"></span><div>
<h3>${keepNames(mark(p.title, hits))}</h3><div class="au">${authorsHtml(p.au)}</div><div class="ve">${esc(p.status || 'Submitted')}${a ? `<span class="ar">${esc(a.name)}</span>` : ''}</div></div></li>`;
  }).join('')}</ol>` : '';
  if (!rows.length && !subRows.length) {
    html = `<div class="card pb-none"><p style="margin:0 0 14px">${esc(fill(L.noneText, { q: state.q.trim() }))}</p><button type="button" class="lbtn lbtn-o" id="pb-clear">${esc(L.showAllLabel)}</button></div>`;
  } else {
    html = '<ol class="pb-list">' + rows.map(({ p, hits }) => {
      let head = '';
      if (byYear && p.year !== prev) { head = `</ol><h2 class="pb-year" id="y-${p.year}">${p.year}</h2><ol class="pb-list">`; prev = p.year; }
      const a = areas[p.theme];
      const link = p.doi ? 'https://doi.org/' + p.doi : 'https://scholar.google.com/scholar?q=' + encodeURIComponent('"' + p.title + '"');
      return head + `<li class="paper"><span class="dot" style="background:${esc(a?.color || '#B9B4A8')}" aria-hidden="true"></span><div>
<h3>${keepNames(mark(p.title, hits))}</h3><div class="au">${authorsHtml(p.au)}</div><div class="ve">${esc(p.venue)}${byYear ? '' : `, ${p.year}`}${a ? `<span class="ar">${esc(a.name)}</span>` : ''}</div>
<div class="acts"><a href="${esc(link)}" target="_blank" rel="noopener">${esc(p.doi ? L.readLabel : L.scholarLabel)}<span class="sr-only">, ${esc(p.title)}</span></a>${p.pdf ? `<a href="${esc(url(p.pdf))}" download>${esc(L.pdfLabel)}<span class="sr-only">, ${esc(p.title)}</span></a>` : ''}<button type="button" data-copy="${esc(p.id)}">${esc(L.copyLabel)}</button></div></div></li>`;
    }).join('') + '</ol>';
    html = html.replace(/^<ol class="pb-list"><\/ol>/, '');
  }
  // Submitted papers come first when newest are first, and last when oldest are first.
  if (rows.length || subRows.length) html = mode === 'old' ? html + subHtml : subHtml + html;
  out.innerHTML = html;
  const ys = [...new Set(state.list.map((p) => p.year))];
  const jump = ys.map((y) => `<a href="#y-${y}">${y}</a>`);
  if (subRows.length) jump[mode === 'old' ? 'push' : 'unshift'](`<a class="wide" href="#y-submitted">${esc(L.submittedJump || 'Submitted')}</a>`);
  document.getElementById('pb-rail').hidden = !byYear || !jump.length;
  yearsBox.innerHTML = jump.join('');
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
{ // A shorter hint on narrow screens, so it is never cut off.
  const q = document.getElementById('pb-q'), long = q.placeholder, mq = matchMedia('(max-width: 600px)');
  const fit = () => { q.placeholder = mq.matches ? q.dataset.short : long; };
  fit(); mq.addEventListener?.('change', fit);
}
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
