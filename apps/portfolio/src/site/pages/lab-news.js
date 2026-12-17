// DiMoLab News: the featured story, then sections by tag (awards with the honor roll, milestones,
// new papers, visitors and events). Paper and graduation stories are made by themselves.
import { bootLab, esc, url, txt, href, button, fill, img, slug, arrange, railHtml, wireRail, honorHash } from '../lab-common.js';
import { newsStories, storyDate } from './lab-news-data.js';

main();

async function main() {
const c = await bootLab('news');
const N = c.lab?.news || {};
const tags = {}; (N.tags || []).forEach((t) => { tags[t.name] = t; });
const stories = newsStories(c);
// One card per name: someone still in the lab links to that card, otherwise to their latest degree.
const roster = {};
{
  const rank = (r) => (r.group !== 'alum' && !r.end ? 1e5 : 0) + (parseInt(String(r.end || ''), 10) || 0);
  const best = {};
  for (const r of c.lab?.people?.list || []) if (r?.name && (!best[r.name] || rank(r) > rank(best[r.name]))) best[r.name] = r;
  for (const [n, r] of Object.entries(best)) roster[n] = r.id || slug(r.name);
}
const feat = stories.find((s) => s.featured && s.kind === 'photo') || stories[0];

const pill = (s) => { const t = tags[s.tag]; return `<span class="when"><span class="tag" style="--tc:${esc(t?.color || '#5A5F68')}"><span class="ad" aria-hidden="true"></span>${esc(s.tag)}</span><span>${esc(storyDate(s.date))}</span></span>`; };
const meet = (s) => {
  const ns = (s.people || []).filter(Boolean);
  if (!ns.length) return '';
  const links = ns.map((n) => (roster[n] ? `<a${href('dimolab/people.html#m-' + roster[n])}>${esc(n)}</a>` : esc(n)));
  const joined = links.length > 1 ? links.slice(0, -1).join(', ') + ' and ' + links[links.length - 1] : links[0];
  return `<p class="meet">${fill(esc(N.meet || '{names}'), { names: joined })}</p>`;
};

function story(s, big = false) {
  const t = tags[s.tag];
  const H = big ? 'h2' : 'h3';
  if (s.kind === 'paper') {
    return `<article class="card story plain" id="n-${esc(s.id)}" style="border-top-color:${esc(t?.color || 'var(--ink)')}">${pill(s)}<${H}>${esc(s.title)}</${H}><ul>${s.papers.map((p) => `<li><a class="pt" style="color:inherit;text-decoration:none" href="${esc(p.doi ? 'https://doi.org/' + p.doi : url('dimolab/publications.html'))}"${p.doi ? ' target="_blank" rel="noopener"' : ''}>${esc(p.title)}</a><span class="ps">${esc(p.venue)}</span></li>`).join('')}</ul>${N.seeAllPapers ? `<a class="more"${href('dimolab/publications.html')}>${esc(N.seeAllPapers)}</a>` : ''}</article>`;
  }
  if (s.kind === 'grad') {
    return `<article class="card story plain" id="n-${esc(s.id)}" style="border-top-color:${esc(t?.color || 'var(--ink)')}">${pill(s)}<${H}>${esc(s.title)}</${H}><ul>${s.grads.map((r) => `<li><span class="gn">${esc(r.name)}</span>${txt(r.program) ? `<span class="ps">${esc(r.program)}</span>` : ''}</li>`).join('')}</ul>${N.seeAllAlumni ? `<a class="more"${href('dimolab/people.html#s-alumni')}>${esc(N.seeAllAlumni)}</a>` : ''}</article>`;
  }
  const pic = s.photo?.src ? `<div class="zoom">${img(s.photo)}</div>` : `<div class="art" aria-hidden="true"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.5"><path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg></div>`;
  return `<article class="card story${big ? ' big' : ''}" id="n-${esc(s.id)}">${pic}<div class="b">${pill(s)}<${H}>${esc(s.title)}</${H}>${txt(s.text) ? `<p class="tx">${esc(s.text)}</p>` : ''}${meet(s)}</div></article>`;
}
const side = stories.filter((s) => s !== feat).slice(0, 3);
const top = feat ? `<section class="nw-top" aria-labelledby="nw-title"><h1 id="nw-title" class="lab-h1">${esc(N.title)}</h1>${txt(N.lead) ? `<p class="lab-lead">${esc(N.lead)}</p>` : ''}
<div class="nw-feat">${story(feat, true)}${side.length ? `<div><div class="rt" style="font-size:19px;font-weight:600;margin-bottom:6px">${esc(N.alsoNew)}</div>${side.map((s) => `<a class="side-item" href="#n-${esc(s.id)}">${s.photo?.src ? img({ ...s.photo, alt: '' }, 'th') : `<span class="th tag-th" style="--tc:${esc(tags[s.tag]?.color || '#5A5F68')}" aria-hidden="true">${esc(s.tag)}</span>`}<span><span style="font-size:15px;color:var(--soft)">${esc(s.tag)}, ${esc(storyDate(s.date))}</span><span class="tt">${esc(s.title)}</span></span></a>`).join('')}</div>` : ''}</div></section>`
  : `<section class="nw-top"><h1 class="lab-h1">${esc(N.title)}</h1></section>`;

const per = Number(N.perSection) || 6;
const secs = {};
const rail = [];
(N.sections || []).forEach((sec) => {
  const list = stories.filter((s) => s !== feat && (tags[s.tag]?.section || 'events') === sec.id);
  let roll = '';
  if (sec.id === 'awards') {
    const rows = (c.teaching?.panels?.aw?.rows || []).filter((r) => txt(r.name) && txt(r.award));
    if (rows.length) {
      const by = {}; rows.forEach((r) => { (by[r.year] = by[r.year] || []).push(r); });
      const ys = Object.keys(by).sort((a, b) => b - a);
      const HR = N.honorRoll || {};
      roll = `<h3 class="roll-h" id="honor-roll">${esc(HR.heading)}</h3>${txt(HR.lead) ? `<p class="lab-lead">${esc(fill(HR.lead, { first: ys[ys.length - 1], n: rows.length }))}</p>` : ''}
<div class="card roll">${ys.map((y) => `<div><div class="y">${esc(y)}</div><ul>${by[y].map((r) => `<li><span><span class="n">${roster[r.name] ? `<a${href('dimolab/people.html#m-' + roster[r.name])}>${esc(r.name)}</a>` : esc(r.name)}</span><span class="a">${esc(r.award)}</span></span></li>`).join('')}</ul></div>`).join('')}</div>`;
    }
  }
  if (!list.length && !roll) { secs[sec.id] = ''; return; }
  const cards = list.map((s, i) => (i >= per ? story(s).replace('<article ', '<article hidden data-more ') : story(s))).join('');
  const more = list.length > per ? `<button type="button" class="show-more" data-show>${esc(fill(N.showMore, { n: list.length - per }))}</button>` : '';
  secs[sec.id] = `<section id="s-${esc(sec.id)}" class="lab-sec" aria-labelledby="h-${esc(sec.id)}"><h2 id="h-${esc(sec.id)}" class="lab-h2">${esc(sec.heading)}</h2>${txt(sec.lead) ? `<p class="lab-lead">${esc(sec.lead)}</p>` : ''}${list.length ? `<div class="grid3">${cards}</div>${more}` : ''}${roll}</section>`;
  rail.push({ id: 's-' + sec.id, label: sec.heading });
});
const S = N.stay || {};
secs.stay = S.heading ? `<section id="s-stay" class="lab-sec" aria-labelledby="h-stay"><div class="red-panel work-panel"><div><h2 id="h-stay">${esc(S.heading)}</h2>${txt(S.text) ? `<p>${esc(S.text)}</p>` : ''}</div><div class="btns">${(S.buttons || []).map((b) => button(b, b.primary ? 'lbtn lbtn-w' : 'lbtn lbtn-wo')).join('')}</div></div></section>` : '';
if (secs.stay) rail.push({ id: 's-stay', label: N.stayRail || S.heading });

const { html, rail: items } = arrange({ ...N, rail }, secs);
document.getElementById('main').innerHTML = top + `<div class="lab-wrap lab-cols"><div>${html}</div>${railHtml(c, items)}</div>`;
document.getElementById('main').addEventListener('click', (e) => {
  const b = e.target.closest('[data-show]'); if (!b) return;
  const box = b.previousElementSibling;
  const first = box.querySelector('[data-more]');
  box.querySelectorAll('[data-more]').forEach((x) => { x.hidden = false; });
  b.remove();
  first?.querySelector('h3')?.setAttribute('tabindex', '-1');
  first?.querySelector('h3')?.focus();
});
// A link to a story that sits behind Show more opens that section first.
const want = decodeURIComponent(location.hash.slice(1));
const target = want && document.getElementById(want);
if (target?.hidden) target.closest('section')?.querySelector('[data-show]')?.click();
wireRail();
honorHash();
}
