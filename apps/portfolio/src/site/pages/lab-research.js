// DiMoLab Research page: papers chart and numbers, research areas, current projects, the research cycle,
// methods, funding and the closing call to action. Counts and charts come from Publications and Grants.
import { bootLab, esc, txt, href, button, fill, arrange, railHtml, wireRail, honorHash, papers, areaMap } from '../lab-common.js';
import { money, numberWord, prefersReducedMotion } from '../common.js';

const ICONS = {
  eq: '<path d="M8 40 C 18 40 20 10 30 10 S 42 34 52 26" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/><path d="M8 44 H 56" stroke="#C9C3B6" stroke-width="2"/>',
  space: '<circle cx="32" cy="28" r="20" fill="#F8ECEE"/><circle cx="32" cy="28" r="12" fill="#F3C9CF"/><circle cx="32" cy="28" r="5" fill="var(--accent)"/>',
  ctrl: '<path d="M10 44 L 26 28 L 36 36 L 54 14" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="14" r="5" fill="var(--accent)"/>',
  fit: '<circle cx="12" cy="38" r="3.5" fill="#8E949E"/><circle cx="22" cy="30" r="3.5" fill="#8E949E"/><circle cx="32" cy="27" r="3.5" fill="#8E949E"/><circle cx="42" cy="18" r="3.5" fill="#8E949E"/><circle cx="52" cy="14" r="3.5" fill="#8E949E"/><path d="M8 42 Q 30 26 56 10" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>',
  ml: '<g stroke="#C9C3B6" stroke-width="1.6"><path d="M12 14 L32 28 M12 28 L32 28 M12 42 L32 28 M12 14 L32 14 M32 14 L52 28 M32 28 L52 28 M32 42 L52 28 M12 42 L32 42"/></g><circle cx="12" cy="14" r="5" fill="#8E949E"/><circle cx="12" cy="28" r="5" fill="#8E949E"/><circle cx="12" cy="42" r="5" fill="#8E949E"/><circle cx="32" cy="14" r="5" fill="#F3C9CF"/><circle cx="32" cy="28" r="5" fill="#F3C9CF"/><circle cx="32" cy="42" r="5" fill="#F3C9CF"/><circle cx="52" cy="28" r="6" fill="var(--accent)"/>',
  steps: '<g fill="var(--accent)"><rect x="8" y="34" width="9" height="10" rx="2"/><rect x="21" y="26" width="9" height="18" rx="2"/><rect x="34" y="18" width="9" height="26" rx="2" fill="#F3C9CF"/><rect x="47" y="10" width="9" height="34" rx="2"/></g>',
};
const STEP_ICONS = {
  globe: '<circle cx="0" cy="0" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M-9 0 H9 M0 -9 C 5 -4, 5 4, 0 9 M0 -9 C -5 -4, -5 4, 0 9" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  search: '<circle cx="-2" cy="-2" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 3 L9 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  data: '<ellipse cx="0" cy="-6" rx="8" ry="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M-8 -6 V6 C -8 10, 8 10, 8 6 V-6 M-8 0 C -8 4, 8 4, 8 0" fill="none" stroke="currentColor" stroke-width="2"/>',
  fx: '<text x="0" y="5" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor" font-family="Georgia, serif">f(x)</text>',
  trend: '<path d="M-9 7 L-3 0 L2 4 L9 -6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="-6" r="2.2" fill="currentColor"/>',
  bars: '<path d="M-8 6 V-1 M-2 6 V-6 M4 6 V2" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M-9 9 H9" stroke="currentColor" stroke-width="2"/>',
};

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
  return `<svg viewBox="0 0 ${W} ${base + 40}" role="img" aria-label="${esc(label)}"><line x1="${x0 - R}" x2="${x1 + R}" y1="${base}" y2="${base}" stroke="#DEDAD1" stroke-width="1.5"/>${dots.join('')}${tk}</svg>`;
}

