// A page the professor made in the editor (Pages screen), on the DiMoLab site: dimolab/page.html?p=<id>.
// Its title, opening and blocks all come from content.pages, with the lab header, footer and side menu.
import { bootLab, esc, txt, arrange, railHtml, wireRail, honorHash } from '../lab-common.js';
import { customPages, url } from '../common.js';

const id = new URLSearchParams(location.search).get('p') || '';

bootLab('page-' + id).then((c) => {
  const page = customPages(c, 'lab').find((p) => p.id === id);
  const main = document.getElementById('main');
  if (!page) {
    document.title = 'Page not found · SDSU Disease Modeling Lab';
    main.innerHTML = `<div class="lab-wrap" style="padding-block:96px"><h1 class="lab-h1">Page not found</h1><p><a href="${esc(url('dimolab/index.html'))}">Go to the lab home page</a></p></div>`;
    return;
  }
  document.title = `${page.title} · ${c.lab?.footer?.name || 'SDSU Disease Modeling Lab'}`;
  const { html, rail } = arrange(page, {});
  main.innerHTML = `<div class="lab-wrap cp-lab"><div class="cp-head"><h1 class="lab-h1">${esc(page.title)}</h1>${txt(page.intro) ? `<p class="lab-lead">${esc(page.intro)}</p>` : ''}</div></div>
<div class="lab-wrap lab-cols"><div>${html}</div>${rail.length > 1 ? railHtml(c, rail) : ''}</div>`;
  wireRail();
  honorHash();
});
