// DiMoLab People: the face wall, current members by group, where alumni went, all alumni,
// collaborators and the ways to join. Members move to alumni by themselves once their end date passes.
import { bootLab, esc, txt, href, button, fill, img, initials, slug, year, people, papers, areaMap, arrange, railHtml, wireRail, honorHash } from '../lab-common.js';

main();

async function main() {
const c = await bootLab('people');
const P = c.lab?.people || {};
const areas = areaMap(c);
const { current, alumni } = people(c);
const groups = (P.groups || []).map((g) => ({ ...g, list: current.filter((r) => r.group === g.id) })).filter((g) => g.list.length);
const id = (r) => 'm-' + (r.id || slug(r.name));
const D = P.director || {};
const H = P.hero || {};
const total = current.length + (D.name ? 1 : 0);

function face(r, isDirector) {
  const a = areas[r.area];
  const pic = r.photo?.src ? img({ ...r.photo, alt: '' }, '') : `<span class="ini" aria-hidden="true" style="background:${esc(a?.tint || 'var(--surface)')}">${esc(initials(r.name))}</span>`;
  return `<a class="face" href="#${isDirector ? 'm-director' : id(r)}">${pic}<span class="tip">${esc(r.name)}</span></a>`;
}

const wall = [D.name ? face(D, true) : '', ...groups.flatMap((g) => g.list.map((r) => face(r)))].filter(Boolean);
const cols = wall.length <= 9 ? 3 : wall.length <= 16 ? 4 : 5;
const breakdown = [D.name ? `<li><strong>1</strong> ${esc(H.directorWord || 'director')}</li>` : '', ...groups.map((g) => `<li><strong>${g.list.length}</strong> ${esc(g.list.length === 1 ? g.word : g.words)}</li>`)].join('');

const top = `<section class="pp-top" aria-labelledby="pp-title"><div class="pp-hero"><div><h1 id="pp-title" class="lab-h1">${esc(H.title)}</h1>${txt(H.text) ? `<p class="lab-lead">${esc(H.text)}</p>` : ''}
<div class="pp-count"><span class="v">${total}</span><span class="l">${esc(total === 1 ? H.countLabelOne : H.countLabel)}</span></div><ul class="pp-break">${breakdown}</ul>
<div class="lab-btns">${(H.buttons || []).map((b) => button(b)).join('')}</div></div>
${wall.length ? `<div class="card faces" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${wall.join('')}</div>` : ''}</div></section>`;

function card(r) {
  const a = areas[r.area];
  const pic = r.photo?.src ? img(r.photo, 'pic') : `<span class="ini" style="background:${esc(a?.tint || 'var(--surface)')}" aria-hidden="true">${esc(initials(r.name))}</span>`;
  return `<article class="card mcard mem" id="${esc(id(r))}">${pic}<span class="band" style="background:${esc(a?.color || 'var(--rule)')}"></span><div class="b"><h4>${esc(r.name)}</h4>${txt(r.program) ? `<div class="pg">${esc(r.program)}</div>` : ''}
${txt(r.project) ? `${a ? `<div class="ar"><span class="ad" style="background:${esc(a.color)}" aria-hidden="true"></span>${esc(a.name)}</div>` : ''}<p class="pj">${esc(r.project)}</p>` : ''}${txt(r.note) ? `<div class="nt">${esc(r.note)}</div>` : ''}</div></article>`;
}

const M = P.members || {};
const members = (D.name || groups.length) ? `<section id="s-members" class="lab-sec" aria-labelledby="h-mem"><h2 id="h-mem" class="lab-h2">${esc(M.heading)}</h2>${txt(M.lead) ? `<p class="lab-lead">${esc(M.lead)}</p>` : ''}
${D.name ? `<a class="card director mem" id="m-director"${href(D.linkHref)}>${img(D.photo)}<span><span class="n">${esc(D.name)}</span><span class="r">${esc(D.role)}</span></span>${D.linkLabel ? `<span class="go">${esc(D.linkLabel)}</span>` : ''}</a>` : ''}
${groups.map((g) => `<div class="grp"><h3>${esc(g.list.length === 1 ? g.one : g.many)}</h3><div class="grid3">${g.list.map(card).join('')}</div></div>`).join('')}</section>` : '';

const W = P.went || {};
const wentList = alumni.filter((r) => r.featured && txt(r.now)).sort((a, b) => year(b.end) - year(a.end));
const went = wentList.length ? `<section id="s-went" class="lab-sec" aria-labelledby="h-went"><h2 id="h-went" class="lab-h2">${esc(W.heading)}</h2>${txt(W.lead) ? `<p class="lab-lead">${esc(W.lead)}</p>` : ''}
<div class="grid3">${wentList.map((r) => `<div class="card went"><div class="w">${esc(r.now)}</div><div class="p">${esc(r.name)}</div><div class="d">${esc([r.program, year(r.end) || ''].filter(Boolean).join(', '))}</div></div>`).join('')}</div>
${W.linkLabel ? `<a class="tlink" style="display:inline-block;margin-top:24px"${href(W.linkHref)}>${esc(W.linkLabel)}</a>` : ''}</section>` : '';

const AL = P.alumni || {};
const byYear = {};
alumni.forEach((r) => { const y = year(r.end); (byYear[y] = byYear[y] || []).push(r); });
const ys = Object.keys(byYear).map(Number).sort((a, b) => b - a);
const alumniSec = ys.length ? `<section id="s-alumni" class="lab-sec" aria-labelledby="h-alum"><h2 id="h-alum" class="lab-h2">${esc(AL.heading)}</h2>${txt(AL.lead) ? `<p class="lab-lead">${esc(fill(AL.lead, { first: ys[ys.length - 1] }))}</p>` : ''}
<div class="alum">${ys.map((y) => `<div><div class="y">${y || ''}</div><ul>${byYear[y].map((r) => `<li id="${esc(id(r))}" class="mem"><span class="n">${esc(r.name)}</span>${txt(r.members) || txt(r.program) ? `<span class="d">${esc(txt(r.members) || r.program)}${txt(r.now) && txt(r.members) === '' ? `, now ${esc(r.now)}` : ''}</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</div></section>` : '';

const CO = P.collab || {};
const pubs = papers(c);
const collabItems = (CO.items || []).filter((x) => x.name).map((x) => {
  const n = x.match ? pubs.filter((p) => String(p.authors).includes(x.match)).length : 0;
  const t = x.match ? (n ? fill(x.text, { papers: n }) : '') : x.text;
  return `<div class="card collab"><span class="ini" aria-hidden="true">${esc(initials(x.name))}</span><div><div class="n">${esc(x.name)}</div>${txt(x.role) ? `<div class="r">${esc(x.role)}</div>` : ''}${txt(t) ? `<div class="t">${esc(t)}</div>` : ''}</div></div>`;
});
const collab = collabItems.length ? `<section id="s-collab" class="lab-sec" aria-labelledby="h-collab"><h2 id="h-collab" class="lab-h2">${esc(CO.heading)}</h2>${txt(CO.lead) ? `<p class="lab-lead">${esc(CO.lead)}</p>` : ''}<div class="grid2">${collabItems.join('')}</div></section>` : '';

const J = P.join || {};
// A path link that goes where the big button goes is left out, so the panel asks once.
const same = (a, b) => String(a || '').replace(/^\/+|\/+$|index\.html$/g, '') === String(b || '').replace(/^\/+|\/+$|index\.html$/g, '');
const join = J.heading ? `<section id="s-join" class="lab-sec" aria-labelledby="h-pjoin"><div class="red-panel"><h2 id="h-pjoin">${esc(J.heading)}</h2>${txt(J.text) ? `<p>${esc(J.text)}</p>` : ''}
<div class="paths">${(J.paths || []).filter((p) => p.title).map((p) => `<div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${p.label && p.href && !(J.buttonLabel && same(p.href, J.buttonHref)) ? `<a${href(p.href)}>${esc(p.label)}</a>` : ''}</div>`).join('')}</div>
${J.buttonLabel ? `<div class="paths-btn">${button({ label: J.buttonLabel, href: J.buttonHref }, 'lbtn lbtn-w')}</div>` : ''}</div></section>` : '';

const { html, rail } = arrange(P, { members, went, alumni: alumniSec, collab, join });
document.getElementById('main').innerHTML = top + `<div class="lab-wrap lab-cols"><div>${html}</div>${railHtml(c, rail)}</div>`;
wireRail();
honorHash();
}
