// Website editor: hash router, sign in guard, side nav, demo banner and draft status.
import './admin.css';
import * as store from '../lib/store.js';
import { h, asset, toast } from './ui.js';
import { app, loadContent, loadMessages, unreadCount, pendingChanges, subscribe, publishAll, flush } from './app.js';
import login from './screens/login.js';
import dashboard from './screens/dashboard.js';
import messages from './screens/messages.js';
import pageEditor from './screens/page.js';
import news from './screens/news.js';
import publications from './screens/publications.js';
import photos from './screens/photos.js';
import cv from './screens/cv.js';
import historyScreen from './screens/history.js';
import themes from './screens/themes.js';
import lists from './screens/lists.js';
import joinRequests from './screens/join-requests.js';
import pages from './screens/pages.js';

// The side menu. Groups with fold: true open and close, and remember how he left them.
// The group holding the page he is on always opens.
const NAV = [
  ['', [['Dashboard', '#/dashboard'], ['Messages', '#/messages', 'badge'], ['Join requests', '#/join-requests']]],
  ['Personal website', [['Home', '#/page/home'], ['About', '#/page/about'], ['Teaching', '#/page/teaching'], ['News', '#/news'], ['Contact', '#/page/contact']], { fold: true }],
  ['DiMoLab website', [['Lab home', '#/page/lab-home'], ['Research', '#/page/lab-research'], ['Publications page', '#/page/lab-publications'], ['People', '#/page/lab-people'], ['Lab news', '#/page/lab-news'], ['Join the lab', '#/page/lab-join'], ['Header and footer', '#/page/lab-site']], { fold: true }],
  ['Add and keep', [['Pages you made', '#/pages'], ['Papers', '#/publications'], ['Photos', '#/photos'], ['CV', '#/cv'], ['History and undo', '#/history']], { fold: true }],
  ['Look and feel', [['Themes', '#/themes'], ['Lists and pins', '#/lists'], ['Words on buttons', '#/page/site-words']], { fold: true }],
];
const FOLD_KEY = 'nv-nav-closed';

const ROUTES = {
  login: { screen: login, bare: true, title: 'Sign in' },
  dashboard: { screen: dashboard, nav: '#/dashboard', title: 'Dashboard' },
  messages: { screen: messages, nav: '#/messages', title: 'Messages' },
  page: { screen: pageEditor, title: 'Edit a page' },
  news: { screen: news, nav: '#/news', title: 'News' },
  publications: { screen: publications, nav: '#/publications', title: 'Publications' },
  photos: { screen: photos, nav: '#/photos', title: 'Photos' },
  cv: { screen: cv, nav: '#/cv', title: 'CV' },
  history: { screen: historyScreen, nav: '#/history', title: 'History' },
  themes: { screen: themes, nav: '#/themes', title: 'Themes' },
  lists: { screen: lists, nav: '#/lists', title: 'Lists and pins' },
  'join-requests': { screen: joinRequests, nav: '#/join-requests', title: 'Join requests' },
  pages: { screen: pages, nav: '#/pages', title: 'Pages' },
};

// The editor never runs inside another site's frame, so nobody can trick a click on it.
if (window.top !== window.self) {
  document.documentElement.innerHTML = '';
  throw new Error('The editor cannot be shown inside another page.');
}

const root = document.getElementById('app');

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '') || 'dashboard';
  const [pathPart, query = ''] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const params = Object.fromEntries(new URLSearchParams(query));
  return { name: parts[0] || 'dashboard', arg: parts[1], params, hash: '#/' + pathPart };
}

