// DiMoLab research page: hero, scale band, themes, funding, searchable publications.
import '../../styles/lab.css';
import { boot, esc, escLines, url, lists, money, numberWord, fill, shown, isPlaceholder, wireTabs, scrollSpy } from '../common.js';
import { curves } from '../lab-curves.js';

const SCALE_ICONS = {
  cell: '<circle cx="20" cy="20" r="14"/><circle cx="16" cy="17" r="3"/><circle cx="25" cy="23" r="2"/>',
  network: '<circle cx="10" cy="14" r="4"/><circle cx="30" cy="14" r="4"/><circle cx="20" cy="28" r="4"/><path d="M13 16 L18 25 M27 16 L22 25 M14 14 H26"/>',
  wave: '<path d="M4 28 C10 18 14 18 20 24 C26 30 30 26 36 14"/><path d="M28 6 L28 12 M25 9 H31"/>',
  bars: '<path d="M6 32 V22 M14 32 V14 M22 32 V18 M30 32 V8"/><path d="M4 34 H36"/>',
};

/** Papers that can be shown: a title that is not a placeholder. */
function visiblePubs(c) {
  return (c.publications || []).filter((p) => p.title && !isPlaceholder(p.title))
    .map((p) => ({ ...p, authors: shown(p.authors) }))
    .sort((a, b) => (b.year || 0) - (a.year || 0));
}

function header(c) {
  const lab = c.lab || {}, h = lab.header || {}, p = c.person || {};
  const nav = (h.nav || []).map((n) => n.current
    ? `<a class="ln cur" href="${esc(n.href || 'research.html')}" aria-current="page">${esc(n.label)}</a>`
    : n.href ? `<a class="ln" href="${esc(url(n.href))}">${esc(n.label)}</a>`
      : `<span class="ln off" aria-disabled="true">${esc(n.label)}</span>`).join('');
  return `<a class="skip-link" href="#main">Skip to content</a><div class="wrap"><header class="lab-head">
<a class="lab-brand" href="research.html"><img src="${esc(url(p.logoReversed))}" alt="" width="160" height="40"><span>${escLines(h.name || 'DiMoLab')}</span></a>
<nav aria-label="DiMoLab" class="lab-nav">${nav}<a class="lab-person" href="${esc(url('index.html'))}">${esc(h.personLabel || p.name)}</a></nav>
</header></div>`;
}