function bars(pubs, id, color, y0, y1) {
  let out = '';
  for (let y = y0; y <= y1; y++) {
    const n = pubs.filter((p) => p.year === y && p.theme === id).length;
    out += `<span title="${y}: ${n} paper${n === 1 ? '' : 's'}" style="height:${6 + n * 9}px;background:${n ? esc(color) : 'var(--rule)'}"></span>`;
  }
  return `<div class="bars" aria-hidden="true">${out}</div><div class="bars-ax" aria-hidden="true"><span>${y0}</span><span>${y1}</span></div>`;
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
    if (!txt(v)) return '';
    const nsf = grants.filter((g) => /National Science Foundation|\bNSF\b/i.test((g.funder || '') + ' ' + (g.shortFunder || ''))).length;
    return `<div><div class="v">${esc(v)}</div><div class="l">${esc(fill(n.label, { first: y0, nsf: numberWord(nsf) }))}</div></div>`;
  }).join('');
  const legend = Object.values(areas).map((a) => `<button type="button" data-area="${esc(a.id)}" aria-pressed="false"><span class="sw" style="background:${esc(a.color)}"></span>${esc(a.name)}<span class="c">${count(a.id)}</span></button>`).join('');
  const top = `<section class="rs-top" aria-labelledby="rs-title"><div class="rs-hero"><div><h1 id="rs-title" class="lab-h1">${esc(hero.title)}</h1>${txt(hero.text) ? `<p class="lab-lead">${esc(hero.text)}</p>` : ''}<div class="lab-btns">${(hero.buttons || []).map((b) => button(b)).join('')}</div></div>
${pubs.length ? `<figure class="card chart-card"><figcaption><span class="ct">${esc(fill(hero.chartTitle, { years: y1 - y0, first: y0 }))}</span><span class="cn">${esc(hero.chartNote)}</span></figcaption>${chart(pubs, areas, hero.chartLabel || '')}<div class="legend">${legend}</div></figure>` : ''}</div>
${nums ? `<div class="nums">${nums}</div>` : ''}</section>`;

  const A = RS.areas || {};
  const items = (A.items || []).filter((it) => areas[it.id]);
  const areasSec = items.length ? `<section id="s-areas" class="lab-sec" aria-labelledby="h-areas"><h2 id="h-areas" class="lab-h2">${esc(A.heading)}</h2>${txt(A.lead) ? `<p class="lab-lead">${esc(A.lead)}</p>` : ''}
<div class="grid2">${items.map((it) => { const a = areas[it.id]; return `<article class="card area" style="--c:${esc(a.color)}"><div class="hd"><h3>${esc(a.name)}</h3><span class="cnt">${count(it.id)} papers</span></div>${txt(it.text) ? `<p class="tx">${esc(it.text)}</p>` : ''}${bars(pubs, it.id, a.color, y0, y1)}
${(it.keyPapers || []).length ? `<div class="kp-h">${esc(A.keyPapersLabel)}</div><ul class="kps">${it.keyPapers.filter((k) => txt(k.title)).map((k) => `<li><div class="t">${esc(k.title)}</div><div class="v">${esc(k.venue)}</div></li>`).join('')}</ul>` : '<div style="flex:1"></div>'}
<a class="tlink" style="font-size:17px;align-self:flex-start"${href('dimolab/publications.html#' + it.id)}>${esc(fill(A.seeAll, { n: count(it.id) }))}</a></article>`; }).join('')}</div></section>` : '';

  const P = RS.projects || {};
  const projs = (P.items || []).filter((p) => txt(p.title));
  const projects = projs.length ? `<section id="s-projects" class="lab-sec" aria-labelledby="h-proj"><h2 id="h-proj" class="lab-h2">${esc(P.heading)}</h2>${txt(P.lead) ? `<p class="lab-lead">${esc(P.lead)}</p>` : ''}
<div class="projects">${projs.map((p) => { const a = areas[p.area]; return `<div class="card"${a ? ` style="border-top:5px solid ${esc(a.color)}"` : ''}><h3>${esc(p.title)}</h3>${txt(p.text) ? `<p class="muted" style="font-size:18px;line-height:29px">${esc(p.text)}</p>` : ''}${txt(p.people) ? `<p style="margin-top:14px;font-size:16px;font-weight:600">${esc(p.people)}</p>` : ''}</div>`; }).join('')}</div></section>` : '';

  const HW = RS.how || {};
  const steps = (HW.steps || []).filter((s) => s.title);
  const n = steps.length;
  const ring = n ? steps.map((s, i) => { const ang = -Math.PI / 2 + (i / n) * Math.PI * 2; const x = 200 + 150 * Math.cos(ang), y = 200 + 150 * Math.sin(ang);
    return `<g class="nd" data-i="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="30"/><g>${STEP_ICONS[s.icon] || ''}</g></g>`; }).join('') : '';
  const how = n ? `<section id="s-how" class="lab-sec" aria-labelledby="h-how"><h2 id="h-how" class="lab-h2">${esc(HW.heading)}</h2>${txt(HW.lead) ? `<p class="lab-lead">${esc(HW.lead)}</p>` : ''}
<div class="card cycle"><svg viewBox="0 0 400 400" role="img" aria-label="${esc(HW.heading)}, ${n} steps"><circle cx="200" cy="200" r="150" fill="none" stroke="#E9E3D8" stroke-width="10"/><circle class="arcp" cx="200" cy="200" r="150" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" transform="rotate(-90 200 200)" stroke-dasharray="942.5" stroke-dashoffset="${(942.5 * (1 - 1 / n)).toFixed(1)}"/>${ring}
<text class="cy-l" x="200" y="178" text-anchor="middle" font-size="15" font-weight="600" fill="var(--accent)" font-family="IBM Plex Sans, sans-serif"></text><text class="cy-t" x="200" y="214" text-anchor="middle" font-size="28" fill="#16181D" font-family="Newsreader, Georgia, serif"></text><text x="200" y="242" text-anchor="middle" font-size="13" fill="#4E535C" font-family="IBM Plex Sans, sans-serif">${esc(HW.again)}</text></svg>
<ol>${steps.map((s, i) => `<li><button type="button" data-i="${i}"><span class="num">${i + 1}</span><span><span class="st">${esc(s.title)}</span><span class="sd">${esc(s.text)}</span></span></button></li>`).join('')}</ol></div>
${HW.linkLabel ? `<a class="tlink" style="display:inline-block;margin-top:22px"${href(HW.linkHref)}>${esc(HW.linkLabel)}</a>` : ''}</section>` : '';

  const M = RS.models || {};
  const ms = (M.items || []).filter((m) => m.title);
  const models = ms.length ? `<section id="s-models" class="lab-sec" aria-labelledby="h-models"><h2 id="h-models" class="lab-h2">${esc(M.heading)}</h2>${txt(M.lead) ? `<p class="lab-lead">${esc(M.lead)}</p>` : ''}
<div class="grid3">${ms.map((m) => `<div class="card method"><svg viewBox="0 0 64 52" width="64" height="52" aria-hidden="true">${ICONS[m.icon] || ICONS.eq}</svg><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p>${txt(m.example) ? `<div class="ex"><strong>${esc(M.exampleLabel)}</strong>${esc(m.example)}</div>` : ''}</div>`).join('')}</div></section>` : '';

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

  const { html, rail } = arrange(RS, { areas: areasSec, projects, how, models, funding, work });
  document.getElementById('main').innerHTML = top + `<div class="lab-wrap lab-cols"><div>${html}</div>${railHtml(c, rail)}</div>`;
  return { steps, label: HW.stepLabel, seconds: Number(HW.secondsPerStep) || 3.8 };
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