export function navigate(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

/* ----------------------------------------------------------------- shell */

let shell = null;

function navEl(activeHash, onPick) {
  const nav = h('nav', { class: 'a-nav', 'aria-label': 'Website editor' },
    h('div', { class: 'a-nav-brand' }, h('img', { src: asset('images/sdsu-logo-reversed.png'), alt: '' }), h('span', null, 'Website editor')));
  let closed = [];
  let saved = null;
  try { saved = localStorage.getItem(FOLD_KEY); closed = JSON.parse(saved || '[]'); } catch { closed = []; }
  // On a short laptop screen, start with only the current group open, so the whole menu fits.
  if (saved == null && innerWidth > 899 && innerHeight < 900) closed = NAV.filter(([, , o]) => o?.fold).map(([g]) => g);
  for (const [group, items, opts = {}] of NAV) {
    const gid = group ? 'nav-' + group.replace(/\W+/g, '-').toLowerCase() : null;
    const ul = h('ul', { 'aria-labelledby': gid, id: gid ? gid + '-list' : null });
    if (group && opts.fold) {
      const here = items.some(([, href]) => href === activeHash);
      const open = here || !closed.includes(group);
      const btn = h('button', { type: 'button', class: 'a-nav-group a-nav-fold', id: gid, 'aria-expanded': String(open), 'aria-controls': gid + '-list' },
        h('span', { class: 'chev', 'aria-hidden': 'true' }, '›'), h('span', null, group));
      ul.hidden = !open;
      btn.addEventListener('click', () => {
        const now = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(now));
        ul.hidden = !now;
        let list = [];
        try { list = JSON.parse(localStorage.getItem(FOLD_KEY) || '[]'); } catch { list = []; }
        list = list.filter((g) => g !== group);
        if (!now) list.push(group);
        try { localStorage.setItem(FOLD_KEY, JSON.stringify(list)); } catch { /* fine */ }
      });
      nav.append(btn);
    } else if (group) nav.append(h('div', { class: 'a-nav-group', id: gid }, group));
    for (const [label, href, badge] of items) {
      const on = activeHash === href;
      const a = h('a', { class: 'a-nav-item', href, 'aria-current': on ? 'page' : null, onclick: onPick }, h('span', null, label));
      if (badge) {
        const n = unreadCount();
        const b = h('span', { class: 'a-badge', hidden: !n, 'data-badge': 'messages' }, String(n));
        b.append(h('span', { class: 'sr-only' }, ' unread'));
        a.append(b);
      }
      ul.append(h('li', null, a));
    }
    nav.append(ul);
  }
  nav.append(h('div', { class: 'a-nav-foot' },
    h('div', null, app.user?.name || 'Naveen Vaidya'),
    h('a', { href: '../index.html', target: '_blank', rel: 'noopener', style: { display: 'inline-flex', alignItems: 'center', minHeight: '44px', color: 'rgba(255,255,255,.78)' } }, 'View your website', h('span', { class: 'sr-only' }, ' (opens in a new tab)')),
    h('br'),
    textSizeButton(),
    h('br'),
    h('button', { type: 'button', onclick: async () => { await flush(); await store.signOut(); app.user = null; navigate('#/login'); } }, 'Sign out')));
  return nav;
}

/** Larger text for the whole editor, remembered on this computer. */
const BIG_KEY = 'nv-big-text';
function applyTextSize() {
  let on = false;
  try { on = localStorage.getItem(BIG_KEY) === '1'; } catch { /* normal size */ }
  document.documentElement.classList.toggle('a-big', on);
  return on;
}
applyTextSize();
function textSizeButton() {
  const on = document.documentElement.classList.contains('a-big');
  const b = h('button', { type: 'button', 'aria-pressed': String(on) }, on ? 'Normal text size' : 'Larger text');
  b.addEventListener('click', () => {
    try { localStorage.setItem(BIG_KEY, on ? '0' : '1'); } catch { /* fine */ }
    applyTextSize();
    render();
  });
  return b;
}

function updateBadge() {
  const n = unreadCount();
  document.querySelectorAll('[data-badge="messages"]').forEach((b) => {
    b.hidden = !n;
    b.firstChild.textContent = String(n);
  });
}

function statusBar() {
  const bar = h('div', { class: 'a-status', role: 'region', 'aria-label': 'Draft status' });
  const draw = () => {
    const n = pendingChanges();
    const saving = app.saving;
    bar.replaceChildren(
      h('span', { class: 'a-status-text' },
        h('span', { class: 'dot ' + (n ? 'dot-warn' : 'dot-ok'), 'aria-hidden': 'true' }),
        h('span', null, saving ? 'Saving your draft…' : n
          ? h('span', null, h('strong', null, 'Draft: '), (n === 1 ? '1 change is' : n + ' changes are') + ' not live yet. Visitors still see the live site.')
          : h('span', null, h('strong', null, 'Live: '), 'everything you see here is on your website.'))),
      h('span', { class: 'a-status-actions' },
        n ? h('a', { class: 'btn btn-sm', href: '#/history' }, 'See changes') : null,
        n ? h('button', { type: 'button', class: 'btn btn-sm btn-primary', onclick: () => publishAll('Published all draft changes') }, 'Publish all') : null));
  };
  draw();
  bar.redraw = draw;
  return bar;
}

