// About: bio, expertise, positions and education, recognition, outside work. Sticky rail with scroll spy.
import '../../styles/about.css';
import { boot, esc, url, linkAttrs, lists, pinnedFirst, wireTabs, wireExpander, scrollSpy, shown, photoStyle, words, say } from '../common.js';
import { arrange } from '../blocks.js';

const rowsTable = (rows, cls) => `<table class="kv-table ${cls}"><tbody>${rows.join('')}</tbody></table>`;

function tabs(id, label, items) {
  const btns = items.map((it, i) => `<button type="button" role="tab" class="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}">${esc(it.label)}</button>`).join('');
  const panels = items.map((it, i) => `<div role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" class="tabpanel fade" tabindex="0"${i ? ' hidden' : ''}>${it.html}</div>`).join('');
  return `<div role="tablist" aria-label="${esc(label)}" class="tablist cols-${items.length}">${btns}<span class="tab-bar" aria-hidden="true"></span></div>${panels}`;
}

function itemList(items, limit, moreLabel, W = {}) {
  const lis = items.map((x, i) => `<li${i >= limit ? ' data-extra hidden' : ''}><div class="li-t">${esc(x.title)}${x.major ? (W.majorHonor ? ` <span class="major">${esc(W.majorHonor)}</span>` : '') : ''}</div>${x.detail ? `<div class="li-d">${esc(x.detail)}</div>` : ''}</li>`).join('');
  const more = items.length > limit ? `<button type="button" class="btn-more">${esc(moreLabel)}</button>` : '';
  return `<ul class="rule-list item-list">${lis}</ul>${more}`;
}

