// Page editor (AdminPage), for every page: sections with up, down and hide, and every field of the chosen section.
import { h, getPath, toast, plural } from '../ui.js';
import { app, edit, publishAll, openPreview } from '../app.js';
import { pageDef, orderedSections, isFixed, PAGES } from '../pages-def.js';
import { renderNode, renderObjectInto, labelFor, itemList, openPath } from '../fields.js';
import { BLOCK_KINDS, BLOCK_GUIDES, newBlock } from '../../lib/blocks-def.js';
import { livePreview } from '../live-preview.js';

const selected = {};
const ADD = '__add';

export default {
  async render(view, { arg, params, navigate }) {
    if (!pageDef(arg, app.draft)) { if (arg && arg.startsWith('my-')) { navigate('#/pages'); return; } }
    const pageId = pageDef(arg, app.draft) ? arg : 'home';
    const def = pageDef(pageId, app.draft);
    if (params.section) selected[pageId] = params.section;

    const hiddenList = () => getPath(app.draft, def.hiddenPath) || [];
    const setOrder = (ids, what = 'order of sections') => edit((d) => {
      const parts = def.orderPath.split('.');
      let o = d;
      for (const p of parts.slice(0, -1)) o = o[p] ??= {};
      o[parts.at(-1)] = ids;
    }, def.name + ': ' + what);
    const setHidden = (ids, what = 'shown sections') => edit((d) => {
      const parts = def.hiddenPath.split('.');
      let o = d;
      for (const p of parts.slice(0, -1)) o = o[p] ??= {};
      o[parts.at(-1)] = ids;
    }, def.name + ': ' + what);

    const listBox = h('section', { class: 'a-card pe-list', 'aria-labelledby': 'pe-list-h' });
    const panel = h('section', { class: 'a-card pe-panel', 'aria-labelledby': 'pe-sec-h' });

    const drawList = (focus) => {
      const secs = orderedSections(pageId, app.draft);
      const hidden = hiddenList();
      // A new page of his own with no blocks yet opens on the list of blocks to add.
      if (selected[pageId] === undefined && def.own && !(getPath(app.draft, def.blocksPath) || []).length) selected[pageId] = ADD;
      if (selected[pageId] !== ADD && !secs.some((s) => s.id === selected[pageId])) selected[pageId] = secs[0]?.id;
      listBox.replaceChildren(h('h2', { class: 'pe-list-head', id: 'pe-list-h', style: { margin: 0 } }, 'Sections, top to bottom'));
      const ul = h('ul', { class: 'rows' });
      const movable = secs.filter((s) => !isFixed(pageId, s, app.draft) && !s.hideOnly);
      secs.forEach((s) => {
        const hid = hidden.includes(s.id);
        const on = s.id === selected[pageId];
        const fixed = isFixed(pageId, s, app.draft);
        const still = fixed || s.hideOnly;
        const i = movable.indexOf(s);
        const move = (d) => {
          const ids = movable.map((x) => x.id);
          [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
          const keep = (getPath(app.draft, def.orderPath) || []).filter((x) => !ids.includes(x));
          setOrder([...ids, ...keep], 'moved ' + s.name + (d < 0 ? ' up' : ' down'));
          drawList({ id: s.id, btn: d < 0 ? 'up' : 'down' });
        };
        const li = h('li', { class: 'pe-sec' + (on ? ' on' : '') + (hid ? ' hid' : ''), style: { borderTop: ul.children.length ? '' : '0' } },
          h('button', { type: 'button', class: 'pe-pick', 'aria-current': on ? 'true' : null, dataset: { sec: s.id }, onclick: () => { selected[pageId] = s.id; drawList({ id: s.id, btn: 'pick' }); drawPanel(); if (matchMedia('(max-width: 1100px)').matches) panel.scrollIntoView({ block: 'start' }); } },
            h('span', { class: 'n' }, s.name, hid ? h('span', { class: 'sr-only' }, ' (hidden)') : null), h('span', { class: 's' }, s.sub)),
          still ? null : h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move ' + s.name + ' up', disabled: i === 0, dataset: { up: s.id }, onclick: () => move(-1) }, '↑'),
          still ? null : h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move ' + s.name + ' down', disabled: i === movable.length - 1, dataset: { down: s.id }, onclick: () => move(1) }, '↓'),
          fixed ? null : h('button', { type: 'button', class: 'pe-eye', 'aria-pressed': String(hid), 'aria-label': (hid ? 'Show ' : 'Hide ') + s.name, dataset: { eye: s.id }, onclick: () => {
            setHidden(hid ? hidden.filter((x) => x !== s.id) : [...hidden, s.id], (hid ? 'showed ' : 'hid ') + s.name);
            drawList({ id: s.id, btn: 'eye' });
            toast(s.name + (hid ? ' will show again' : ' is hidden') + ' once you publish.');
          } }, hid ? 'Show' : 'Hide'));
        ul.append(li);
      });
      listBox.append(ul);
      if (def.blocksPath) {
        listBox.append(h('div', { class: 'pe-add' }, h('button', { type: 'button', class: 'btn btn-primary pe-add-btn', 'aria-expanded': String(selected[pageId] === ADD), onclick: () => { selected[pageId] = ADD; drawList(); drawPanel(); panel.querySelector('h2')?.focus(); } }, '+ Add a block')));
      }
      if (focus) {
        const sel = focus.btn === 'pick' ? '[data-sec="' + focus.id + '"]' : focus.btn === 'eye' ? '[data-eye="' + focus.id + '"]' : '[data-' + focus.btn + '="' + focus.id + '"]';
        let el = listBox.querySelector(sel);
        if (el?.disabled) el = listBox.querySelector(focus.btn === 'up' ? '[data-down="' + focus.id + '"]' : '[data-up="' + focus.id + '"]');
        el?.focus();
      }
    };

    /** Add a new block of a kind, place it last among the movable sections, and open it. */
    const addBlock = (type) => {
      const list = getPath(app.draft, def.blocksPath) || [];
      const b = newBlock(type, list.map((x) => x.id));
      const movableIds = orderedSections(pageId, app.draft).filter((x) => !isFixed(pageId, x, app.draft) && !x.hideOnly).map((x) => x.id);
      edit((d) => {
        const parts = def.blocksPath.split('.');
        let o = d;
        for (const p of parts.slice(0, -1)) o = o[p] ??= {};
        (o[parts.at(-1)] ??= []).push(b);
        const op = def.orderPath.split('.');
        let q = d;
        for (const p of op.slice(0, -1)) q = q[p] ??= {};
        const keep = (q[op.at(-1)] || []).filter((x) => !movableIds.includes(x));
        q[op.at(-1)] = [...movableIds, b.id, ...keep];
      }, def.name + ': added a block');
      selected[pageId] = b.id;
      drawList();
      drawPanel();
      toast('Block added. Fill it in, then press Publish changes.');
      panel.querySelector('input, textarea')?.focus();
    };

    /** Remove a block from the page, its place in the order and the hidden list. History keeps it for Undo. */
    const removeBlock = (id) => {
      edit((d) => {
        const del = (path, fn) => { const parts = path.split('.'); let o = d; for (const p of parts.slice(0, -1)) { o = o?.[p]; if (!o) return; } if (Array.isArray(o[parts.at(-1)])) o[parts.at(-1)] = fn(o[parts.at(-1)]); };
        del(def.blocksPath, (a) => a.filter((x) => x.id !== id));
        del(def.orderPath, (a) => a.filter((x) => x !== id));
        del(def.hiddenPath, (a) => a.filter((x) => x !== id));
      }, def.name + ': removed a block');
      selected[pageId] = null;
      drawList();
      drawPanel();
      toast('Block removed. History can bring it back.');
    };

    const drawPicker = () => {
      panel.append(h('h2', { id: 'pe-sec-h', class: 'a-h2-serif', tabindex: '-1' }, 'Add a block'),
        h('p', { class: 'a-help' }, 'Each picture shows roughly what the block looks like on the page. Pick one. It goes at the end of the page, and you can move it up or down afterwards.'),
        h('div', { class: 'blk-kinds' }, ...BLOCK_KINDS.map((k) => h('button', { type: 'button', class: 'blk-kind', onclick: () => addBlock(k.type) }, sketch(k.type), h('span', { class: 'n' }, k.name), h('span', { class: 's' }, k.about)))));
    };

    // The live preview beside the editor. He can hide it, and the choice is remembered.
    let showPreview = true;
    try { showPreview = localStorage.getItem('nv-live-preview') !== 'off'; } catch { /* keep it on */ }
    let preview = null;
    const wrap = h('div', { class: 'pe-wrap' });
    const previewBtn = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false' });
    // He clicked something in the preview: open its section here and put the cursor in the box that holds those words.
    // Put the cursor in the box for one piece of content, or the nearest box around it, and flash it.
    const focusPath = (path) => {
      // The box for that exact piece of content, or the nearest one around it.
      let hit = null;
      if (path) {
        const parts = path.split('.');
        for (let n = parts.length; n > 0 && !hit; n--) {
          const box = panel.querySelector('[data-path="' + CSS.escape(parts.slice(0, n).join('.')) + '"]');
          if (box) hit = (path.endsWith('.value') && box.matches('.numrow') ? box.querySelector('input') : null) || box.querySelector('input:not([type="file"]):not([type="search"]), textarea, select, button.ph-btn') || box;
        }
      }
      const target = hit || panel.querySelector('h2');
      target.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      if (hit) {
        hit.focus?.({ preventScroll: true });
        const box = hit.closest('.f, .numrow') || hit;
        box.classList.add('pick-flash');
        setTimeout(() => box.classList.remove('pick-flash'), 1800);
      } else panel.querySelector('h2')?.focus?.();
    };
    const pickFromPreview = ({ sectionId, text, src, chrome }) => {
      const found = findSection(pageId, { sectionId, text, src, chrome });
      if (!found) { toast('Could not tell which part that is. Pick it in the list of sections.'); return; }
      if (found.screen) { toast('Papers are kept under ' + found.name + '. Opening it.'); navigate(found.screen); return; }
      if (found.pageId !== pageId) {
        toast('That is edited on ' + found.pageName + '. Opening it.');
        if (found.path) openPath(found.path);
        navigate('#/page/' + found.pageId + '?section=' + encodeURIComponent(found.sectionId) + (found.path ? '&at=' + encodeURIComponent(found.path) : ''));
        return;
      }
      if (found.path) openPath(found.path);
      selected[pageId] = found.sectionId;
      drawList();
      drawPanel();
      focusPath(found.path);
    };
    const setPreviewOn = (on) => {
      showPreview = on;
      try { localStorage.setItem('nv-live-preview', on ? 'on' : 'off'); } catch { /* fine */ }
      previewBtn.textContent = on ? 'Hide live preview' : 'Show live preview';
      previewBtn.setAttribute('aria-pressed', String(on));
      wrap.classList.toggle('with-preview', on);
      if (on && !preview && def.file) { preview = livePreview(def.file, pickFromPreview); wrap.append(preview.el); preview.show(selected[pageId]); }
      if (!on && preview) { preview.destroy(); preview.el.remove(); preview = null; }
    };
    previewBtn.addEventListener('click', () => setPreviewOn(!showPreview));
    const unwatch = () => { if (!document.body.contains(wrap)) { preview?.destroy(); obs.disconnect(); } };
    const obs = new MutationObserver(unwatch);

    const drawPanel = () => {
      const secs = orderedSections(pageId, app.draft);
      panel.replaceChildren();
      preview?.show(selected[pageId]);
      if (selected[pageId] === ADD) { drawPicker(); return; }
      const s = secs.find((x) => x.id === selected[pageId]);
      if (!s) {
        if (def.blocksPath) drawPicker();
        else panel.append(h('p', { class: 'a-muted' }, 'This page has no sections yet.'));
        return;
      }
      const note = def.name + ': ' + s.name;
      const ctx = { note };
      const blockType = s.block ? getPath(app.draft, s.paths[0])?.type : null;
      panel.append(h('h2', { id: 'pe-sec-h', class: 'a-h2-serif', tabindex: '-1' }, s.name),
        blockType ? guideBox(blockType) : h('p', { class: 'a-help' }, s.help || 'Change any of these. The live preview shows the result, and visitors see it after you press Publish changes.'));
      if (hiddenList().includes(s.id)) panel.append(h('p', { class: 'note note-warn' }, 'This section is hidden on your website. Press Show in the list to bring it back.'));
      if (!isFixed(pageId, s, app.draft) && def.hiddenPath && !s.noRoom) panel.append(roomControl(s, def, pageId));
      const fields = h('div', { class: 'fields' });
      if (s.block) {
        renderObjectInto(fields, s.paths[0], ctx);
        // Keep the block's name in the section list in step with its heading as he types.
        let tm;
        fields.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => drawList(), 300); });
        let armed = false;
        const rm = h('button', { type: 'button', class: 'btn btn-danger', onclick: () => {
          if (!armed) { armed = true; rm.textContent = 'Press again to remove this block'; setTimeout(() => { armed = false; rm.textContent = 'Remove this block'; }, 4000); return; }
          removeBlock(s.id);
        } }, 'Remove this block');
        panel.append(fields, h('div', { class: 'pe-rm' }, rm));
        return;
      }
      for (const p of s.paths) {
        const key = p.split('.').at(-1);
        const v = getPath(app.draft, p);
        let el;
        if (key === 'latest' && Array.isArray(v)) el = itemList(p, key, labelFor(key), ctx);
        else el = renderNode(p, key, ctx, { label: sectionLabel(p, key) });
        if (el) fields.append(el);
      }
      if (s.id === 'latest' && app.draft.settings?.lists) {
        fields.append(h('p', { class: 'a-help', style: { margin: 0 } }, 'Home shows ' + ((app.draft.settings?.lists?.homeLatest ?? 1) === 1 ? 'the newest item' : 'the newest ' + plural(app.draft.settings.lists.homeLatest, 'item')) + ' from your ', h('a', { href: '#/news' }, 'News'), '. Add news there. Change how many show in ', h('a', { href: '#/lists' }, 'Lists and pins'), '.'));
      }
      panel.append(fields);
      if (params.add === '1' && s.id === params.section) {
        params.add = null;
        const addBtn = [...panel.querySelectorAll('.add-btn')].pop();
        if (addBtn) setTimeout(() => addBtn.click());
      }
    };

    view.replaceChildren(...[
      h('div', { class: 'a-head' },
        h('div', null, h('div', { class: 'a-eyebrow' }, def.eyebrow ? def.eyebrow : def.own ? (def.site === 'lab' ? 'Your own DiMoLab page' : 'Your own page') : pageId.startsWith('lab-') ? 'DiMoLab' : 'Your pages'),
          h('h1', { class: 'a-h1' }, def.name),
          h('p', { class: 'a-lede' }, def.lede ? def.lede : def.blocksPath ? 'Every word, number, photo and button on this page is here. Move sections up or down, hide one, or add a block.' : 'Every word, number, photo and button on this page is here. Move sections up or down, or hide one.')),
        h('div', { class: 'a-head-actions' },
          previewBtn,
          h('button', { type: 'button', class: 'btn', onclick: () => openPreview(def.file) }, 'Open preview in a new tab'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => publishAll(def.name + ': published changes') }, 'Publish changes'))),
      pageId === 'news' ? h('p', { class: 'a-help' }, 'To add a news item with a photo, use ', h('a', { href: '#/news?new=1' }, 'Add a news item'), '.') : null,
      pageId === 'lab-publications' ? h('p', { class: 'a-help' }, 'To add papers, attach PDFs or check Crossref for new ones, go to ', h('a', { href: '#/publications' }, 'Publications'), '.') : null,
      pageId === 'lab-join' ? h('p', { class: 'a-help' }, 'Requests people send arrive in ', h('a', { href: '#/join-requests' }, 'Join requests'), '.') : null,
      wrap].filter(Boolean));
    wrap.append(h('div', { class: 'pe' }, listBox, panel));
    drawList();
    drawPanel();
    setPreviewOn(showPreview && window.innerWidth >= 1100);
    obs.observe(view.parentNode || document.body, { childList: true, subtree: true });
    view.refresh = () => { drawList(); drawPanel(); };
    if (params.at) setTimeout(() => focusPath(params.at));
    else if (params.section) setTimeout(() => panel.querySelector('h2')?.scrollIntoView({ block: 'start' }));
  },
};

