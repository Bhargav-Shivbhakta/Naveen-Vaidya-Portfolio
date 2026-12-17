// DiMoLab Research page: papers chart and numbers, research areas, current projects, funding and the
// closing call to action. Counts and charts come from Publications and Grants, never typed in.
import { bootLab, esc, txt, href, button, fill, arrange, railHtml, wireRail, honorHash, papers, areaMap } from '../lab-common.js';
import { money, numberWord } from '../common.js';
import { search } from '../paper-search.js';

function chart(pubs, areas, label) {
  if (!pubs.length) return '';
  const years = pubs.map((p) => p.year).filter(Boolean);
  const y0 = Math.min(...years), y1 = Math.max(...years);
  const span = Math.max(1, y1 - y0);
  const by = {};
  pubs.forEach((p) => { (by[p.year] = by[p.year] || []).push(p); });
  const order = Object.keys(areas);
  const most = Math.max(...Object.values(by).map((v) => v.length));
  const R = Math.max(5, Math.min(11, 300 / (span + 1) / 2.6)), GAP = R * 2.3;
  const W = 760, x0 = 40, x1 = 730, base = 30 + most * GAP + R;
  const dots = [];
  for (let y = y0; y <= y1; y++) {
    const list = (by[y] || []).slice().sort((a, b) => order.indexOf(a.theme) - order.indexOf(b.theme));
    const cx = x0 + ((y - y0) / span) * (x1 - x0);
    list.forEach((p, j) => {
      const a = areas[p.theme] || { color: '#7A8C7E' };
      dots.push(`<circle class="pd a-${esc(p.theme)}${y === y1 ? ' newest' : ''}" cx="${cx.toFixed(1)}" cy="${(base - R - j * GAP).toFixed(1)}" r="${R.toFixed(1)}" fill="${esc(a.color)}"><title>${y}, ${esc(p.title)}</title></circle>`);
    });
  }
  const step = span > 12 ? 4 : span > 6 ? 2 : 1;
  const ticks = [];
  for (let y = y0; y <= y1; y += step) ticks.push(y);
  if (ticks[ticks.length - 1] !== y1) ticks.push(y1);
  const tk = ticks.map((y) => `<text x="${(x0 + ((y - y0) / span) * (x1 - x0)).toFixed(1)}" y="${base + 30}" text-anchor="middle" font-size="15" fill="#3F444C" font-family="IBM Plex Sans, sans-serif">${y}</text>`).join('');
  return `<div class="chart-scroll" tabindex="0" role="group" aria-label="${esc(label)}"><svg viewBox="0 0 ${W} ${base + 40}" role="img" aria-label="${esc(label)}"><line x1="${x0 - R}" x2="${x1 + R}" y1="${base}" y2="${base}" stroke="#DEDAD1" stroke-width="1.5"/>${dots.join('')}${tk}</svg></div>`;
}

