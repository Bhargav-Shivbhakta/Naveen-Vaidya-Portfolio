// A page the professor made in the editor (Pages screen), on his personal site: page.html?p=<id>.
// Its title, opening and blocks all come from content.pages. Unknown ids show a short not found message.
import { arrange } from '../blocks.js';
import { boot, esc, customPages, shown, url } from '../common.js';

const id = new URLSearchParams(location.search).get('p') || '';

boot({ active: '' }).then((c) => {
  const page = customPages(c, 'personal').find((p) => p.id === id);
  const main = document.getElementById('main');
  if (!page) {
    document.title = (c.settings?.words?.notFoundTitle || '') + ' · ' + (c.person?.name || '');
    main.innerHTML = `<div class="wrap" style="padding-block:96px"><h1 class="page-title">${esc(c.settings?.words?.notFoundTitle || '')}</h1><p><a class="text-link" href="${esc(url('index.html'))}">${esc(c.settings?.words?.goHome || '')}</a></p></div>`;
    return;
  }
  document.title = `${page.title} · ${c.person?.name || ''}`;
  if (shown(page.description)) document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
  const { html } = arrange(page, {}, { sec: 'blk-sec', h2: 'section-title' });
  main.innerHTML = `<div class="wrap custom-page"><div class="cp-head"><h1 class="page-title">${esc(page.title)}</h1>${shown(page.intro) ? `<p class="cp-intro">${esc(page.intro)}</p>` : ''}</div>${html}</div>`;
  // Mark this page as current in the menu.
  document.querySelectorAll(`#site-header a[href$="page.html?p=${CSS.escape(page.id)}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));
});