/** How to fill in a block: numbered steps, open until he closes it. */
function guideBox(type) {
  const g = BLOCK_GUIDES[type];
  if (!g) return null;
  const box = h('details', { class: 'guide-box', open: true },
    h('summary', null, 'How to fill in this block'),
    h('ol', null, g.steps.map((t) => h('li', null, t))),
    h('p', { class: 'a-small a-muted', style: { margin: '10px 0 0' } }, 'The grey words in empty boxes are only examples. They never show on your website. Visitors see your block after you press Publish changes.'));
  return box;
}

/** A small picture of what each kind of block looks like. */
function sketch(type) {
  const bar = (w, cls = '') => h('i', { class: 'sk-bar ' + cls, style: { width: w } });
  const box = (cls, ...kids) => h('span', { class: 'sk-' + cls }, ...kids);
  const parts = {
    text: [bar('55%', 'hd'), bar('95%'), bar('90%'), bar('70%')],
    photoText: [box('row', box('photo'), box('col', bar('80%', 'hd'), bar('95%'), bar('85%'), box('btn')))],
    cards: [bar('45%', 'hd'), box('row', ...[1, 2, 3].map(() => box('card', bar('70%', 'hd'), bar('90%'), bar('60%'))))],
    list: [bar('40%', 'hd'), ...[1, 2, 3].map(() => box('line', bar('60%'), bar('14%')))],
    numbers: [bar('45%', 'hd'), box('row', ...['65+', '70+', '44'].map((n) => box('num', h('b', null, n), bar('80%'))))],
    quote: [h('b', { class: 'sk-q' }, '“'), bar('90%'), bar('75%'), bar('35%', 'hd')],
    gallery: [bar('35%', 'hd'), box('row', box('photo'), box('photo'), box('photo'))],
    buttons: [bar('50%', 'hd'), box('row', box('btn'), box('btn', null))],
    panel: [box('panel', bar('55%', 'hd light'), bar('80%', 'light'), box('btn', null))],
  };
  return h('span', { class: 'sk', 'aria-hidden': 'true' }, ...(parts[type] || []));
}