function shortMoney(n) {
  return n >= 1000000 ? '$' + (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1000 ? '$' + Math.round(n / 1000) + 'K' : money(n);
}

function render(c) {
  const RS = c.lab?.research || {}, hero = RS.hero || {};
  const areas = areaMap(c);
  const pubs = papers(c);
  const years = pubs.map((p) => p.year).filter(Boolean);
  const y0 = years.length ? Math.min(...years) : new Date().getFullYear(), y1 = years.length ? Math.max(...years) : y0;
  const count = (id) => pubs.filter((p) => p.theme === id).length;
  const grants = (c.grants || []).filter((g) => g.title);
  const total = grants.reduce((s, g) => s + (Number(g.amount) || 0), 0);
  const firstGrant = grants.map((g) => parseInt(g.years, 10)).filter(Boolean).reduce((a, b) => Math.min(a, b), 9999);

  const nums = (hero.numbers || []).map((n) => {
    let v = n.value;
    if (n.auto && n.id === 'papers') v = String(pubs.length);
    if (n.auto && n.id === 'grants') v = shortMoney(total);
    const subs = (c.submitted || []).filter((x) => txt(x.title)).length;
    if (n.auto && n.id === 'submitted') v = subs ? String(subs) : '';
    if (!txt(v)) return '';
    if (n.id === 'submitted' && subs === 1 && n.labelOne) return `<div><div class="v">1</div><div class="l">${esc(n.labelOne)}</div></div>`;
    const nsf = grants.filter((g) => /National Science Foundation|\bNSF\b/i.test((g.funder || '') + ' ' + (g.shortFunder || ''))).length;
    return `<div><div class="v">${esc(v)}</div><div class="l">${esc(fill(n.label, { first: y0, nsf: numberWord(nsf) }))}</div></div>`;
  }).join('');
  const legend = Object.values(areas).map((a) => `<button type="button" data-area="${esc(a.id)}" aria-pressed="false"><span class="sw" style="background:${esc(a.color)}"></span>${esc(a.name)}<span class="c">${count(a.id)}</span></button>`).join('');
  const top = `<section class="rs-top" aria-labelledby="rs-title"><div class="rs-hero"><div><h1 id="rs-title" class="lab-h1">${esc(hero.title)}</h1>${txt(hero.text) ? `<p class="lab-lead">${esc(hero.text)}</p>` : ''}<div class="lab-btns">${(hero.buttons || []).map((b) => button(b)).join('')}</div></div>
${pubs.length ? `<figure class="card chart-card"><figcaption><span class="ct">${esc(fill(hero.chartTitle, { years: y1 - y0, first: y0 }))}</span><span class="cn">${esc(hero.chartNote)}</span></figcaption>${chart(pubs, areas, hero.chartLabel || '')}<div class="legend">${legend}</div></figure>` : ''}</div>
${nums ? `<div class="nums">${nums}</div>` : ''}</section>`;

  // Research areas: groups of areas, each linking to its papers. Counts use the same search as
  // the Publications page, so they always match what the link opens and grow with new papers.
  const A = RS.areas || {};
  const syn = c.lab?.publications?.synonyms;
  const names = Object.fromEntries(Object.values(areas).map((x) => [x.id, x.name]));
  const pool = pubs.map((p, i) => ({ ...p, id: p.id || 'p' + i, au: [] }));
  const counted = (q) => (txt(q) ? search(pool, q, syn, names).rows.length : 0);
  const groups = (A.groups || []).map((g) => ({ ...g, items: (g.items || []).filter((it) => txt(it.name)) })).filter((g) => g.items.length);
  const label = (n) => (n === 1 ? A.countLabelOne || '1 paper' : fill(A.countLabel || '{n} papers', { n }));
  const areaRow = (it) => {
    const n = counted(it.search);
    const to = txt(it.search) ? 'dimolab/publications.html?q=' + encodeURIComponent(it.search) : '';
    const head = `<span class="ra-n">${esc(it.name)}</span>${n ? `<span class="ra-c">${esc(label(n))}</span>` : ''}`;
    return `<li>${to ? `<a class="ra-a"${href(to)}>${head}</a>` : `<div class="ra-a">${head}</div>`}${txt(it.text) ? `<p class="ra-t">${esc(it.text)}</p>` : ''}</li>`;
  };
  const areasSec = groups.length ? `<section id="s-areas" class="lab-sec" aria-labelledby="h-areas"><h2 id="h-areas" class="lab-h2">${esc(A.heading)}</h2>${txt(A.lead) ? `<p class="lab-lead">${esc(A.lead)}</p>` : ''}
${groups.map((g) => `<div class="ra-group">${txt(g.title) ? `<h3 class="ra-gt">${esc(g.title)}</h3>` : ''}<ul class="ra-list">${g.items.map(areaRow).join('')}</ul></div>`).join('')}</section>` : '';

  const P = RS.projects || {};
  const projs = (P.items || []).filter((p) => txt(p.title));
  const projects = projs.length ? `<section id="s-projects" class="lab-sec" aria-labelledby="h-proj"><h2 id="h-proj" class="lab-h2">${esc(P.heading)}</h2>${txt(P.lead) ? `<p class="lab-lead">${esc(P.lead)}</p>` : ''}
<div class="projects">${projs.map((p) => { const a = areas[p.area]; return `<div class="card"${a ? ` style="border-top:5px solid ${esc(a.color)}"` : ''}><h3>${esc(p.title)}</h3>${txt(p.text) ? `<p class="muted" style="font-size:18px;line-height:29px">${esc(p.text)}</p>` : ''}${txt(p.people) ? `<p style="margin-top:14px;font-size:16px;font-weight:600">${esc(p.people)}</p>` : ''}</div>`; }).join('')}</div></section>` : '';

  const F = RS.funding || {};
  const sorted = grants.slice().sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0));
  const max = Math.max(1, ...sorted.map((g) => Number(g.amount) || 0));
  const funding = sorted.length ? `<section id="s-funding" class="lab-sec" aria-labelledby="h-fund"><h2 id="h-fund" class="lab-h2">${esc(F.heading)}</h2>${txt(F.lead) ? `<p class="lab-lead">${esc(F.lead)}</p>` : ''}
<div class="card fund"><div class="tot"><span class="v">${money(total)}</span><span class="l">${esc(fill(F.totalLabel, { n: sorted.length, first: firstGrant }))}</span></div><ul>${sorted.map((g) => {
    const t = (F.titles || {})[g.shortTitle] || g.shortTitle || g.title; const role = (F.roles || {})[g.role] || g.role;
    const nsf = /National Science Foundation/.test(g.funder || '');
    return `<li><div><div class="gt">${esc(t)}</div><div class="gm">${esc([g.funder, g.years, role].filter(Boolean).join(', '))}</div></div><div><div class="ga">${money(g.amount)}</div><div class="bar"><span style="width:${((Number(g.amount) || 0) / max * 100).toFixed(1)}%;background:${nsf ? 'var(--accent)' : '#C9C3B6'}"></span></div></div></li>`; }).join('')}</ul></div>
${txt(F.note) ? `<p class="fund-note">${esc(F.note)}</p>` : ''}</section>` : '';

  const WK = RS.work || {};
  const work = WK.heading ? `<section id="s-work" class="lab-sec" aria-labelledby="h-work"><div class="red-panel work-panel"><div><h2 id="h-work">${esc(WK.heading)}</h2>${txt(WK.text) ? `<p>${esc(WK.text)}</p>` : ''}</div><div class="btns">${(WK.buttons || []).map((b) => button(b, b.primary ? 'lbtn lbtn-w' : 'lbtn lbtn-wo')).join('')}</div></div></section>` : '';

  const { html, rail } = arrange(RS, { areas: areasSec, projects, funding, work });
  document.getElementById('main').innerHTML = top + `<div class="lab-wrap lab-cols"><div>${html}</div>${railHtml(c, rail)}</div>`;
}

function wireChart() {
  const fig = document.querySelector('.chart-card');
  if (!fig) return;
  fig.querySelectorAll('.legend button').forEach((b) => {
    const on = () => { fig.dataset.hl = b.dataset.area; };
    const off = () => { if (b.getAttribute('aria-pressed') !== 'true') delete fig.dataset.hl; };
    b.addEventListener('mouseenter', on); b.addEventListener('focus', on);
    b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
    b.addEventListener('click', () => {
      const was = b.getAttribute('aria-pressed') === 'true';
      fig.querySelectorAll('.legend button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      if (was) delete fig.dataset.hl; else { b.setAttribute('aria-pressed', 'true'); fig.dataset.hl = b.dataset.area; }
    });
  });
}

main();

async function main() {
const c = await bootLab('research');
render(c);
wireChart();
wireRail();
honorHash();
}