function render(c) {
  const a = c.about || {}, p = c.person || {}, L = lists(c);
  const ex = a.expertise || {};
  const col = (title, arr) => `<div><h3 class="col-h">${esc(title)}</h3><ul class="rule-list ex-list">${(arr || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  const pos = (a.positions || []).map((r) => `<tr><th scope="row"${r.current ? ' class="now"' : ''}>${esc(r.years)}</th><td><span class="b">${esc(r.title)}</span>, ${esc(r.place)}</td></tr>`);
  const edu = (a.education || []).map((r) => `<tr><th scope="row">${esc(r.year)}</th><td><span class="b">${esc(r.degree)}</span>, ${esc(r.place)}</td></tr>`);
  const honors = pinnedFirst(a.honors || [], 'honors').map((h) => ({ title: h.title, detail: [h.detail, h.year].filter(Boolean).join(', '), major: h.major }));
  const mentoring = (a.mentoring || []).map((m) => ({ title: m.name, detail: m.detail }));
  const service = (a.service || []).map((s) => ({ title: s.title, detail: s.detail }));
  const ml = a.mentoringLink;
  const o = a.outside || {}, v = o.video || {};
  const W = words(c), T = a.recognitionTabs || {};

  const hidden = new Set(a.hidden || []);
  const recTabs = [
    { id: 'recognition', label: T.honors || '', html: itemList(honors, L.honors, say(W.showAllHonors, { n: honors.length }), W) },
    { id: 'mentoring', label: T.mentoring || '', html: itemList(mentoring, 99, '', W) + (ml?.label ? `<a class="text-link meet"${linkAttrs(ml.href)}>${esc(ml.label)}</a>` : '') },
    { id: 'service', label: T.service || '', html: itemList(service, 99, '', W) },
  ].filter((t, i) => i === 0 || (!hidden.has(t.id) && (t.id === 'mentoring' ? mentoring.length : service.length)));
  // Each section on its own, so the editor's order and Hide switches decide the page.
  const secs = {
    expertise: `<section id="s-expertise" aria-labelledby="h-exp" class="a-sec"><h2 id="h-exp" class="section-title">${esc(a.expertiseHeading)}</h2>
<div class="ex-grid">${col('Diseases', ex.diseases)}${col('Fields', ex.fields)}${col('Methods', ex.methods)}</div></section>`,
    career: `<section id="s-career" aria-labelledby="h-car" class="a-sec"><h2 id="h-car" class="section-title">${esc(a.careerHeading)}</h2>
${tabs('car', a.careerHeading, [{ label: 'Positions', html: rowsTable(pos, 'pos') }, { label: 'Education', html: rowsTable(edu, 'edu') }])}</section>`,
    recognition: `<section id="s-recognition" aria-labelledby="h-rec" class="a-sec"><h2 id="h-rec" class="section-title">${esc(a.recognitionHeading)}</h2>
${recTabs.length > 1 ? tabs('rec', a.recognitionHeading, recTabs) : recTabs[0].html}</section>`,
    outside: shown(o.headline) || shown(o.text) || v.href ? `<section id="s-outside" aria-labelledby="h-out" class="a-sec"><h2 id="h-out" class="section-title">${esc(a.outsideHeading)}</h2>
<p class="o-head">${esc(o.headline)}</p><p class="o-text">${esc(o.text)}</p>
${v.href ? `<a class="video" href="${esc(url(v.href))}" target="_blank" rel="noopener" aria-label="${esc([v.cta || 'Watch on YouTube', v.label || v.title].filter(Boolean).join(': '))} (opens in a new tab)"><img src="${esc(url(v.cover))}" alt="${esc(v.alt)}" width="745" height="374" loading="lazy"><span class="play" aria-hidden="true"><span class="dot"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 1.5 L12 7 L3 12.5 Z" fill="#FFFFFF"></path></svg></span>${esc(v.cta || 'Watch on YouTube')}</span></a>
<div class="v-cap"><div class="v-t">${esc(v.title)}</div><div class="v-c">${esc(v.credits)}</div></div>` : ''}
${shown(a.community) && !hidden.has('community') ? `<h3 class="comm-h">${esc(a.communityHeading || 'Community')}</h3><p class="o-text">${esc(a.community)}</p>` : ''}
</section>` : '',
  };
  const { html, rail: railItems } = arrange(a, secs, { sec: 'a-sec', h2: 'section-title', ids: { intro: 's-about' } });
  const railLinks = [(a.rail || []).find((r) => r.id === 's-about'), ...railItems].filter(Boolean).map((r) => `<li><a href="#${esc(r.id)}">${esc(r.label)}</a></li>`).join('');

  return `<div class="wrap about-grid">
<nav class="rail" aria-label="${esc(W.onThisPage || 'On this page')}">${W.onThisPage ? `<div class="rail-h">${esc(W.onThisPage)}</div>` : ''}<div class="rail-track"><span class="rail-fill" aria-hidden="true"></span><ul>${railLinks}</ul></div></nav>
${hidden.has('photo') || !a.photo?.src ? '' : `<aside class="about-photo"><div class="ph"><img src="${esc(url(a.photo?.src))}" alt="${esc(a.photo?.alt)}" style="${photoStyle(a.photo)}" width="600" height="760"></div>
<p>${esc(p.name)}<br>${esc(p.fullTitle || p.titleLine1)}</p></aside>`}
<div class="about-main">
<section id="s-about" aria-labelledby="h-about" class="a-sec first">
<h1 id="h-about" class="about-h1">${esc(a.heading || 'About')}</h1>
<p class="lead">${esc(a.lead)}</p>
${(a.paragraphs || []).filter(shown).map((t) => `<p class="body">${esc(t)}</p>`).join('')}
${a.button?.label ? `<a class="btn btn-outline btn-lg"${linkAttrs(a.button.href)}>${esc(a.button.label)}</a>` : ''}
</section>
${html}
<div id="about-end" aria-hidden="true"></div>
</div>
</div>`;
}

boot({ active: 'About' }).then((c) => {
  const main = document.getElementById('main');
  main.innerHTML = render(c);
  main.querySelectorAll('[role="tablist"]').forEach((tl) => {
    const n = tl.querySelectorAll('[role="tab"]').length;
    wireTabs(tl, (tab, i) => { tl.style.setProperty('--i', i); tl.style.setProperty('--n', n); });
  });
  main.querySelectorAll('.tabpanel').forEach((p) => wireExpander(p.querySelector('.btn-more'), p));
  const links = [...main.querySelectorAll('.rail a')];
  const rail = main.querySelector('.rail');
  scrollSpy({
    links, rail,
    sections: links.map((a) => document.getElementById(a.getAttribute('href').slice(1))),
    start: document.getElementById('s-about'), end: document.getElementById('about-end'),
    onChange: (i) => {
      const ul = rail.querySelector('ul');
      const a = links[i];
      if (a && ul.scrollWidth > ul.clientWidth + 2) ul.scrollTo({ left: Math.max(0, a.offsetLeft - 16), behavior: 'smooth' });
    },
  });
});
