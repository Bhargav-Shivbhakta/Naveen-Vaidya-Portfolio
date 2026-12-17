// DiMoLab Lab page: first screen, What we do, Who guides us, Who we work with, Lab life, Join us.
import { bootLab, esc, txt, lines, href, button, img, arrange, railHtml, wireRail, honorHash, today } from '../lab-common.js';
import { WORLD_LAND } from '../lab-world.js';
import { newsStories, storyDate } from './lab-news-data.js';
import { reachPlaces, reachSummary } from '../lab-reach.js';

const proj = (lat, lon) => [(Number(lon) + 180) * 2, (90 - Number(lat)) * 2 + 30];

function worldMap(r, home, all) {
  home = home || {};
  const [hx, hy] = proj(home.lat, home.lon);
  const places = all;
  // Only the busiest places get a name on the map, so it stays readable. Every place is in the list beside it.
  const named = new Set(places.slice(0, Math.max(0, Number(r.maxLabels ?? 8))).map((p) => p.name));
  const arcs = places.filter((p) => named.has(p.name)).map((p, i) => {
    const [x, y] = proj(p.lat, p.lon); const lift = Math.max(20, Math.abs(x - hx) * 0.32);
    const cx = (x + hx) / 2, cy = Math.min(y, hy) - lift;
    return `<path class="arc" d="M${hx.toFixed(1)} ${hy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" style="animation-delay:${(i * 0.45).toFixed(2)}s"/>`;
  }).join('');
  // Labels: try right, left, below, then above each dot, and take the first spot that does not
  // overlap a label already placed, so any set of places stays readable.
  const boxes = [[hx - 14 - (home.name || '').length * 8.4, hy + 8, hx - 14, hy + 26]];
  const place = (x, y, name) => {
    const w = name.length * 8.4, hgt = 18;
    const tries = [
      { x: x + 12, y: y - 10, anchor: 'start', box: [x + 12, y - 24, x + 12 + w, y - 6] },
      { x: x - 12, y: y - 10, anchor: 'end', box: [x - 12 - w, y - 24, x - 12, y - 6] },
      { x, y: y + 24, anchor: 'middle', box: [x - w / 2, y + 10, x + w / 2, y + 10 + hgt] },
      { x, y: y - 14, anchor: 'middle', box: [x - w / 2, y - 28, x + w / 2, y - 10] },
    ];
    const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const fits = (t) => t.box[0] >= 0 && t.box[2] <= 720 && !boxes.some((b) => hit(b, t.box));
    const pick = tries.find(fits);
    if (pick) boxes.push(pick.box);
    return pick || null; // no free spot: the dot keeps its name as a tooltip, and the list names it

  };
  const dots = places.map((p, i) => {
    const [x, y] = proj(p.lat, p.lon);
    if (!named.has(p.name)) return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#16181D" stroke="#FFFFFF" stroke-width="1.5"><title>${esc(p.name)}</title></circle>`;
    const L = place(x, y, String(p.name));
    if (!L) return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#16181D" stroke="#FFFFFF" stroke-width="1.5"><title>${esc(p.name)}</title></circle>`;
    return `<circle class="pulse2" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="none" stroke="var(--accent)" stroke-width="2" style="animation-delay:${(1 + i * 0.45).toFixed(2)}s"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="#16181D" stroke="#FFFFFF" stroke-width="2"/><text x="${L.x.toFixed(1)}" y="${L.y.toFixed(1)}" font-size="15" font-weight="600" fill="#16181D" text-anchor="${L.anchor}" font-family="IBM Plex Sans, sans-serif">${esc(p.name)}</text>`;
  }).join('');
  return `<svg viewBox="0 40 720 290" role="img" aria-label="${esc(r.mapLabel || 'World map')}"><path d="${WORLD_LAND}" fill="#ECE8E0"/>${arcs}${dots}<circle class="pulse2" cx="${hx}" cy="${hy}" r="9" fill="none" stroke="var(--accent)" stroke-width="2"/><circle cx="${hx}" cy="${hy}" r="9" fill="var(--accent)" stroke="#FFFFFF" stroke-width="2.5"/><text x="${hx - 14}" y="${hy + 22}" font-size="15" font-weight="600" fill="#16181D" text-anchor="end" font-family="IBM Plex Sans, sans-serif">${esc(home.name || '')}</text></svg>`;
}

