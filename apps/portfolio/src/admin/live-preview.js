// The live preview beside the page editor: the real page, drawn from the draft, updating while he types.
// It loads the page itself in a frame with ?preview=live. The frame reads the draft from this browser,
// so nothing reaches visitors until he presses Publish.
import * as store from '../lib/store.js';
import { h } from './ui.js';
import { app, subscribe } from './app.js';

const SIZES = { computer: 1280, phone: 390 };
const KEY = 'nv-live-preview-size';

/** file: the page, such as 'about.html' or 'page.html?p=my-page'. Returns { el, show(sectionId), destroy() }. */
export function livePreview(file) {
  let size = 'computer';
  try { size = localStorage.getItem(KEY) === 'phone' ? 'phone' : 'computer'; } catch { /* keep computer */ }
  const src = () => {
    const u = new URL('../' + file, location.href);
    u.searchParams.set('preview', 'live');
    return u.pathname + u.search;
  };

  const frame = h('iframe', { class: 'livep-frame', title: 'Live preview of this page', src: src(), loading: 'eager', tabindex: '-1' });
  frame.inert = true; // a picture of the page: clicks and the keyboard stay in the editor
  const stage = h('div', { class: 'livep-stage' }, frame);
  const state = h('span', { class: 'livep-state', role: 'status' }, 'Up to date');
  const sizeBtn = (id, label) => {
    const b = h('button', { type: 'button', class: 'livep-size', 'aria-pressed': String(size === id) }, label);
    b.addEventListener('click', () => { size = id; try { localStorage.setItem(KEY, id); } catch { /* fine */ } fit(); bar.querySelectorAll('.livep-size').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); });
    return b;
  };
  const bar = h('div', { class: 'livep-bar' },
    h('strong', null, 'Live preview'), state,
    h('span', { class: 'livep-sizes', role: 'group', 'aria-label': 'Preview size' }, sizeBtn('computer', 'Computer'), sizeBtn('phone', 'Phone')));
  const el = h('section', { class: 'a-card livep', 'aria-label': 'Live preview' }, bar, stage,
    h('p', { class: 'a-small a-muted livep-note' }, 'Only you see this. Visitors see your changes after you press Publish changes.'));

  // Draw the page at its real width and shrink it to fit the space.
  const fit = () => {
    const w = SIZES[size];
    const room = stage.clientWidth || w;
    const scale = Math.min(1, room / w);
    frame.style.width = w + 'px';
    frame.style.height = Math.round(stage.clientHeight / scale) + 'px';
    frame.style.transform = `scale(${scale})`;
  };
  const ro = new ResizeObserver(fit);
  ro.observe(stage);

  let wanted = null;
  let scrollY = 0;
  const reveal = () => {
    try {
      const doc = frame.contentDocument;
      const target = wanted && doc?.getElementById('s-' + wanted);
      if (target) {
        target.scrollIntoView({ block: 'start' });
        doc.querySelectorAll('.livep-here').forEach((x) => x.classList.remove('livep-here'));
        target.style.outline = '4px solid #A6192E';
        target.style.outlineOffset = '6px';
        setTimeout(() => { target.style.outline = ''; target.style.outlineOffset = ''; }, 1400);
        wanted = null;
      } else if (scrollY) {
        frame.contentWindow.scrollTo(0, scrollY);
      }
    } catch { /* the page is still loading */ }
  };
  frame.addEventListener('load', () => {
    // Pages draw themselves a moment after they load.
    setTimeout(reveal, 250);
    setTimeout(reveal, 900);
    state.textContent = 'Up to date';
  });

  let timer = null;
  const refresh = () => {
    clearTimeout(timer);
    state.textContent = 'Updating';
    timer = setTimeout(() => {
      if (!store.setPreview(app.draft)) { state.textContent = 'This browser is full, so the preview cannot update'; return; }
      try { scrollY = frame.contentWindow.scrollY || 0; } catch { scrollY = 0; }
      try { frame.contentWindow.location.reload(); } catch { frame.src = src(); }
    }, 700);
  };
  store.setPreview(app.draft);
  const off = subscribe((kind) => { if (['draft', 'undo', 'publish', 'content'].includes(kind)) refresh(); });

  return {
    el,
    fit,
    /** Scroll the preview to a section, for example when he picks it in the list. */
    show(sectionId) {
      wanted = sectionId;
      reveal();
    },
    destroy() { off(); ro.disconnect(); clearTimeout(timer); },
  };
}