function render(c) {
  const lab = c.lab || {}, hero = lab.hero || {}, L = lists(c);
  const pubs = visiblePubs(c);
  const themes = lab.themes || [];
  const count = (id) => pubs.filter((p) => p.theme === id).length;
  const grants = c.grants || [];
  const total = grants.reduce((s, g) => s + (Number(g.amount) || 0), 0);
  const since = grants.map((g) => parseInt(g.years, 10)).filter(Boolean).reduce((a, b) => Math.min(a, b), 9999);
  const featured = grants.filter((g) => g.featured).length;

  const stats = (hero.stats || []).map((s) => {
    let v = s.value;
    if (s.auto && s.id === 'papers') v = String(pubs.length);
    return `<div class="hs"><div class="hv">${esc(v)}</div><div class="hl">${esc(s.label)}</div></div>`;
  }).join('');
  const scale = (lab.scale || []).map((k) => `<div class="sc"><svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SCALE_ICONS[k.icon] || ''}</svg><h3>${esc(k.title)}</h3><p>${esc(k.text)}</p><div class="sf">${esc(k.foot)}</div></div>`).join('');

  const tabs = themes.map((t, i) => `<button type="button" role="tab" class="th-tab" id="th-t${i}" aria-controls="th-p${i}" aria-selected="${i === 0}"><span class="thn">${esc(t.name)}</span><span class="thc">${count(t.id)} papers</span></button>`).join('');
  const panels = themes.map((t, i) => `<div role="tabpanel" class="th-panel fade" id="th-p${i}" aria-labelledby="th-t${i}" tabindex="0"${i ? ' hidden' : ''}>
<h3>${esc(t.name)}</h3><p class="th-text">${esc(t.text)}</p>
<div class="kp-h">${esc(lab.keyPapersLabel || 'Key papers')}</div>
<ul class="rule-list kp">${(t.keyPapers || []).map((k) => `<li><div class="kt">${esc(k.title)}</div><div class="kv">${esc(k.venue)}</div></li>`).join('')}</ul>
<a class="text-link see-all" href="#s-publications" data-theme="${esc(t.id)}">${esc(fill(t.seeAll, { n: count(t.id) }))}</a></div>`).join('');

  const rows = grants.map((g) => `<tr><th scope="row">${esc(g.years)}</th><td><div class="gt">${esc(g.title)}</div><div class="gf">${esc(g.funder)}</div></td><td class="gr" data-label="Role">${esc(g.role)}</td><td class="ga" data-label="Amount">${money(g.amount)}</td></tr>`).join('');
  const chips = [['all', 'All', pubs.length]].concat(themes.map((t) => [t.id, t.chip || t.name, count(t.id)]))
    .map(([id, label, n], i) => `<button type="button" class="chip" data-filter="${esc(id)}" aria-pressed="${i === 0}">${esc(label)} ${n}</button>`).join('');
  const rail = (lab.rail || []).map((r) => `<li><a href="#${esc(r.id)}">${esc(r.label)}</a></li>`).join('');

  return `<div class="lab-hero on-dark">
<div class="wrap"><div class="hero-grid"><div><div class="eyebrow">${esc(hero.eyebrow)}</div><h1>${esc(hero.title)}</h1><p>${esc(hero.text)}</p></div>
<div class="curves-wrap">${curves(esc(hero.chartLabel || ''))}</div></div>
<div class="hero-stats">${stats}</div></div></div>
${scale ? `<section class="lab-scale" aria-labelledby="h-scale"><div class="wrap"><h2 id="h-scale">${esc(lab.scaleHeading)}</h2><div class="scale-grid">${scale}</div></div></section>` : ''}
<div class="wrap lab-grid">
<nav class="rail" aria-label="On this page"><div class="rail-h">On this page</div><div class="rail-track"><span class="rail-fill" aria-hidden="true"></span><ul>${rail}</ul></div></nav>
<div class="lab-main">
<section id="s-themes" aria-labelledby="h-th" class="l-sec"><h2 id="h-th" class="section-title">${esc(lab.themesHeading)}</h2>
<div class="th-grid"><div role="tablist" aria-orientation="vertical" aria-label="${esc(lab.themesHeading)}" class="th-list">${tabs}<span class="th-bar" aria-hidden="true"></span></div><div class="th-panels">${panels}</div></div></section>

<section id="funding" aria-labelledby="h-fu" class="l-sec"><h2 id="h-fu" class="section-title">${esc(lab.fundingHeading || 'Funding')}</h2>
<div class="fund-total"><span class="ft-v">${money(total)}</span><span class="ft-t">${esc(fill(lab.fundingText, { since, featuredWord: numberWord(featured) }))}</span></div>
<table class="grant-table"><thead><tr><th scope="col">Years</th><th scope="col">Project and funder</th><th scope="col">Role</th><th scope="col" class="ga">Amount</th></tr></thead><tbody>${rows}</tbody></table>
${shown(c.grantsNote) ? `<p class="fine">${esc(c.grantsNote)}</p>` : ''}</section>

<section id="s-publications" aria-labelledby="h-pu" class="l-sec"><h2 id="h-pu" class="section-title pu-h">${esc(lab.publicationsHeading || 'Publications')}</h2>
<p class="pu-intro">${esc(lab.publicationsIntro)}</p>
<div class="pu-tools"><div class="search"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg>
<label for="pub-q" class="sr-only">Search publications</label><input id="pub-q" type="search" placeholder="${esc(lab.searchPlaceholder)}" autocomplete="off"></div>
<button type="button" class="bib"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"></path></svg>${esc(lab.bibtexLabel || 'Export BibTeX')}</button></div>
<div role="group" aria-label="Filter by topic" class="chips-row">${chips}</div>
<p class="pu-count" aria-live="polite"></p>
<ol class="pub-list"></ol>
<div class="none" hidden></div>
<nav class="pager" aria-label="Publication pages"></nav>
</section>
<div id="res-end" aria-hidden="true"></div>
</div></div>`;
}

function bibtex(list) {
  const key = (p, i) => {
    const first = (p.authors || 'vaidya').split(',')[0].trim().split(/\s+/).pop().replace(/[^A-Za-z]/g, '').toLowerCase() || 'vaidya';
    const word = (p.title.match(/[A-Za-z]{4,}/) || ['paper'])[0].toLowerCase();
    return `${first}${p.year}${word}${i}`;
  };
  const clean = (s) => String(s || '').replace(/[{}]/g, '');
  return list.map((p, i) => {
    const authors = (p.authors || '').split(/,\s*/).filter(Boolean).join(' and ');
    const f = [`  title = {{${clean(p.title)}}}`, authors && `  author = {${clean(authors)}}`, `  journal = {${clean(p.venue)}}`, `  year = {${p.year}}`, p.doi && `  doi = {${clean(p.doi)}}`].filter(Boolean);
    return `@article{${key(p, i)},\n${f.join(',\n')}\n}`;
  }).join('\n\n') + '\n';
}

