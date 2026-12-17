// Shared parts of the DiMoLab pages: header, footer, side menu, section order and the data helpers
// that keep counts, alumni and stories up to date by themselves.
import '../styles/lab.css';
import { useContent } from '../lib/counts.js';
import { getContent, applySettings, esc, url, icon, scrollSpy, isPlaceholder, customPages, pageHref } from './common.js';
import { arrange as arrangeAll } from './blocks.js';

export { esc, url };

/** Text that is shown on the public site: empty for missing values and design placeholders. */
export const txt = (s) => (s && !isPlaceholder(s) ? String(s) : '');
export const fill = (tpl, vals) => String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m));
export const slug = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const lines = (s) => esc(s).replace(/\n/g, '<br>');
export const initials = (n) => { const p = String(n || '').split(/[\s.]+/).filter(Boolean); return ((p[0] || '')[0] || '') + (p.length > 1 ? p[p.length - 1][0] : ''); };

/** A link with the right target: new tab for other websites. */
export function href(h) {
  if (!h) return '';
  const safe = url(h);
  if (!safe) return ' href="#"';
  return /^https?:/i.test(safe) ? ` href="${esc(safe)}" target="_blank" rel="noopener"` : ` href="${esc(safe)}"`;
}

export function button(b, kind) {
  if (!b?.label || !b.href) return '';
  const cls = kind || (b.primary ? 'lbtn lbtn-p' : 'lbtn lbtn-o');
  return `<a class="${cls}"${href(b.href)}>${esc(b.label)}</a>`;
}

export function img(p, cls = '', extra = '') {
  if (!p?.src) return '';
  return `<img class="${cls}" src="${esc(url(p.src))}" alt="${esc(p.alt || '')}" style="object-position:${esc(p.focus || '50% 50%')}" loading="lazy" ${extra}>`;
}

/** The date the visitor sees the page on. */
export const today = () => new Date();

/** Has this end date passed? Accepts 2026, 2026-05 or 2026-05-20. An empty end means still here. */
export function ended(end, now = today()) {
  if (!end) return false;
  const [y, m, d] = String(end).split('-').map(Number);
  const when = new Date(y, m ? m - 1 : 11, d || (m ? 28 : 31));
  return when <= now;
}

export const year = (d) => parseInt(String(d || ''), 10) || 0;

export function areaMap(c) {
  const out = {};
  (c.lab?.areas || []).forEach((a) => { out[a.id] = a; });
  return out;
}

/** People split into current members (by group) and alumni records, using end dates. */
export function people(c, now = today()) {
  const list = (c.lab?.people?.list || []).filter((r) => r && r.name);
  // Someone marked Alumni counts as an alumnus even before the end date passes (for example
  // "2026" while 2026 is still running), so nobody falls between the two lists.
  const current = list.filter((r) => r.group !== 'alum' && !ended(r.end, now));
  const alumni = list.filter((r) => r.group === 'alum' || (r.end && ended(r.end, now)));
  return { list, current, alumni };
}

/** Lab students, for underlining author names: everyone in People plus the award and student tables. */
export function studentKeys(c) {
  const names = new Set();
  (c.lab?.people?.list || []).forEach((r) => r.name && !/group/i.test(r.name) && names.add(r.name));
  const P = c.teaching?.panels || {};
  ['phd', 'ms', 'aw'].forEach((k) => (P[k]?.rows || []).forEach((r) => r.name && names.add(r.name)));
  const keys = new Set();
  for (const n of names) { const p = n.split(/\s+/); keys.add((p[0][0] + ' ' + p[p.length - 1]).toLowerCase()); }
  return keys;
}

/** Split an author string into tokens marked pi (the director) or st (a lab student). */
export function authorTokens(authors, keys, pi = 'Vaidya') {
  const names = String(authors || '').split(',').map((x) => x.trim()).filter(Boolean);
  return names.map((n, i) => {
    const parts = n.split(/\s+/); const last = parts[parts.length - 1]; const first = (parts[0] || '')[0] || '';
    const k = last === pi && first === 'N' ? 'pi' : keys.has((first + ' ' + last).toLowerCase()) ? 'st' : '';
    return { n, k, sep: i < names.length - 1 ? ', ' : '' };
  });
}

