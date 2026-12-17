// Teaching: number tabs that switch panels, course table, How I teach, research funding summary.
import '../../styles/teaching.css';
import { arrange } from '../blocks.js';
import { boot, esc, escLines, url, lists, wireTabs, wireExpander, money, numberWord, fill, shown, words, say } from '../common.js';

function panelHtml(id, t, L, W) {
  const P = t.panels || {};
  if (id === 'co') {
    const courses = (t.courses || []).filter((r) => shown(r.title));
    const rows = courses.map((r, i) => `<tr${i >= L.courses ? ' data-extra hidden' : ''}><td class="cc">${esc(shown(r.code))}</td><th scope="row" class="ct">${esc(r.title)}</th><td class="cw">${esc(shown(r.when))}</td></tr>`).join('');
    const more = courses.length > L.courses ? `<button type="button" class="btn-more">${esc(say(W.showAllCourses, { n: courses.length }))}</button>` : '';
    return `<table class="course-table"><caption class="sr-only">Courses I have taught</caption><thead class="sr-only"><tr><th scope="col">Course</th><th scope="col">Title</th><th scope="col">When</th></tr></thead><tbody>${rows}</tbody></table>${more}${shown(t.coursesNote) ? `<p class="fine">${esc(t.coursesNote)}</p>` : ''}`;
  }
  if (id === 'all') {
    const a = P.all || {};
    const pipe = (a.pipeline || []).map((r) => `<li><div class="pn">${esc(r.name)}</div>${(r.steps || []).map((s, i, arr) => `<div class="step${i === arr.length - 1 ? ' last' : ''}"><span class="dot" aria-hidden="true"></span>${i < arr.length - 1 ? '<span class="line" aria-hidden="true"></span>' : ''}<div class="sl">${esc(s.label)}</div><div class="sw">${esc(s.where)}</div></div>`).join('')}</li>`).join('');
    const went = (a.went || []).map((r) => `<li><div class="pn">${esc(r.name)}</div><div class="wd">${esc(r.where)}</div></li>`).join('');
    return `<div class="all-grid"><div><h2 class="p-h">${esc(a.pipelineTitle)}</h2><p class="p-sub">${esc(a.pipelineSub)}</p><ul class="rule-list pipeline">${pipe}</ul></div>
<div><h2 class="p-h">${esc(a.wentTitle)}</h2><p class="p-sub">${esc(a.wentSub)}</p><ul class="rule-list went">${went}</ul></div></div>`;
  }
  if (id === 'phd') {
    const d = P.phd || {}; const cols = d.columns || ['Student', 'Research', 'Where', 'Status'];
    const rows = (d.rows || []).map((r) => `<tr><th scope="row">${esc(r.name)}</th><td data-label="${esc(cols[1])}">${esc(r.topic)}</td><td data-label="${esc(cols[2])}" class="m">${esc(r.where)}, ${esc(r.years)}</td><td data-label="${esc(cols[3])}" class="${/^Graduated/.test(r.status) ? 'grad' : 'm'}">${esc(r.status)}</td></tr>`).join('');
    return `<table class="phd-table"><thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>${shown(d.note) ? `<p class="fine">${esc(d.note)}</p>` : ''}`;
  }
  if (id === 'ms') {
    const d = P.ms || {};
    return `<ul class="grid3">${(d.rows || []).map((r) => `<li><div class="g3-top"><span class="g3-n">${esc(r.name)}</span><span class="g3-y">${esc(r.year)}</span></div><div class="g3-t">${esc(r.topic)}</div><div class="g3-w">${esc(r.where)}</div></li>`).join('')}</ul>${shown(d.note) ? `<p class="fine">${esc(d.note)}</p>` : ''}`;
  }
  if (id === 'ug') {
    const d = P.ug || {};
    return `<ul class="rule-list ug">${(d.rows || []).map((r) => `<li><span class="uy">${esc(r.year)}</span><span class="un" data-verbatim>${esc(r.names)}</span></li>`).join('')}</ul>${shown(d.note) ? `<p class="fine">${esc(d.note)}</p>` : ''}`;
  }
  if (id === 'aw') {
    const d = P.aw || {};
    return `<ul class="grid3">${(d.rows || []).map((r) => `<li><div class="aw-y">${esc(r.year)}</div><div class="g3-n">${esc(r.name)}</div><div class="g3-t">${esc(r.award)}</div></li>`).join('')}</ul>`;
  }
  return '';
}