function wirePubs(c, root) {
  const pubs = visiblePubs(c);
  const per = Math.max(1, Number(lists(c).papersPerPage) || 10);
  const themes = c.lab?.themes || [];
  const st = { filter: 'all', q: '', page: 1, all: false };
  const list = root.querySelector('.pub-list'), countEl = root.querySelector('.pu-count');
  const none = root.querySelector('.none'), pager = root.querySelector('.pager');
  const input = root.querySelector('#pub-q');
  const hay = (p) => `${p.title} ${p.authors} ${p.venue} ${p.year}`.toLowerCase();
  const match = () => pubs.filter((p) => (st.filter === 'all' || p.theme === st.filter) && (!st.q || hay(p).includes(st.q)));

  const draw = () => {
    const res = match();
    const pages = Math.max(1, Math.ceil(res.length / per));
    st.page = Math.min(st.page, pages);
    const slice = st.all ? res : res.slice((st.page - 1) * per, st.page * per);
    let prev = null;
    list.innerHTML = slice.map((p) => {
      const head = p.year !== prev; prev = p.year;
      return `<li>${head ? `<h3 class="py">${esc(p.year)}</h3>` : ''}<div class="pub"><div class="pt">${p.doi ? `<a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : esc(p.title)}</div>${p.authors ? `<div class="pa">${esc(p.authors)}</div>` : ''}<div class="pv">${esc(p.venue)}</div></div></li>`;
    }).join('');
    countEl.textContent = res.length === pubs.length ? `${pubs.length} papers` : `${res.length} of ${pubs.length} papers`;
    none.hidden = res.length > 0;
    if (!res.length) {
      const anywhere = st.q ? pubs.filter((p) => hay(p).includes(st.q)).length : 0;
      const name = (themes.find((t) => t.id === st.filter) || {}).chip;
      if (st.filter !== 'all' && anywhere) {
        none.innerHTML = `No ${esc(name)} papers match “${esc(input.value.trim())}”. <button type="button" class="link-btn">Show ${anywhere} ${anywhere === 1 ? 'match' : 'matches'} in all topics</button>`;
        none.querySelector('button').addEventListener('click', () => setFilter('all'));
      } else none.textContent = 'No papers match. Try another word.';
    }
    // Pagination
    if (st.all || pages <= 1) {
      pager.innerHTML = '';
      pager.hidden = true;
    } else {
      pager.hidden = false;
      const btn = (label, page, attrs = '') => `<button type="button" class="pg" data-page="${page}" ${attrs}>${label}</button>`;
      let h = btn('Previous', st.page - 1, st.page === 1 ? 'disabled' : '');
      for (let i = 1; i <= pages; i++) h += btn(String(i), i, `aria-label="Page ${i}"${i === st.page ? ' aria-current="page"' : ''}`);
      h += btn('Next', st.page + 1, st.page === pages ? 'disabled' : '');
      h += `<button type="button" class="pg pg-all">Show all ${res.length} papers</button>`;
      pager.innerHTML = h;
    }
  };
  const setFilter = (id) => {
    st.filter = id; st.page = 1; st.all = false;
    root.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === id)));
    draw();
  };
  root.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  input.addEventListener('input', () => { st.q = input.value.trim().toLowerCase(); st.page = 1; st.all = false; draw(); });
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.classList.contains('pg-all')) st.all = true; else st.page = Number(b.dataset.page);
    draw();
    root.querySelector('#h-pu').scrollIntoView({ block: 'start' });
    countEl.setAttribute('tabindex', '-1'); countEl.focus({ preventScroll: true });
  });
  root.querySelectorAll('.see-all').forEach((a) => a.addEventListener('click', () => { input.value = ''; st.q = ''; setFilter(a.dataset.theme); }));
  root.querySelector('.bib').addEventListener('click', () => {
    const blob = new Blob([bibtex(match())], { type: 'application/x-bibtex' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'vaidya-publications.bib';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  draw();
}

boot({ active: 'DiMoLab' }).then((c) => {
  document.getElementById('site-header-lab').innerHTML = header(c);
  const main = document.getElementById('main');
  main.innerHTML = render(c);
  const tl = main.querySelector('.th-list');
  if (tl) wireTabs(tl, (tab, i) => tl.style.setProperty('--i', i));
  wirePubs(c, main);
  const links = [...main.querySelectorAll('.rail a')];
  const rail = main.querySelector('.rail');
  scrollSpy({
    links, rail,
    sections: links.map((a) => document.getElementById(a.getAttribute('href').slice(1))),
    start: document.getElementById('s-themes'), end: document.getElementById('res-end'),
    onChange: (i) => { const ul = rail.querySelector('ul'); const a = links[i]; if (a && ul.scrollWidth > ul.clientWidth + 2) ul.scrollTo({ left: Math.max(0, a.offsetLeft - 16), behavior: 'smooth' }); },
  });
  // Deep link to #funding or #s-publications after content renders.
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
});
