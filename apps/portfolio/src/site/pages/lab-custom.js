// A page the professor made in the editor (Pages screen), on the DiMoLab site: dimolab/page.html?p=<id>.
// Its title, opening and blocks all come from content.pages, with the lab header, footer and side menu.
import { bootLab, esc, txt, arrange, railHtml, wireRail, honorHash } from '../lab-common.js';
import { customPages, url } from '../common.js';

const id = new URLSearchParams(location.search).get('p') || '';

bootLab('page-' + id).then((c) => {
  const page = customPages(c, 'lab').find((p) => p.id === id);
  const main = document.getElementById('main');
  if (!page) {
    document.title = (c.settings?.words?.notFoundTitle || '') + ' · ' + (c.lab?.name || c.lab?.header?.wordmark || 'DiMoLab');
    main.innerHTML = `<div class="lab-wrap" style="padding-block:96px"><h1 class="lab-h1">${esc(c.settings?.words?.notFoundTitle || '')}</h1><p><a href="${esc(url('dimolab/index.html'))}">${esc(c.settings?.words?.goLabHome || '')}</a></p></div>`;
    return;
  }
  document.title = `${page.title} · ${c.lab?.footer?.name || 'SDSU Disease Modeling Lab'}`;
  const { html, rail } = arrange(page, {});
  main.innerHTML = `<div class="lab-wrap cp-lab"><div class="cp-head"><h1 class="lab-h1">${esc(page.title)}</h1>${txt(page.intro) ? `<p class="lab-lead">${esc(page.intro)}</p>` : ''}</div></div>
<div class="lab-wrap lab-cols"><div>${html}</div>${rail.length > 1 ? railHtml(c, rail) : ''}</div>`;
  wireRail();
  honorHash();
});