function render(c) {
  const H = c.lab?.home || {}, hero = H.hero || {};
  const heroHtml = `<section class="lh-hero" aria-labelledby="lab-title"><div class="txt">
${img(c.lab?.header?.logo, 'logo', 'id="hero-logo"')}
${txt(hero.department) ? `<div class="dept">${lines(hero.department)}</div>` : ''}
<h1 id="lab-title">${esc(hero.title)}</h1>
${txt(hero.mission) ? `<p class="mission">${esc(hero.mission)}</p>` : ''}
${txt(hero.lineStart) || txt(hero.lineHighlight) ? `<p class="line">${esc(hero.lineStart)} <span class="hl">${esc(hero.lineHighlight)}<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path class="uline" d="M2 9 C 50 3, 120 3, 198 8" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/></svg></span></p>` : ''}
${txt(hero.sub) ? `<p class="sub">${esc(hero.sub)}</p>` : ''}
<div class="lab-btns" style="justify-content:center">${(hero.buttons || []).map((b) => button(b)).join('')}</div>
</div><div class="photo">${img(hero.photo)}</div></section>`;

  const W = H.what || {};
  const cards = (W.cards || []).filter((k) => k.title);
  const what = cards.length ? `<section id="s-what" class="lab-sec" aria-labelledby="h-what"><h2 id="h-what" class="lab-h2">${esc(W.heading)}</h2>${txt(W.lead) ? `<p class="what-lead">${esc(W.lead)}</p>` : ''}
<div class="grid3">${cards.map((k) => `<div class="what-card">${k.image?.src ? `<div class="art">${img(k.image)}</div>` : ''}<div class="body"><h3>${esc(k.title)}</h3><p>${esc(k.text)}</p></div></div>`).join('')}</div></section>` : '';

  const G = H.guide || {};
  const guide = G.name ? `<section id="s-guide" class="lab-sec" aria-labelledby="h-guide"><div class="guide"><div class="guide-in"><h2 id="h-guide" class="lab-h2">${esc(G.heading)}</h2>
<div class="guide-grid"><div>${img(G.photo, 'por')}<div class="nm">${esc(G.name)}</div><div class="role">${lines(G.role)}</div>${G.linkLabel ? `<a class="tlink" style="display:inline-block;margin-top:14px;font-size:17px"${href(G.linkHref)}>${esc(G.linkLabel)}</a>` : ''}</div>
<div>${txt(G.noteHeading) ? `<h3 class="note-h">${esc(G.noteHeading)}</h3>` : ''}${txt(G.opening) ? `<p class="open">${esc(G.opening)}</p>` : ''}${(G.paragraphs || []).filter(txt).map((p) => `<p class="para">${esc(p)}</p>`).join('')}${txt(G.closing) ? `<p class="close">${esc(G.closing)}</p>` : ''}${txt(G.signature) ? `<div class="sig">${esc(G.signature)}</div>` : ''}</div></div></div></div></section>` : '';

  const R = H.reach || {};
  const found = reachPlaces(c);
  // How much room he gave this section decides how many countries are listed; the rest open under "and N more".
  const size = ['small', 'medium'].includes(H.sizes?.reach) ? H.sizes.reach : 'large';
  const listMax = Math.max(1, size === 'small' ? 4 : size === 'medium' ? 6 : Number(R.listMax ?? 10));
  const home = found.home && found.home.lat != null && found.home.lon != null ? found.home : null;
  const all = found.countries.filter((p) => p.lat != null && p.lon != null);
  if (home && txt(home.detail)) {
    const mine = all.find((x) => x.home);
    if (mine) mine.detail = [String(home.detail).trim().replace(/[.;,]+$/, ''), mine.detail].filter(txt).join('. ');
    else all.unshift({ name: home.country || home.name, detail: home.detail, home: true, lat: home.lat, lon: home.lon });
  }
  all.sort((x, y) => (y.home ? 1 : 0) - (x.home ? 1 : 0));
  const shown = all.slice(0, listMax), rest = all.slice(listMax);
  const row = (p) => `<li><div class="n">${esc(p.name)}</div>${txt(p.detail) ? `<div class="d">${esc(p.detail)}</div>` : ''}</li>`;
  const moreText = String(R.moreLabel || 'and {n} more countries').replace('{n}', rest.length).replace(/countries/, rest.length === 1 ? 'country' : 'countries');
  const summary = reachSummary(c, found.totals);
  const partners = (R.partners || []).filter((p) => p.name);
  const mapR = { ...R, maxLabels: Math.min(Number(R.maxLabels ?? 8), Math.max(0, listMax - 1)) };
  const reach = all.length || partners.length ? `<section id="s-reach" class="lab-sec" aria-labelledby="h-reach"><h2 id="h-reach" class="lab-h2">${esc(R.heading)}</h2>${txt(R.lead) ? `<p class="lab-lead" style="margin-bottom:56px">${esc(R.lead)}</p>` : ''}
${summary.length ? `<p class="reach-sum">${summary.map(esc).join('<span aria-hidden="true"> · </span>')}</p>` : ''}
${all.length ? `<div class="reach-box card size-${esc(size)}"><div class="map-scroll" tabindex="0" role="group" aria-label="${esc(R.mapLabel || 'World map')}">${worldMap(mapR, home, all.filter((p) => !p.home))}</div><div><ul class="places">${shown.map(row).join('')}</ul>${rest.length ? `<details class="more-c"><summary>${esc(moreText)}</summary><ul class="places">${rest.map(row).join('')}</ul></details>` : ''}</div></div>` : ''}
${partners.length ? `<div class="partners">${partners.map((p) => `<div><div class="n">${esc(p.name)}</div>${txt(p.text) ? `<div class="t">${esc(p.text)}</div>` : ''}</div>`).join('')}</div>` : ''}</section>` : '';

  const L = H.life || {};
  const stories = newsStories(c).filter((s) => s.photo?.src).slice(0, Number(L.newsTiles ?? 4));
  const big = L.bigTile?.photo?.src ? `<a class="tile big"${href(L.bigTile.href)}>${img(L.bigTile.photo)}<span class="shade"></span><span class="cap">${L.bigTile.tag ? `<span class="tg">${esc(L.bigTile.tag)}</span>` : ''}<span class="tt">${esc(L.bigTile.title)}</span></span></a>` : '';
  const tiles = stories.map((s) => `<a class="tile"${href('dimolab/news.html#n-' + s.id)}>${img(s.photo)}<span class="shade"></span><span class="cap"><span class="tg">${esc(s.tag)}</span><span class="dt">${esc(storyDate(s.date))}</span><span class="tt">${esc(s.title)}</span></span></a>`).join('');
  const points = (L.points || []).filter((p) => p.title);
  const life = L.heading ? `<section id="s-life" class="lab-sec" aria-labelledby="h-life"><h2 id="h-life" class="lab-h2">${esc(L.heading)}</h2>${txt(L.opening) ? `<p class="life-open">${esc(L.opening)}</p>` : ''}${txt(L.text) ? `<p class="life-text">${esc(L.text)}</p>` : ''}
${points.length ? `<div class="life-points">${points.map((p) => `<div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join('')}</div>` : ''}
${big || tiles ? `<div class="mosaic">${big}${tiles}</div>` : ''}${L.moreLabel ? `<a class="tlink" style="display:inline-block;margin-top:24px"${href(L.moreHref)}>${esc(L.moreLabel)}</a>` : ''}</section>` : '';

  const J = H.join || {};
  const join = J.heading ? `<section id="s-join" class="lab-sec" aria-labelledby="h-join"><div class="red-panel"><h2 id="h-join" style="font-size:60px">${esc(J.heading)}</h2>${txt(J.text) ? `<p style="max-width:760px;font-size:22px;line-height:34px">${esc(J.text)}</p>` : ''}
<div class="join-cards">${(J.cards || []).filter((k) => k.title).map((k) => `<div><h3>${esc(k.title)}</h3><p>${esc(k.text)}</p>${k.label ? `<a class="lbtn"${href(k.href)}>${esc(k.label)}</a>` : ''}</div>`).join('')}</div></div></section>` : '';

  const { html, rail } = arrange(H, { what, guide, reach, life, join });
  document.getElementById('main').innerHTML = heroHtml + `<div class="lab-wrap lab-cols"><div>${html}</div>${railHtml(c, rail)}</div>`;
}

function wireDock() {
  const logo = document.getElementById('hero-logo'), home = document.querySelector('.lh-home');
  if (!logo || !home) return;
  let ticking = false;
  const run = () => {
    ticking = false;
    const r = logo.getBoundingClientRect();
    home.dataset.docked = String(r.bottom < 100);
    const f = Math.max(0, Math.min(1, (r.bottom - 100) / 160));
    logo.style.opacity = f.toFixed(2);
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  run();
}

main();

async function main() {
const c = await bootLab('lab', { dock: true });
render(c);
wireDock();
wireRail();
honorHash();
void today;
}