const NICE = {
  'person.name': 'Name', 'person.titleLine1': 'Title, first line', 'person.titleLine2': 'Title, second line', 'person.tagline': 'Tagline',
  'home.dimoLine': 'Line', 'home.dimoSub': 'Small line under it', 'home.buttons': 'Buttons', 'home.research': 'Text',
  'grants': 'Grants', 'grantsNote': 'Note under the grants', 'links': 'Your links', 'about.heading': 'Heading', 'about.button': 'Button',
};
function sectionLabel(p, key) {
  return NICE[p] || labelFor(key, p);
}

/**
 * How much room a section takes on the page, set by dragging the edge of a box like an event in a
 * calendar, or by pressing Small, Medium or Large. Stored in <page>.sizes; Large is the normal width.
 */
const ROOMS = ['small', 'medium', 'large'];
const ROOM_NAMES = { small: 'Small', medium: 'Medium', large: 'Large' };
const ROOM_HELP = {
  reach: { small: 'The map is shorter and lists the 4 countries with the most. The rest open from an underlined line below the list.', medium: 'Lists the 6 countries with the most. The rest open from an underlined line below the list.', large: 'Lists the 10 countries with the most. The rest open from an underlined line below the list.' },
  any: { small: 'A narrow column, about half the page.', medium: 'A little narrower than the page.', large: 'The full width of the page.' },
};
function roomControl(s, def, pageId) {
  const path = def.hiddenPath.replace(/hidden$/, 'sizes');
  const now = () => (getPath(app.draft, path) || {})[s.id] || 'large';
  let cur = now();
  const help = h('p', { class: 'a-help room-help' });
  const box = h('div', { class: 'room-box' }, h('span', { class: 'room-name' }));
  const grip = h('span', { class: 'room-grip', role: 'slider', tabindex: '0', 'aria-label': 'Room on the page for ' + s.name, 'aria-valuemin': '1', 'aria-valuemax': '3' });
  box.append(grip);
  const track = h('div', { class: 'room-track' }, h('span', { class: 'room-stop', style: { left: '33.3%' } }), h('span', { class: 'room-stop', style: { left: '66.6%' } }), box);
  const chips = ROOMS.map((r) => h('button', { type: 'button', class: 'btn room-chip', dataset: { room: r }, onclick: () => set(r) }, ROOM_NAMES[r]));
  const show = (r) => {
    box.style.width = ['34%', '67%', '100%'][ROOMS.indexOf(r)];
    box.querySelector('.room-name').textContent = ROOM_NAMES[r];
    grip.setAttribute('aria-valuenow', String(ROOMS.indexOf(r) + 1));
    grip.setAttribute('aria-valuetext', ROOM_NAMES[r]);
    for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.room === r));
    help.textContent = (ROOM_HELP[s.id] || ROOM_HELP.any)[r];
  };
  const set = (r) => {
    if (r === cur) { show(r); return; }
    cur = r; show(r);
    edit((d) => {
      const parts = path.split('.');
      let o = d;
      for (const p of parts.slice(0, -1)) o = o[p] ??= {};
      const m = { ...(o[parts.at(-1)] || {}) };
      if (r === 'large') delete m[s.id]; else m[s.id] = r;
      o[parts.at(-1)] = m;
    }, def.name + ': made ' + s.name + ' ' + ROOM_NAMES[r].toLowerCase());
  };
  // Drag the right edge; it snaps to the nearest size when let go.
  grip.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    box.classList.add('dragging');
    const rect = track.getBoundingClientRect();
    const at = (x) => Math.min(1, Math.max(0.2, (x - rect.left) / rect.width));
    const move = (ev) => { box.style.width = (at(ev.clientX) * 100).toFixed(1) + '%'; };
    const up = (ev) => {
      grip.removeEventListener('pointermove', move);
      box.classList.remove('dragging');
      const f = at(ev.clientX);
      set(f < 0.5 ? 'small' : f < 0.84 ? 'medium' : 'large');
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up, { once: true });
    grip.addEventListener('pointercancel', () => { box.classList.remove('dragging'); show(cur); }, { once: true });
  });
  grip.addEventListener('keydown', (e) => {
    const i = ROOMS.indexOf(cur);
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(ROOMS[Math.min(2, i + 1)]); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(ROOMS[Math.max(0, i - 1)]); }
  });
  show(cur);
  return h('div', { class: 'room' }, h('h3', { class: 'room-h' }, 'Room on the page'),
    h('p', { class: 'a-help' }, 'Drag the edge of the box to make this section bigger or smaller, or press a size.'),
    track, h('div', { class: 'room-chips' }, ...chips), help);
}

