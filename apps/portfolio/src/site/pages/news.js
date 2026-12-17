// News and talks: lead story, highlights, press cards, talks.
import '../../styles/news.css';
import { arrange } from '../blocks.js';
import { boot, esc, escLines, url, linkAttrs, lists, pinnedFirst, isPinned, wireExpander, shown, photoStyle, words, say } from '../common.js';

function render(c) {
  const n = c.news || {}, L = lists(c);
  // A highlight pinned as the lead story replaces the default lead.
  const pinnedLead = (n.highlights || []).find((h) => isPinned(h, 'lead', 'highlights'));
  const lead = pinnedLead ? { source: pinnedLead.kind, date: pinnedLead.date, title: pinnedLead.title, text: pinnedLead.text, img: pinnedLead.img, alt: pinnedLead.alt, focus: pinnedLead.focus, href: pinnedLead.href } : (n.lead || {});
  const highlights = pinnedFirst((n.highlights || []).filter((h) => h !== pinnedLead && shown(h.title)), 'highlights');
  const press = pinnedFirst((n.press || []).filter((p) => shown(p.outlet)), 'press', null);
  const talks = (n.talks || []).filter((t) => shown(t.venue));
  const years = press.map((p) => parseInt(p.year, 10)).filter(Boolean);
  const range = years.length ? `${Math.min(...years)} to ${Math.max(...years)}` : '';

  const hl = highlights.map((h, i) => `<article class="hl"${i >= L.highlights ? ' data-extra hidden' : ''}>
${h.img ? `<div class="hl-vis"><img src="${esc(url(h.img))}" alt="${esc(h.alt)}" style="${photoStyle(h)}" loading="lazy" width="640" height="480"></div>`
    : `<div class="hl-vis hl-tile" aria-hidden="true"><div class="tb">${escLines(h.tile || h.title)}</div>${h.tileSub ? `<div class="ts">${esc(h.tileSub)}</div>` : ''}</div>`}
<div class="meta">${esc([h.kind, h.date].filter(Boolean).join(', '))}</div>
<h3>${h.href ? `<a${linkAttrs(h.href)}>${esc(h.title)}</a>` : esc(h.title)}</h3>
<p>${esc(h.text)}</p></article>`).join('');

  const pr = press.map((p, i) => `<article class="press tone-${esc(p.tone || 'beige')}"${i >= L.press ? ' data-extra hidden' : ''}>
<div class="press-card"><span class="py">${esc(p.year)}</span><span class="po${String(p.outlet || '').length > 22 ? ' long' : ''}">${esc(p.outlet)}</span></div>
<p>${esc(p.text)}</p>
${shown(p.href) ? `<a class="text-link press-link" href="${esc(url(p.href))}" target="_blank" rel="noopener">${esc(n.pressLinkLabel || 'Read the article')}<span class="sr-only">: ${esc(p.outlet)} (opens in a new tab)</span></a>` : ''}
</article>`).join('');

  const tk = talks.map((t, i) => `<li${i >= L.talks ? ' data-extra hidden' : ''}><span class="td">${esc(t.date)}</span><span class="tk">${esc(t.kind)}</span><span class="tv">${esc(t.venue)}</span></li>`).join('');

  // Each section on its own, so the editor's order and Hide switches decide the page.
  const secs = {
    lead: lead.title ? `<article class="lead-story">${lead.img ? `<div class="lead-img"><img src="${esc(url(lead.img))}" alt="${esc(lead.alt)}" style="${photoStyle(lead)}" width="900" height="560" fetchpriority="high"></div>` : ''}
<div class="lead-body"><div class="meta">${esc([lead.source, lead.date].filter(Boolean).join(', '))}</div><h2>${esc(lead.title)}</h2><p>${esc(lead.text)}</p>
${lead.href ? `<a class="text-link"${linkAttrs(lead.href)}>${esc(n.lead?.linkLabel || 'Read the story')}<span class="sr-only"> (opens in a new tab)</span></a>` : ''}</div></article>` : '',
    highlights: highlights.length ? `<section id="s-highlights" aria-labelledby="h-hl"><div class="section-bar"><h2 id="h-hl" class="section-title">${esc(n.highlightsHeading || 'Highlights')}</h2></div>
<div class="hl-grid" id="hl-list">${hl}</div>${highlights.length > L.highlights ? `<button type="button" class="btn-more" data-for="hl-list">${esc(say(words(c).showAllHighlights, { n: highlights.length }))}</button>` : ''}</section>` : '',
    press: press.length ? `<section id="s-press" aria-labelledby="h-press"><div class="section-bar"><h2 id="h-press" class="section-title">${esc(n.pressHeading || 'In the press')}</h2>${range ? `<span class="aside-note">${esc(range)}</span>` : ''}</div>
<div class="press-grid" id="press-list">${pr}</div>${press.length > L.press ? `<button type="button" class="btn-more" data-for="press-list">${esc(say(words(c).showAllStories, { n: press.length }))}</button>` : ''}</section>` : '',
    talks: talks.length ? `<section id="s-talks" aria-labelledby="h-talks"><div class="section-bar"><h2 id="h-talks" class="section-title">${esc(n.talksHeading || 'Talks')}</h2><a class="text-link invite" href="${esc(url(n.inviteHref || 'contact.html'))}">${esc(n.inviteLabel || 'Invite me to speak')}</a></div>
<div class="talks"><div class="t-total"><div class="big">${esc(n.talksTotal)}</div><p>${esc(n.talksNote)}</p></div>
<div><ul class="rule-list talk-list" id="talk-list">${tk}</ul>${talks.length > L.talks ? `<button type="button" class="btn-more" data-for="talk-list">${esc(say(words(c).showAllTalks, { n: talks.length }))}</button>` : ''}
${shown(n.talksFoot) ? `<p class="fine">${esc(n.talksFoot)}</p>` : ''}</div></div></section>` : '',
  };
  const { html } = arrange(n, secs, { sec: 'blk-sec', h2: 'section-title' });
  return `<div class="wrap news">
<div class="n-head"><h1 class="page-title">${esc(n.title)}</h1>${n.intro ? `<p class="n-intro">${esc(n.intro)}</p>` : ''}</div>
${html}
</div>`;
}

boot({ active: 'News' }).then((c) => {
  const main = document.getElementById('main');
  main.innerHTML = render(c);
  main.querySelectorAll('.btn-more[data-for]').forEach((b) => wireExpander(b, document.getElementById(b.dataset.for)));
});