function buildShell(route, parsed) {
  const activeHash = route.nav || parsed.hash;
  const side = h('div', { class: 'a-side', id: 'admin-menu' });
  const closeMenu = () => { side.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; };
  const menuBtn = h('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'admin-menu' }, 'Menu');
  menuBtn.addEventListener('click', () => {
    const open = !side.classList.contains('open');
    side.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    if (open) side.querySelector('a')?.focus();
  });
  side.addEventListener('keydown', (e) => { if (e.key === 'Escape' && side.classList.contains('open')) { closeMenu(); menuBtn.focus(); } });
  side.append(h('div', { class: 'a-side-inner' }, navEl(activeHash, closeMenu)));
  const top = h('header', { class: 'a-top' }, h('span', { class: 'brand' }, 'Website editor'), menuBtn);
  const status = statusBar();
  const view = h('div', { id: 'view' });
  const main = h('main', { class: 'a-main', id: 'main', tabindex: '-1' }, status, view);
  const el = h('div', null, top, h('div', { class: 'a-shell' }, side, main));
  return { el, view, status, main };
}

/* ---------------------------------------------------------------- render */

let renderSeq = 0;

async function render() {
  const seq = ++renderSeq;
  const parsed = parseHash();
  const route = ROUTES[parsed.name] || ROUTES.dashboard;
  if (!app.user) app.user = await store.currentUser();
  let owner = !!app.user;
  if (app.user && store.mode === 'supabase') owner = await store.isOwner();
  if (seq !== renderSeq) return;

  // Arrived from a password link: choose the new password first.
  if (app.user && store.wantsNewPassword() && !route.bare) {
    history.replaceState(null, '', '#/login');
    return render();
  }
  if (!route.bare && !owner) {
    if (location.hash !== '#/login') { history.replaceState(null, '', '#/login'); }
    return render();
  }
  await flush();
  if (!route.bare && !app.draft) {
    await Promise.all([loadContent(), loadMessages()]);
    if (seq !== renderSeq) return;
  }

  document.title = route.title + ', website editor';
  const banner = document.getElementById('demo-banner');
  if (banner) banner.hidden = store.mode !== 'demo';

  root.replaceChildren();
  if (route.bare) {
    shell = null;
    const view = h('main', { id: 'main', tabindex: '-1' });
    root.append(view);
    await route.screen.render(view, { params: parsed.params, arg: parsed.arg, navigate, owner });
    return;
  }
  shell = buildShell(route, parsed);
  root.append(shell.el);
  try {
    await route.screen.render(shell.view, { params: parsed.params, arg: parsed.arg, navigate });
  } catch (e) {
    console.warn(e);
    shell.view.replaceChildren(h('p', { class: 'note note-warn' }, 'This screen could not open: ' + (e.message || e)));
  }
  const h1 = shell.view.querySelector('h1');
  if (h1 && route.screen.title !== false) document.title = h1.textContent + ', website editor';
  if (focusOnRender) shell.main.focus({ preventScroll: true });
  focusOnRender = true;
  window.scrollTo(0, 0);
}

let focusOnRender = false;

subscribe((kind) => {
  if (kind === 'messages') updateBadge();
  if (shell && ['draft', 'saved', 'publish', 'undo', 'content'].includes(kind)) shell.status.redraw();
  if (kind === 'undo' && shell?.view?.refresh) shell.view.refresh();
});

window.addEventListener('hashchange', render);
store.onChange((kind) => { if (kind === 'auth') app.user = null; });

render().catch((e) => {
  console.warn(e);
  toast('The editor could not start: ' + (e.message || e), { kind: 'err' });
});

document.querySelector('.skip')?.addEventListener('click', (e) => {
  e.preventDefault();
  document.getElementById('main')?.focus();
});