/**
 * Which editor section holds what he clicked in the preview: the section whose content has those
 * exact words (or that photo) wins, first on this page, then on the other pages. The part of the
 * page he clicked in breaks ties.
 */
const norm = (v) => String(v ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
function strings(v, path, out = []) {
  if (typeof v === 'string' || typeof v === 'number') out.push([path, String(v)]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, path + '.' + i, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, path + '.' + k, out);
  return out;
}
function score(values, want, src) {
  let best = 0, at = null;
  const file = src ? decodeURIComponent(String(src).split('?')[0]).replace(/^(\.\.\/)+|^\.\//, '') : '';
  for (const [where, raw] of values) {
    const v = norm(raw);
    const was = best;
    if (!v) continue;
    if (file && (v === norm(file) || norm(file).endsWith(v.replace(/^(\.\.\/)+|^\.\//, '')) || v.endsWith(norm(file)))) best = Math.max(best, 120);
    if (!want) continue;
    if (v === want) best = Math.max(best, 100);
    else if (want.length >= 4 && v.includes(want)) best = Math.max(best, 60 + 20 * (want.length / v.length));
    else if (v.length >= 6 && want.includes(v)) best = Math.max(best, 50 * (v.length / want.length));
    if (best > was) at = where;
  }
  return { n: best, at };
}
function findSection(pageId, { sectionId, text, src, chrome }) {
  const want = norm(text);
  const ids = [pageId, ...Object.keys(PAGES).filter((x) => x !== pageId)];
  let top = null;
  for (const id of ids) {
    const def = pageDef(id, app.draft);
    if (!def) continue;
    for (const s of orderedSections(id, app.draft)) {
      const r = score(s.paths.flatMap((p) => strings(getPath(app.draft, p), p)), want, src);
      const n = r.n;
      if (!n) continue;
      const bonus = (id === pageId ? 5 : 0) + (id === pageId && s.id === sectionId ? 10 : 0) + (chrome && /header|footer|university/.test(s.id) ? 8 : 0);
      if (!top || n + bonus > top.n) top = { n: n + bonus, pageId: id, pageName: def.name, sectionId: s.id, path: r.at };
    }
    if (top && top.pageId === pageId && top.n >= 100) break;
  }
  if (!(top && top.n >= 100) && want.length >= 12) {
    const papers = strings(app.draft.publications || [], 'publications').concat(strings(app.draft.submitted || [], 'submitted'));
    const r = score(papers, want, '');
    const i = /^publications\.(\d+)\./.exec(r.at || '');
    if (r.n >= 60 && (!top || r.n > top.n)) return { screen: '#/publications' + (i ? '?paper=' + i[1] : ''), name: 'Papers' };
  }
  if (top && top.n >= 30) return top;
  const here = orderedSections(pageId, app.draft);
  const own = here.find((x) => x.id === sectionId);
  return own ? { pageId, sectionId: own.id } : null;
}
