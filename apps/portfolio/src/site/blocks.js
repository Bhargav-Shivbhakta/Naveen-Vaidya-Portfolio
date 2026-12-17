// Draws the blocks the professor adds in the editor. Each block becomes one section of the page,
// placed by the page's section order and hidden by its Hide switch like any built-in section.
// Empty parts are left out, so a half-filled block never shows gaps or placeholder text.
import '../styles/blocks.css';
import { BLOCK_TYPES } from '../lib/blocks-def.js';
import { countValue, content } from '../lib/counts.js';
import { esc, escLines, url, linkAttrs, shown, photoStyle } from './common.js';

const has = (s) => !!shown(s);
const btn = (b, cls) => (has(b?.label) && has(b?.href) ? `<a class="${cls}"${linkAttrs(b.href)}>${esc(b.label)}</a>` : '');
const img = (p, cls = '') => (has(p?.src) ? `<img class="${cls}" src="${esc(url(p.src))}" alt="${esc(p.alt || '')}" style="${photoStyle(p)}" loading="lazy">` : '');

/** ctx.sec and ctx.h2 are the page's own section and heading classes, so blocks match the page. */
function draw(b, ctx) {
  const hid = `h-${b.id}`;
  const heading = has(b.heading) ? `<h2 id="${hid}" class="${ctx.h2}">${esc(b.heading)}</h2>` : '';
  const lead = has(b.lead) ? `<p class="blk-lead">${esc(b.lead)}</p>` : '';
  let body = '';
  switch (b.type) {
    case 'text': {
      const ps = (b.paragraphs || []).filter(has);
      body = ps.map((t) => `<p class="blk-p">${escLines(t)}</p>`).join('');
      break;
    }
    case 'photoText': {
      const pic = img(b.photo, 'blk-pt-img');
      const words = `${heading}${has(b.text) ? `<p class="blk-p">${escLines(b.text)}</p>` : ''}${btn(b.button, 'blk-btn blk-btn-p')}`;
      if (!pic && !words) return '';
      return section(b, ctx, `<div class="blk-pt${b.side === 'right' ? ' right' : ''}${pic ? '' : ' nopic'}">${pic ? `<div class="blk-pt-ph">${pic}</div>` : ''}<div>${words}</div></div>`, heading);
    }
    case 'cards': {
      const cards = (b.cards || []).filter((k) => has(k.title) || has(k.text));
      body = cards.length ? `<div class="blk-cards">${cards.map((k) => `<div class="blk-card">${has(k.title) ? `<h3>${esc(k.title)}</h3>` : ''}${has(k.text) ? `<p>${escLines(k.text)}</p>` : ''}${btn(k.link, 'blk-link')}</div>`).join('')}</div>` : '';
      break;
    }
    case 'list': {
      const rows = (b.rows || []).filter((r) => has(r.title));
      body = rows.length ? `<ul class="blk-list">${rows.map((r) => {
        const t = has(r.href) ? `<a${linkAttrs(r.href)}>${esc(r.title)}</a>` : esc(r.title);
        return `<li><div class="blk-lt">${t}${has(r.detail) ? `<span class="blk-ld">${esc(r.detail)}</span>` : ''}</div>${has(r.year) ? `<span class="blk-ly">${esc(r.year)}</span>` : ''}</li>`;
      }).join('')}</ul>` : '';
      break;
    }
    case 'numbers': {
      // A figure set to count by itself takes its number from the content; otherwise the typed one.
      const fs = (b.figures || []).map((f) => ({ ...f, value: (f?.count ? countValue(f.count, content()) : null) ?? f?.value })).filter((f) => has(f.value));
      body = fs.length ? `<div class="blk-nums">${fs.map((f) => `<div><div class="blk-nv">${esc(f.value)}</div>${has(f.label) ? `<div class="blk-nl">${esc(f.label)}</div>` : ''}</div>`).join('')}</div>` : '';
      break;
    }
    case 'quote': {
      if (!has(b.quote)) return '';
      const who = [b.who, b.role].filter(has).map(esc).join(', ');
      return section(b, ctx, `<figure class="blk-quote"><blockquote>${escLines(b.quote)}</blockquote>${who ? `<figcaption>${who}</figcaption>` : ''}</figure>`, '');
    }
    case 'gallery': {
      const ps = (b.photos || []).filter((p) => has(p.src));
      body = ps.length ? `<div class="blk-gal">${ps.map((p) => `<figure>${img(p)}${has(p.caption) ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`).join('')}</div>` : '';
      break;
    }
    case 'buttons': {
      const bs = (b.buttons || []).map((x, i) => btn(x, i ? 'blk-btn blk-btn-o' : 'blk-btn blk-btn-p')).join('');
      const text = has(b.text) ? `<p class="blk-p">${escLines(b.text)}</p>` : '';
      body = text || bs ? `${text}${bs ? `<div class="blk-btns">${bs}</div>` : ''}` : '';
      break;
    }
    case 'panel': {
      const bs = (b.buttons || []).map((x) => btn(x, 'blk-btn blk-btn-w')).join('');
      if (!heading && !has(b.text) && !bs) return '';
      const h2 = has(b.heading) ? `<h2 id="${hid}">${esc(b.heading)}</h2>` : '';
      return section(b, ctx, `<div class="blk-panel"><div>${h2}${has(b.text) ? `<p>${escLines(b.text)}</p>` : ''}</div>${bs ? `<div class="blk-btns">${bs}</div>` : ''}</div>`, h2);
    }
    default:
      return '';
  }
  if (!body) return '';
  return section(b, ctx, heading + lead + body, heading);
}

function section(b, ctx, inner, heading) {
  const label = heading ? ` aria-labelledby="h-${b.id}"` : ` aria-label="${esc(b.type)}"`;
  return `<section id="s-${b.id}" class="${ctx.sec} blk blk-is-${b.type}"${label}>${inner}</section>`;
}

/** Every block of a page that has something to show, keyed by block id. */
export function renderBlocks(page, ctx) {
  const out = {};
  for (const b of page?.blocks || []) {
    if (!b || !BLOCK_TYPES.has(b.type) || !/^blk-[a-z0-9]+$/.test(String(b.id))) continue;
    const html = draw(b, ctx);
    if (html) out[b.id] = html;
  }
  return out;
}

/** Side menu entries for blocks with a heading, so new sections appear in "On this page". */
export function blockRail(page, id) {
  const b = (page?.blocks || []).find((x) => x.id === id);
  return b && has(b.heading) && b.type !== 'quote' ? { id: 's-' + id, label: b.heading } : null;
}

/**
 * Put a page's sections and blocks in the order chosen in the editor and leave out hidden ones.
 * secs maps built-in section ids to their HTML ('' when a section has nothing to show).
 * ctx.ids maps a section id to its element id when they differ (for the side menu).
 * Sections or blocks missing from the saved order go last, so nothing new is ever lost.
 * Returns the joined HTML, the side menu entries in page order, and the ids shown.
 */
export function arrange(page, secs, ctx) {
  const blocks = renderBlocks(page, ctx);
  const all = { ...secs, ...blocks };
  const order = (page?.sectionOrder || []).filter((id) => id in all);
  for (const id of Object.keys(all)) if (!order.includes(id)) order.push(id);
  const hidden = new Set(page?.hidden || []);
  const ids = order.filter((id) => !hidden.has(id) && all[id]);
  const rail = [];
  for (const id of ids) {
    const el = ctx?.ids?.[id] || 's-' + id;
    const r = (page?.rail || []).find((x) => x && x.id === el && shown(x.label));
    const entry = r || (id in blocks ? blockRail(page, id) : null);
    if (entry) rail.push(entry);
  }
  // The room he gave each section in the editor (Small, Medium; Large is the normal width).
  const sizes = page?.sizes || {};
  const sized = (id) => (sizes[id] === 'small' || sizes[id] === 'medium' ? String(all[id]).replace(/^(\s*<[a-z]+)/i, `$1 data-size="${sizes[id]}"`) : all[id]);
  return { html: ids.map(sized).join(''), rail, ids, hidden };
}