function wireCycle({ steps, label, seconds }) {
  const box = document.querySelector('.cycle');
  if (!box || !steps.length) return;
  const n = steps.length; let st = 0; let held = false;
  const arc = box.querySelector('.arcp'), l = box.querySelector('.cy-l'), t = box.querySelector('.cy-t');
  const show = (i) => {
    st = i;
    arc.setAttribute('stroke-dashoffset', (942.5 * (1 - (i + 1) / n)).toFixed(1));
    l.textContent = fill(label, { n: i + 1, total: n }); t.textContent = steps[i].short || '';
    box.querySelectorAll('.nd').forEach((g, j) => {
      const c = g.querySelector('circle');
      c.style.fill = j === i ? 'var(--accent)' : j < i ? '#F8ECEE' : '#FFFFFF'; c.style.stroke = j <= i ? 'var(--accent)' : '#D6CFC2';
      g.style.color = j === i ? '#FFFFFF' : j < i ? 'var(--accent)' : '#8E949E';
    });
    box.querySelectorAll('ol button').forEach((b, j) => { b.toggleAttribute('aria-current', j === i); if (j === i) b.setAttribute('aria-current', 'step'); b.classList.toggle('done', j < i); });
  };
  box.querySelectorAll('ol button').forEach((b) => b.addEventListener('click', () => { held = true; show(Number(b.dataset.i)); }));
  show(0);
  if (!prefersReducedMotion()) setInterval(() => { if (!held && !document.hidden) show((st + 1) % n); }, seconds * 1000);
}

main();

async function main() {
const c = await bootLab('research');
const cyc = render(c);
wireChart();
wireCycle(cyc);
wireRail();
honorHash();
}
