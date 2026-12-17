// Shared helpers for the public pages: settings, header, footer, menu, tabs, lists.
import '../styles/base.css';
import { useContent } from '../lib/counts.js';
import { getContent } from '../lib/content.js';

export { getContent };

const PLACEHOLDER = /\b(to add|to confirm)\b/i;
const THEMES = ['sdsu-classic', 'sdsu-red', 'warm-light', 'clean-white', 'midnight', 'ocean', 'forest', 'sandstone', 'slate', 'plum', 'aztec-gold', 'newsprint', 'himalaya', 'clinic'];
const LAYOUTS = ['1', 'G', '5', '6'];
const HEAD_FONTS = ['newsreader', 'source-serif', 'fraunces', 'libre-baskerville', 'plex-sans'];
const BODY_FONTS = ['plex-sans', 'inter', 'public-sans', 'source-sans'];
const SIZES = ['standard', 'large', 'larger'];

/** Escape text for HTML. */
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

/** Escape and turn newlines into line breaks. */
export function escLines(s) {
  return esc(s).replace(/\n/g, '<br>');
}

/** True for design placeholders like "Link to add" that must never show on the public site. */
export function isPlaceholder(s) {
  return typeof s === 'string' && PLACEHOLDER.test(s);
}

/** Text that is safe to show: empty when missing or a placeholder. */
export function shown(s) {
  return s && !isPlaceholder(s) ? s : '';
}

/** Relative path from this page to the site root ('' or '../'), read from <html data-root>. */
export function root() {
  return document.documentElement.dataset.root || '';
}

const SAFE_SCHEME = /^(https?:|mailto:|tel:|data:image\/(png|jpe?g|webp|gif);|blob:)/i;