function render(c) {
  const t = c.teaching || {}, L = lists(c);
  const def = t.defaultNumber || t.numbers?.[0]?.id;
  const nums = (t.numbers || []).map((n) => `<button type="button" role="tab" class="num" id="num-${esc(n.id)}" aria-controls="panel-${esc(n.id)}" aria-selected="${n.id === def}"><span class="nv">${esc(n.value)}</span><span class="nl">${esc(n.label)}</span><span class="ns">${esc(n.sub)}</span></button>`).join('');
  const panels = (t.numbers || []).map((n) => `<div role="tabpanel" class="num-panel fade" id="panel-${esc(n.id)}" aria-labelledby="num-${esc(n.id)}" tabindex="0"${n.id === def ? '' : ' hidden'}>${panelHtml(n.id, t, L, words(c))}</div>`).join('');
  const h = t.howITeach || {};
  const cards = (h.cards || []).map((k) => `<article class="hit"><div class="hit-big${k.big.length > 4 ? ' words' : ''}" aria-hidden="true">${escLines(k.big)}</div><h3>${esc(k.title)}</h3><p>${esc(k.text)}</p><div class="hit-foot">${(k.chips || []).length ? `<ul class="chips" aria-label="Students">${k.chips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : esc(k.foot)}</div></article>`).join('');
  const f = t.funding || {};
  const grants = c.grants || [];
  const featured = grants.filter((g) => g.featured);
  const total = grants.reduce((s, g) => s + (Number(g.amount) || 0), 0);
  const since = grants.map((g) => parseInt(g.years, 10)).filter(Boolean).reduce((a, b) => Math.min(a, b), 9999);
  const lede = fill(f.lede, { total: money(total), since: since < 9999 ? since : '', featuredWord: numberWord(featured.length) });
  const grantRows = featured.map((g) => `<li><div class="fy">${esc(g.years)}</div><div><div class="ft">${esc(g.shortTitle || g.title)}</div><div class="ff">${esc(g.shortFunder || g.funder)}</div></div><div class="fr">${esc(g.role)}</div></li>`).join('');

  // Each section on its own, so the editor's order and Hide switches decide the page.
  const secs = {
    numbers: (t.numbers || []).length ? `<div id="s-numbers" class="t-nums-sec"><div role="tablist" aria-label="${esc(t.numbersLabel || 'Teaching in numbers')}" class="nums">${nums}</div>
${panels}
${(t.notes || []).filter(shown).map((n) => `<p class="fine t-note">${esc(n)}</p>`).join('')}</div>` : '',
    how: cards ? `<section id="s-how" class="hit-sec" aria-labelledby="h-hit"><div class="split"><h2 id="h-hit" class="section-title">${esc(h.heading)}</h2><p class="hit-lede">${esc(h.lede)}</p></div>
<div class="hit-grid">${cards}</div></section>` : '',
    funding: featured.length ? `<section id="s-funding" class="fund-sec split" aria-labelledby="h-fund"><div><h2 id="h-fund" class="section-title">${esc(f.heading)}</h2>${shown(f.note) ? `<p class="fund-note">${esc(f.note)}</p>` : ''}</div>
<div><p class="fund-lede">${esc(lede)}</p><ul class="rule-list fund-list">${grantRows}</ul>
<p class="fund-link"><a class="text-link" href="${esc(url(f.href || 'dimolab/research.html#s-funding'))}">${esc(f.linkLabel)}</a></p></div></section>` : '',
  };
  const { html } = arrange(t, secs, { sec: 'blk-sec', h2: 'section-title' });

  return `<div class="wrap teach">
<div class="t-head"><h1 class="page-title">${esc(t.title)}</h1><p class="t-intro">${esc(t.intro)}</p></div>
${html}
</div>`;
}

boot({ active: 'Teaching' }).then((c) => {
  const main = document.getElementById('main');
  main.innerHTML = render(c);
  const nt = main.querySelector('.nums');
  if (nt) wireTabs(nt);
  main.querySelectorAll('.num-panel').forEach((p) => wireExpander(p.querySelector('.btn-more'), p));
});
