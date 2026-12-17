// The live preview beside the page editor: the real page, drawn from the draft, updating while he types.
// It loads the page itself in a frame with ?preview=live. The frame reads the draft from this browser,
// so nothing reaches visitors until he presses Publish.
import * as store from '../lib/store.js';
import { h } from './ui.js';
import { app, subscribe } from './app.js';

// Screens to preview on, by their width in CSS pixels. hinge: where a fold or the gap between two screens falls.
const SIZES = {
  computer: { w: 1280, name: 'Computer' },
  tablet: { w: 820, name: 'Tablet' },
  phone: { w: 390, name: 'Phone' },
  big: { w: 1920, name: 'Large monitor' },
  laptop: { w: 1440, name: 'Laptop' },
  tabletWide: { w: 1180, name: 'Tablet, turned sideways' },
  trifold: { w: 1000, name: 'Trifold phone, fully open', hinges: [1 / 3, 2 / 3] },
  duo: { w: 1114, name: 'Two-screen phone, both screens (Surface Duo)', hinges: [0.5] },
  foldOpen: { w: 690, name: 'Folding phone, open', hinges: [0.5] },
  duoOne: { w: 540, name: 'Two-screen phone, one screen' },
  phoneBig: { w: 430, name: 'Large phone' },
  phoneSmall: { w: 320, name: 'Small phone' },
  foldCover: { w: 280, name: 'Folding phone, closed (cover screen)' },
};
const QUICK = ['computer', 'tablet', 'phone'];
const KEY = 'nv-live-preview-size';

/**
 * file: the page, such as 'about.html' or 'page.html?p=my-page'.
 * onPick({ sectionId, text, el }) runs when he clicks something in the preview, so the editor can open it.
 * Returns { el, show(sectionId), destroy() }.
 */