/** Resolve a link or image path from content.json for the current page. */
export function url(h) {
  if (!h) return '';
  h = String(h).trim();
  // Only web, email, phone and image addresses. Blocks javascript: and other schemes that run code.
  if (/^[a-z][a-z0-9+.-]*:/i.test(h)) return SAFE_SCHEME.test(h) ? h : '';
  if (/^(#|\/\/)/.test(h)) return h;
  if (h.startsWith('/')) return h;
  return root() + h;
}

export function isExternal(h) {
  return /^https?:/i.test(h || '');
}

/** Attributes for a link that opens in a new tab when external. */
export function linkAttrs(h) {
  const safe = url(h);
  if (!safe) return ' href="#"';
  return isExternal(safe) ? ` href="${esc(safe)}" target="_blank" rel="noopener"` : ` href="${esc(safe)}"`;
}

/** Inline style for a photo: the focus point and zoom chosen in the editor's Photos screen. */
export function photoStyle(o, fallback = '50% 50%') {
  const pos = String(o?.focus || fallback);
  const z = Number(o?.zoom) || 100;
  const fix = o?.fix || {};
  const filter = [fix.brightness ? 'brightness(1.06) contrast(1.04)' : '', fix.richer ? 'saturate(1.08)' : ''].filter(Boolean).join(' ');
  return `object-position:${esc(pos)}` + (z > 100 ? `;transform:scale(${z / 100});transform-origin:${esc(pos)}` : '') + (filter ? `;--fix:${filter}` : '');
}

export function money(n) {
  return '$' + Number(n || 0).toLocaleString('en-US');
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
/** Writing rules: words for one to nine in sentences, digits from 10. */
export function numberWord(n) {
  return n >= 0 && n < 10 ? WORDS[n] : String(n);
}

export function fill(tpl, vals) {
  return String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m));
}

export function prefersReducedMotion() {
  return document.documentElement.dataset.reduceMotion === 'true' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Is an item pinned to a place? Matches the editor's pins (src/admin/pins.js):
 * pinned: ['place'] or [{ place, until }], or pinned: true with pinnedOn: ['place'].
 * pinned: true without pinnedOn means the item's own list (natural). pinnedUntil ends a pin.
 */
export function isPinned(item, place, natural = place) {
  const p = item?.pinned;
  const today = new Date().toISOString().slice(0, 10);
  if (item?.pinnedUntil && item.pinnedUntil < today) return false;
  if (p === true) return Array.isArray(item.pinnedOn) ? item.pinnedOn.includes(place) : natural === place;
  if (!Array.isArray(p)) return false;
  return p.some((x) => (typeof x === 'string' ? x === place : x && x.place === place && (!x.until || x.until >= today)));
}

/** Pinned items first, keeping the original order otherwise. */
export function pinnedFirst(list, place, natural = place) {
  const arr = (list || []).slice();
  return arr.filter((x) => isPinned(x, place, natural)).concat(arr.filter((x) => !isPinned(x, place, natural)));
}

/** Apply look settings to <html>. */
export function applySettings(c) {
  const s = c?.settings || {};
  const html = document.documentElement;
  html.dataset.theme = THEMES.includes(s.theme) ? s.theme : 'sdsu-classic';
  html.dataset.layout = LAYOUTS.includes(String(s.layout)) ? String(s.layout) : '1';
  html.dataset.headingFont = HEAD_FONTS.includes(s.headingFont) ? s.headingFont : 'newsreader';
  html.dataset.bodyFont = BODY_FONTS.includes(s.bodyFont) ? s.bodyFont : 'plex-sans';
  html.dataset.textSize = SIZES.includes(s.textSize) ? s.textSize : 'standard';
  html.dataset.reduceMotion = s.reduceMotion ? 'true' : 'false';
}

/** Site-wide words from Settings, Site words in the editor. {n} is filled in. */
export function words(c) { return c?.settings?.words || {}; }
export function say(t, vals = {}) { return String(t || '').replace(/\{(\w+)\}/g, (m, k) => (k in vals ? String(vals[k]) : m)); }

export function lists(c) {
  const d = { homeLatest: 1, highlights: 3, press: 8, talks: 6, honors: 5, courses: 15, papersPerPage: 10 };
  return { ...d, ...(c?.settings?.lists || {}) };
}

/* ---------- Icons ---------- */
export const icon = {
  mail: (c) => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 7l9 6 9-6"></path></svg>`,
  phone: (c) => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"></path></svg>`,
  pin: (c) => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"></path><circle cx="12" cy="9.5" r="2.5"></circle></svg>`,
  cap: (c) => `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"></path><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"></path></svg>`,
  rings: (c) => `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><circle cx="12" cy="12" r="8.5"></circle></svg>`,
  card: (c) => `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="9" cy="10" r="2"></circle><path d="M6 16c.5-2 1.8-3 3-3s2.5 1 3 3"></path><path d="M14 9h4M14 13h4"></path></svg>`,
  building: (c) => `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"></path><path d="M5 21V9l7-4 7 4v12"></path><path d="M10 21v-5h4v5"></path></svg>`,
  menu: () => `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>`,
  close: () => `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"></path></svg>`,
};

/* ---------- Header ---------- */
const NAV = [['Home', 'index.html'], ['About', 'about.html'], ['Teaching', 'teaching.html'], ['News', 'news.html'], ['DiMoLab', 'dimolab/index.html'], ['Contact', 'contact.html']];

/* ---------- Pages the professor makes in the editor ---------- */
const PAGE_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** His own pages for one site ('personal' or 'lab'), in the order he set. */
export function customPages(c, site) {
  return (c.pages || []).filter((p) => p && p.site === site && PAGE_ID.test(String(p.id)) && shown(p.title));
}

/** Where one of his pages lives. */
export function pageHref(p) {
  return (p.site === 'lab' ? 'dimolab/' : '') + 'page.html?p=' + encodeURIComponent(p.id);
}

/** The personal site menu: the fixed pages, with his own pages before Contact. */
function siteNav(c) {
  const extra = customPages(c, 'personal').filter((p) => p.inMenu !== false).map((p) => [shown(p.menuLabel) || p.title, pageHref(p)]);
  const at = NAV.findIndex(([l]) => l === 'Contact');
  return [...NAV.slice(0, at), ...extra, ...NAV.slice(at)];
}

export function renderHeader(c, active) {
  const p = c.person || {};
  const cv = c.links?.cv;
  const logo = `<img class="logo-std" src="${esc(url(p.logo))}" alt="${esc(p.university)}" width="160" height="40"><img class="logo-rev" src="${esc(url(p.logoReversed))}" alt="${esc(p.university)}" width="160" height="40">`;
  const nav = siteNav(c);
  const links = nav.map(([label, href]) => `<a class="nav-link" href="${esc(url(href))}"${label === active ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('');
  const menuLinks = nav.map(([label, href]) => `<li><a href="${esc(url(href))}"${label === active ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`).join('');
  const cvLink = cv ? `<a class="cv-btn" href="${esc(url(cv))}" target="_blank" rel="noopener">${esc(words(c).downloadCv || 'CV')}</a>` : '';
  return `<a class="skip-link" href="#main">${esc(words(c).skipLink || 'Skip to content')}</a>
<div class="site-header-bar"><div class="wrap"><header class="site-header">
<a class="brand" href="${esc(url('index.html'))}" aria-label="${esc(p.name)}, home">${logo}</a>
<nav class="site-nav" aria-label="Main">${links}${cvLink}</nav>
<button type="button" class="menu-btn" aria-expanded="false" aria-controls="site-menu">${icon.menu()}${esc(words(c).menu || 'Menu')}</button>
</header></div></div>
<div class="menu-panel" id="site-menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>
<div class="menu-top"><img src="${esc(url(p.logo))}" alt="${esc(p.university)}" width="160" height="40"><button type="button" class="menu-btn menu-close" style="display:inline-flex">${icon.close()}Close</button></div>
<nav aria-label="Main"><ul>${menuLinks}</ul></nav>${cvLink}
</div>`;
}

function wireMenu(root) {
  const open = root.querySelector('.site-header .menu-btn');
  const panel = root.querySelector('#site-menu');
  if (!open || !panel) return;
  const close = panel.querySelector('.menu-close');
  const focusables = () => [...panel.querySelectorAll('a, button')];
  const hide = () => {
    panel.hidden = true; open.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('menu-open'); open.focus();
  };
  open.addEventListener('click', () => {
    panel.hidden = false; open.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('menu-open'); close.focus();
  });
  close.addEventListener('click', hide);
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) { panel.hidden = true; document.documentElement.classList.remove('menu-open'); } });
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { hide(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(); const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', () => { if (!panel.hidden && window.innerWidth > 960) hide(); });
}

/* ---------- Footer ---------- */
export function renderFooter(c) {
  const p = c.person || {}, ct = c.contact || {}, l = c.links || {};
  const hot = 'var(--dark-hot)', ink = 'var(--dark-ink)';
  const W = words(c);
  const [email1, ...moreEmails] = (ct.emails || []).filter(Boolean);
  const addr = [ct.office, ct.address].filter(Boolean).join(', ');
  const prof = [
    [l.scholar, 'Google Scholar', 'Google Scholar profile', icon.cap(ink)],
    [l.dimolabPage, 'DiMoLab', 'SDSU Disease Modeling Lab', icon.rings(ink)],
    [l.linkedin, 'LinkedIn', 'LinkedIn profile', icon.card(ink)],
    [l.dept, l.deptLabel || 'Department', 'SDSU Department of Mathematics and Statistics', icon.building(ink)],
  ].filter((x) => x[0]).map(([h, label, more, ic]) => [h, label, more.includes(label) ? more : `${label}, ${more}`, ic]).map(([h, label, aria, ic]) => isExternal(h)
    ? `<a href="${esc(url(h))}" target="_blank" rel="noopener" aria-label="${esc(aria)} (opens in a new tab)">${ic}${esc(label)}</a>`
    : `<a href="${esc(url(h))}" aria-label="${esc(aria)}">${ic}${esc(label)}</a>`).join('');
  return `<footer class="site-footer"><div class="wrap footer-in">
<div class="f-name"><div class="n">${esc(p.name)}</div><div class="t">${esc(p.footerTitle || '')}</div></div>
<div class="f-contact">
<div class="f-row">${email1 ? `<span class="f-item">${icon.mail(hot)}<a href="mailto:${esc(email1)}">${esc(email1)}</a>${W.copy ? `<button type="button" class="copy-btn" data-copy="${esc(email1)}" data-done="${esc(W.copied || '')}" aria-label="${esc(W.copy || '')} ${esc(email1)}">${esc(W.copy)}</button>` : ''}</span>` : ''}${moreEmails.map((e) => `<span class="f-item"><a href="mailto:${esc(e)}">${esc(e)}</a></span>`).join('')}</div>
<div class="f-row">${ct.phone ? `<span class="f-item">${icon.phone(hot)}<a href="tel:${esc(ct.phoneHref || ct.phone)}">${esc(ct.phone)}</a></span>` : ''}${addr ? `<span class="f-item">${icon.pin(hot)}<a href="${esc(url(ct.mapUrl) || '#')}" target="_blank" rel="noopener">${esc(addr)}</a></span>` : ''}</div>
</div>
<nav class="f-profiles" aria-label="Profiles">${prof}</nav>
</div></footer>`;
}

function wireCopy(root) {
  root.querySelectorAll('.copy-btn').forEach((b) => {
    let t;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard?.writeText(b.dataset.copy); } catch { /* clipboard blocked */ }
      const before = b.dataset.label ?? (b.dataset.label = b.textContent);
      b.textContent = b.dataset.done || before; clearTimeout(t);
      t = setTimeout(() => { b.textContent = before; }, 1800);
    });
  });
}

/**
 * Load content, apply settings and draw the shared header and footer.
 * Returns the content object.
 */
export async function boot({ active, footer = true } = {}) {
  const c = await getContent();
  useContent(c);
  applySettings(c);
  const head = document.getElementById('site-header');
  if (head) { head.innerHTML = renderHeader(c, active); wireMenu(head); }
  const foot = document.getElementById('site-footer');
  if (foot && footer) { foot.innerHTML = renderFooter(c); wireCopy(foot); }
  return c;
}

/* ---------- Tabs (ARIA tablist with arrow keys) ---------- */
export function wireTabs(tablist, onSelect) {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const vertical = tablist.getAttribute('aria-orientation') === 'vertical';
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = t.getAttribute('aria-controls') && document.getElementById(t.getAttribute('aria-controls'));
      if (panel && panel.dataset.shared !== 'true') panel.hidden = !on;
    });
    if (focus) tab.focus();
    onSelect?.(tab, tabs.indexOf(tab));
  };
  tabs.forEach((t) => {
    t.addEventListener('click', () => select(t, false));
    t.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(t);
      const next = vertical ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight', 'ArrowDown'];
      const prev = vertical ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft', 'ArrowUp'];
      let j = null;
      if (next.includes(e.key)) j = (i + 1) % tabs.length;
      else if (prev.includes(e.key)) j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });
  const initial = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  if (initial) select(initial, false);
  return { select: (i) => select(tabs[i], false) };
}

/**
 * Wire a "Show all" button that reveals hidden list items.
 * Items beyond the limit carry the `hidden` attribute.
 */
export function wireExpander(btn, container) {
  if (!btn) return;
  btn.addEventListener('click', () => {
    const extra = [...container.querySelectorAll('[data-extra]')];
    extra.forEach((el) => { el.hidden = false; });
    btn.remove();
    const firstNew = extra[0]?.querySelector('a, button, [tabindex]') || extra[0];
    if (firstNew) { if (!firstNew.hasAttribute('tabindex') && !/^(A|BUTTON)$/.test(firstNew.tagName)) firstNew.tabIndex = -1; firstNew.focus({ preventScroll: false }); }
  });
}

/**
 * Scroll spy for an "On this page" rail.
 * Marks the active link with aria-current and sets --progress on the rail.
 */
export function scrollSpy({ links, sections, start, end, rail, onChange }) {
  let ticking = false, last = -1;
  const run = () => {
    ticking = false;
    const mark = Math.min(window.innerHeight * 0.35, 320);
    let active = 0;
    sections.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= mark) active = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = sections.length - 1;
    if (active !== last) {
      links.forEach((a, i) => { if (i === active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      last = active; onChange?.(active);
    }
    if (rail && start && end) {
      const top = start.getBoundingClientRect().top, span = end.getBoundingClientRect().top - top;
      const p = span > 0 ? Math.min(1, Math.max(0, (mark - top) / span)) : 0;
      rail.style.setProperty('--progress', String(p));
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  links.forEach((a) => a.addEventListener('click', () => {
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) setTimeout(() => { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }, prefersReducedMotion() ? 0 : 400);
  }));
  run();
}
