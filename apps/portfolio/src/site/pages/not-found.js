// 404: GitHub Pages serves this file for any missing path, so links use the site base instead of relative paths.
import { boot, esc, url } from '../common.js';

document.documentElement.dataset.root = import.meta.env.BASE_URL;

boot({ active: '' }).then((c) => {
  const main = document.getElementById('main');
  main.innerHTML = `<div class="wrap" style="padding-block: 96px 120px;">
<p class="fine" style="margin:0 0 16px">404</p>
<h1 class="page-title" style="margin-bottom:24px">Page not found</h1>
<p style="margin:0 0 32px;max-width:560px;font-family:var(--font-head);font-size:1.5rem;line-height:2.125rem;color:var(--soft)">This page does not exist or has moved.</p>
<div style="display:flex;flex-wrap:wrap;gap:12px">
<a class="btn btn-primary" href="${esc(url('index.html'))}">Go to the home page</a>
<a class="btn btn-outline" href="${esc(url('dimolab/research.html'))}">${esc(c.lab?.header?.nav?.find((n) => n.current)?.label || 'Research')} at DiMoLab</a>
<a class="btn btn-outline" href="${esc(url('contact.html'))}">Contact</a>
</div></div>`;
  document.title = `Page not found · ${c.person?.name || ''}`;
});