export function livePreview(file, onPick) {
  let size = 'computer';
  try { const v = localStorage.getItem(KEY); if (SIZES[v]) size = v; } catch { /* keep computer */ }
  const src = () => {
    const u = new URL('../' + file, location.href);
    u.searchParams.set('preview', 'live');
    return u.pathname + u.search;
  };

  const frame = h('iframe', { class: 'livep-frame', title: 'Live preview of this page. Click anything in it to edit it.', src: src(), loading: 'eager' });
  const hinges = h('div', { class: 'livep-hinges', 'aria-hidden': 'true' });
  // A click, or Enter on a link with the keyboard, opens that part in the editor. Links, buttons and
  // forms inside the preview do nothing else, so he never leaves the editor by accident.
  const stage = h('div', { class: 'livep-stage' }, frame, hinges);
  const state = h('span', { class: 'livep-state', role: 'status' }, 'Up to date');
  const choose = (id) => {
    size = id;
    try { localStorage.setItem(KEY, id); } catch { /* fine */ }
    bar.querySelectorAll('.livep-size').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.size === id)));
    more.value = QUICK.includes(id) ? '' : id;
    fit();
  };
  const sizeBtn = (id) => {
    const b = h('button', { type: 'button', class: 'livep-size', 'aria-pressed': String(size === id), dataset: { size: id } }, SIZES[id].name);
    b.addEventListener('click', () => choose(id));
    return b;
  };
  const moreId = 'livep-more-' + Math.random().toString(36).slice(2, 7);
  const more = h('select', { id: moreId, class: 'input livep-more' },
    h('option', { value: '' }, 'More screens'),
    Object.entries(SIZES).filter(([id]) => !QUICK.includes(id)).map(([id, x]) => h('option', { value: id }, x.name + ', ' + x.w + ' wide')));
  more.value = QUICK.includes(size) ? '' : size;
  more.addEventListener('change', () => choose(more.value || 'computer'));
  const bar = h('div', { class: 'livep-bar' },
    h('strong', null, 'Live preview'), state,
    h('span', { class: 'livep-sizes', role: 'group', 'aria-label': 'Preview size' }, ...QUICK.map(sizeBtn)),
    h('label', { class: 'sr-only', for: moreId }, 'Other screen to preview on'), more);
  const el = h('section', { class: 'a-card livep', 'aria-label': 'Live preview' }, bar, stage,
    h('p', { class: 'a-small a-muted livep-note' }, 'Click anything in the preview to edit it. Only you see this. Visitors see your changes after you press Publish changes.'));

  // Draw the page at its real width and shrink it to fit the space.
  const fit = () => {
    const w = SIZES[size].w;
    const room = stage.clientWidth || w;
    const scale = Math.min(1, room / w);
    frame.style.width = w + 'px';
    frame.style.height = Math.round(stage.clientHeight / scale) + 'px';
    frame.style.transform = `scale(${scale})`;
    // Draw where the fold or the gap between screens falls, so he sees what lands on it.
    hinges.replaceChildren(...(SIZES[size].hinges || []).map((x) => h('span', { style: { left: (x * w * scale) + 'px' } })));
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
  // Click to edit: outline what is under the pointer, and on a click tell the editor which section and words.
  const wire = () => {
    let doc;
    try { doc = frame.contentDocument; } catch { return; }
    if (!doc || doc.__nvWired) return;
    doc.__nvWired = true;
    const st = doc.createElement('style');
    st.textContent = '.nv-pick-sec{outline:2px dashed #A6192E!important;outline-offset:4px;cursor:pointer}.nv-pick-el{background:rgba(166,25,46,.10)!important;border-radius:3px;cursor:pointer}';
    doc.head.append(st);
    const secOf = (t) => t?.closest?.('[id^="s-"]') || null;
    let hs = null, he = null;
    const clear = () => { hs?.classList.remove('nv-pick-sec'); he?.classList.remove('nv-pick-el'); hs = he = null; };
    doc.addEventListener('mouseover', (e) => {
      clear();
      const t = e.target;
      if (!t?.closest) return;
      hs = secOf(t) || t.closest('header, footer, section') || doc.querySelector('main section, main > *');
      hs?.classList.add('nv-pick-sec');
      if (t !== hs && t.textContent.trim().length && t.textContent.trim().length < 400) { he = t; he.classList.add('nv-pick-el'); }
    });
    doc.addEventListener('mouseout', (e) => { if (!e.relatedTarget) clear(); });
    frame.addEventListener('mouseleave', clear);
    const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
    doc.addEventListener('submit', stop, true);
    doc.addEventListener('click', (e) => {
      stop(e);
      const t = e.target;
      if (!t?.closest) return;
      const sec = secOf(t);
      const im = t.closest('img') || (t.querySelector && !t.textContent.trim() ? t.querySelector('img') : null);
      const words = (im ? im.getAttribute('alt') : t.textContent) || '';
      onPick?.({ sectionId: sec ? sec.id.slice(2) : null, text: words.replace(/\s+/g, ' ').trim().slice(0, 200), src: im?.getAttribute('src') || '', chrome: !!t.closest('header, footer, #site-header, #lab-header') });
    }, true);
  };
  // Inside the editor the page's own main area is a preview, not a second main area of the editor.
  const unmain = () => {
    try { frame.contentDocument?.querySelectorAll('main').forEach((m) => { m.setAttribute('role', 'region'); m.setAttribute('aria-label', 'Preview of the page'); }); } catch { /* another origin */ }
  };
  // The page can be drawn and clicked before its photos finish loading, which is when 'load' fires.
  // So clicks are wired as soon as the page's document exists, and again on 'load'.
  const early = setInterval(() => {
    if (!frame.isConnected) { clearInterval(early); return; }
    try { const d = frame.contentDocument; if (d && d.readyState !== 'loading' && !d.__nvWired) { wire(); unmain(); } } catch { /* another origin */ }
  }, 100);
  frame.addEventListener('load', () => {
    unmain();
    setTimeout(unmain, 300);
    wire();
    setTimeout(wire, 300);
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
