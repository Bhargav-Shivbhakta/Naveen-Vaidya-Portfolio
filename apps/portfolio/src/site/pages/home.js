// Home: four layouts (data-layout 1, G, 5, 6) from one set of content.
import '../../styles/home.css';
import { arrange } from '../blocks.js';
import { boot, esc, escLines, url, linkAttrs, isPinned, lists, shown, photoStyle } from '../common.js';

function statsHtml(c) {
  const grants = (c.grants || []).filter((g) => g.featured).length;
  const items = (c.home?.stats || []).map((s) => {
    let v = s.value;
    if (s.auto && s.id === 'nsf' && grants) v = String(grants);
    return `<div class="stat"><div class="stat-v">${esc(v)}</div><div class="stat-l">${esc(s.label)}</div></div>`;
  });
  return items.join('');
}

function researchHtml(h) {
  let txt = esc(h.research || '');
  const target = url('dimolab/research.html#s-areas');
  (h.researchLinks || []).forEach((w) => {
    const e = esc(w);
    txt = txt.replace(e, `<a href="${esc(url(target))}">${e}</a>`);
  });
  return txt;
}

function render(c) {
  const p = c.person || {}, h = c.home || {}, L = lists(c);
  const hidden = new Set(h.hidden || []);
  const order = h.sectionOrder || [];
  const ord = (k) => `style="--order:${Math.max(0, order.indexOf(k))}"`;
  const show = (k) => !hidden.has(k);
  // News items pinned to Home in the editor come first, then Home's own latest list.
  const fromNews = [...(c.news?.highlights || []).filter((x) => isPinned(x, 'home', 'highlights')), ...(c.news?.press || []).filter((x) => isPinned(x, 'home', null))]
    .map((x) => ({ text: [x.title || x.text, x.date || x.year].filter(Boolean).join(', '), href: x.href, pinned: true }));
  const latest = [...fromNews, ...(h.latest || [])].filter((x) => shown(x.text));
  const latestSorted = latest.filter((x) => isPinned(x, 'home')).concat(latest.filter((x) => !isPinned(x, 'home'))).slice(0, L.homeLatest);
  const w = h.selectedWork || {};
  const names = (p.nameLines && p.nameLines.length ? p.nameLines : [p.name]).map(esc).join('<br>');
  const dimoLine = esc(h.dimoLine || '').replace(esc(h.dimoLinkText || '\u0000'), `<a href="${esc(url(h.dimoHref))}">${esc(h.dimoLinkText)}</a>`);
  const buttons = (h.buttons || []).filter((b) => b.label && b.href).map((b) => `<a class="btn ${b.primary ? 'btn-primary' : 'btn-outline'}"${linkAttrs(b.href)}>${esc(b.label)}</a>`).join('');
  const portrait = p.portrait || {};
  // Blocks added in the editor sit below the first screen, in the editor's order.
  const blocks = arrange(h, {}, { sec: 'blk-sec', h2: 'section-title' }).html;

  return `<div class="home-grid wrap">
${show('photo') ? `<figure class="h-photo" ${ord('photo')}><img src="${esc(url(portrait.src))}" alt="${esc(portrait.alt)}" style="${photoStyle(portrait, '50% 12%')}" width="600" height="800" fetchpriority="high"></figure>` : ''}
<div class="h-copy">
${show('name') ? `<div class="h-top" ${ord('name')}><h1 class="h-name">${names}</h1>
<p class="h-title">${esc(p.titleLine1)}<br>${esc(p.titleLine2)}</p>
${p.tagline ? `<p class="h-tag">${esc(p.tagline)}</p>` : ''}</div>` : ''}
${show('dimo') && h.dimoLine ? `<div class="h-dimo" ${ord('dimo')}><p class="d1">${dimoLine}</p>${h.dimoSub ? `<p class="d2">${esc(h.dimoSub)}</p>` : ''}</div>` : ''}
${show('numbers') ? `<div class="h-stats stats" ${ord('numbers')}>${statsHtml(c)}</div>` : ''}
${show('buttons') && buttons ? `<div class="h-buttons" ${ord('buttons')}>${buttons}</div>` : ''}
</div>
<div class="h-glance">
${show('research') && h.research ? `<div class="g-cell g-research" ${ord('research')}><h2 class="g-label">${esc(h.researchLabel || 'Research')}</h2><p class="g-big">${researchHtml(h)}</p></div>` : ''}
${show('work') && w.title ? `<div class="g-cell g-work" ${ord('work')}><h2 class="g-label">${esc(h.workLabel || 'Selected work')}</h2><a class="g-big g-work-title"${linkAttrs(w.href)}>${esc(w.title)}</a><p class="g-small"><em>${esc(w.venue)}</em>, ${esc(w.year)}. <a class="g-all" href="${esc(url('dimolab/publications.html'))}">${esc(h.allPapersLabel || 'All papers')}</a></p></div>` : ''}
${show('latest') && latestSorted.length ? `<div class="g-cell g-latest" ${ord('latest')}><h2 class="g-label">${esc(h.latestLabel || 'Latest')}</h2>${latestSorted.map((x) => x.href ? `<a class="g-news"${linkAttrs(x.href)}>${escLines(x.text)}</a>` : `<p class="g-news">${escLines(x.text)}</p>`).join('')}</div>` : ''}
</div>
</div>${blocks ? `<div class="wrap h-blocks">${blocks}</div>` : ''}`;
}

/**
 * Keep each line of the name on one line, at the design size or smaller, so the name never
 * breaks into extra lines with a wider heading font, a narrow window or a long name.
 */
function fitName() {
  const el = document.querySelector('.h-name');
  if (!el) return;
  el.style.fontSize = '';
  const room = el.clientWidth;
  if (!room) return;
  const widest = el.scrollWidth;
  if (widest > room) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * (room / widest) * 0.98).toFixed(2) + 'px';
}

boot({ active: 'Home' }).then((c) => {
  const main = document.getElementById('main');
  main.innerHTML = render(c);
  main.classList.add('home');
  fitName();
  document.fonts?.ready.then(fitName);
  const box = document.querySelector('.h-name')?.parentElement;
  if (box && 'ResizeObserver' in window) {
    let last = box.clientWidth;
    new ResizeObserver(() => { if (box.clientWidth !== last) { last = box.clientWidth; fitName(); } }).observe(box);
  }
});