export function authorsHtml(tokens) {
  return tokens.map((t) => (t.k === 'pi' ? `<strong style="color:var(--ink)">${esc(t.n)}</strong>` : t.k === 'st' ? `<span class="st-u">${esc(t.n)}</span>` : esc(t.n)) + t.sep).join('');
}

/** Papers that can be shown, newest first. */
export function papers(c) {
  return (c.publications || []).filter((p) => p.title && !isPlaceholder(p.title)).sort((a, b) => (b.year || 0) - (a.year || 0));
}

/* ---------- Header ---------- */
export function header(c, active, { dock = false } = {}) {
  const h = c.lab?.header || {};
  const own = customPages(c, 'lab').filter((p) => p.inMenu !== false).map((p) => ({ id: 'page-' + p.id, label: txt(p.menuLabel) || p.title, href: pageHref(p) }));
  const nav = [...(h.nav || []).filter((n) => n.label && n.href), ...own];
  const links = nav.map((n) => `<a${href(n.href)}${n.id === active ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`).join('');
  const person = h.personLabel ? `<a class="person"${href(h.personHref)}>${esc(h.personLabel)}</a>` : '';
  const join = h.joinLabel ? `<a class="join"${href(h.joinHref)}${active === 'join' ? ' aria-current="page"' : ''}>${esc(h.joinLabel)}</a>` : '';
  const home = nav[0]?.href || 'dimolab/index.html';
  const brand = dock
    ? `<a class="lh-home" data-docked="false"${href(home)} aria-label="DiMoLab home"><span class="word">${esc(h.wordmark || 'DiMoLab')}</span>${img(h.logo, 'mark', 'aria-hidden="true"').replace(/alt="[^"]*"/, 'alt=""')}</a>`
    : `<a class="lh-home" data-docked="true"${href(home)} aria-label="DiMoLab home">${img(h.logo, 'mark').replace(/alt="[^"]*"/, 'alt=""')}</a>`;
  return `<a class="skip-link" href="#main">${esc(c.settings?.words?.skipLink || 'Skip to content')}</a><div class="lh-bar"><div class="lab-wrap"><header class="lh">
<span class="lh-brand">${img(h.universityLogo, 'uni uni-std')}${c.person?.logoReversed ? img({ src: c.person.logoReversed, alt: h.universityLogo?.alt || c.person?.university || '' }, 'uni uni-rev') : ''}<span class="div" aria-hidden="true"></span>${brand}</span>
<nav class="lh-nav" aria-label="DiMoLab">${links}${person}${join}</nav>
<button type="button" class="lh-menu-btn" aria-expanded="false" aria-controls="lab-menu">${icon.menu()}${esc(c.settings?.words?.menu || 'Menu')}</button>
</header></div></div>
<div class="lh-panel" id="lab-menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>
<div class="top">${img(h.logo, '').replace(/alt="[^"]*"/, 'alt=""')}<button type="button" class="lh-menu-btn lh-close" style="display:inline-flex">${icon.close()}Close</button></div>
<nav aria-label="DiMoLab"><ul>${nav.map((n) => `<li><a${href(n.href)}${n.id === active ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('')}${h.personLabel ? `<li><a${href(h.personHref)}>${esc(h.personLabel)}</a></li>` : ''}</ul></nav>${join}
</div>`;
}

function wireMenu(root) {
  const open = root.querySelector('.lh .lh-menu-btn'); const panel = root.querySelector('#lab-menu');
  if (!open || !panel) return;
  const close = panel.querySelector('.lh-close');
  const hide = () => { panel.hidden = true; open.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('menu-open'); open.focus(); };
  open.addEventListener('click', () => { panel.hidden = false; open.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('menu-open'); close.focus(); });
  close.addEventListener('click', hide);
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) { panel.hidden = true; document.documentElement.classList.remove('menu-open'); } });
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return hide();
    if (e.key !== 'Tab') return;
    const f = [...panel.querySelectorAll('a, button')]; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

/* ---------- Footer ---------- */
export function footer(c) {
  const f = c.lab?.footer || {}, h = c.lab?.header || {};
  const links = (f.links || []).filter((l) => l.label && l.href).map((l) => `<a${href(l.href)}>${esc(l.label)}</a>`).join('');
  const contact = [f.email ? `<a href="mailto:${esc(f.email)}">${esc(f.email)}</a>` : '', f.phone ? `<a href="tel:${esc(f.phoneHref || f.phone)}">${esc(f.phone)}</a>` : '', f.address ? `<span>${esc(f.address)}</span>` : ''].join('');
  return `<footer class="lf"><div class="lf-in">
<div class="lf-row"><div class="lf-name">${img(h.logo, '').replace(/alt="[^"]*"/, 'alt=""')}<span>${esc(f.name || '')}</span></div><nav class="lf-links" aria-label="Footer">${links}</nav></div>
<div class="lf-row lf-bottom"><div class="lf-links">${contact}</div><span>${esc(fill(f.copyright, { year: today().getFullYear() }))}</span></div>
</div></footer>`;
}

/**
 * Order sections as the professor chose, drop hidden ones and ones with nothing to show.
 * secs: { id: html or '' }. Returns { html, rail } where rail only lists sections that are on the page.
 */
/** Sections and editor blocks in the order chosen in the editor, with the side menu to match. */
export function arrange(page, secs) {
  return arrangeAll(page, secs, { sec: 'lab-sec', h2: 'lab-h2' });
}

export function railHtml(c, items) {
  if (!items.length) return '';
  return `<aside class="lab-rail"><nav aria-label="On this page"><div class="rt">${esc(c.lab?.header?.onThisPage || 'On this page')}</div><div class="rl"><ul>${items.map((r) => `<li><a href="#${esc(r.id)}">${esc(r.label)}</a></li>`).join('')}</ul></div></nav></aside>`;
}

export function wireRail() {
  const rail = document.querySelector('.lab-rail .rl');
  if (!rail) return;
  const links = [...rail.querySelectorAll('a')];
  const sections = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  scrollSpy({ links, sections, start: sections[0], end: document.querySelector('.lf'), rail, onChange: () => {} });
}

/** Load content, draw header and footer. Returns content. */
export async function bootLab(active, opts = {}) {
  const c = await getContent();
  useContent(c);
  applySettings(c);
  document.body.classList.add('lab-page');
  const head = document.getElementById('lab-header');
  if (head) { head.innerHTML = header(c, active, opts); wireMenu(head); }
  const foot = document.getElementById('lab-footer');
  if (foot) foot.innerHTML = footer(c);
  return c;
}

/** Scroll to the #hash after the page has drawn (content arrives after load). */
export function honorHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const go = () => { const el = document.getElementById(id); if (el && !el.hidden) el.scrollIntoView({ block: 'start' }); };
  requestAnimationFrame(go);
  // Photos above the target load later and push it down, so land on it again once they have.
  if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(go, 50), { once: true });
  else setTimeout(go, 300);
}

/**
 * Keeps short names with hyphens, such as SARS-CoV-2 or COVID-19, on one line.
 * Takes HTML that is already escaped and only touches the text between tags.
 */
export function keepNames(html) {
  return String(html).split(/(<[^>]*>)/).map((part) => (part.startsWith('<') ? part
    : part.replace(/(^|[^\w-])([A-Za-z0-9]+(?:-[A-Za-z0-9]+)+)(?=$|[^\w-])/g, (m, pre, w) => (w.length <= 18 && /[A-Z0-9]/.test(w.replace(/^./, '')) ? `${pre}<span class="nw">${w}</span>` : m)))).join('');
}
