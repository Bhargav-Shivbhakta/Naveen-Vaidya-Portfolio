// Page editor (AdminPage), for every page: sections with up, down and hide, and every field of the chosen section.
import { h, getPath, toast } from '../ui.js';
import { app, edit, publishAll, openPreview } from '../app.js';
import { PAGES, orderedSections, isFixed } from '../pages-def.js';
import { renderNode, labelFor, itemList } from '../fields.js';

const selected = {};

export default {
  async render(view, { arg, params, navigate }) {
    const pageId = PAGES[arg] ? arg : 'home';
    const def = PAGES[pageId];
    if (params.section) selected[pageId] = params.section;

    const hiddenList = () => getPath(app.draft, def.hiddenPath) || [];
    const setOrder = (ids) => edit((d) => {
      const parts = def.orderPath.split('.');
      let o = d;
      for (const p of parts.slice(0, -1)) o = o[p] ??= {};
      o[parts.at(-1)] = ids;
    }, def.name + ': order of sections');
    const setHidden = (ids) => edit((d) => {
      const parts = def.hiddenPath.split('.');
      let o = d;
      for (const p of parts.slice(0, -1)) o = o[p] ??= {};
      o[parts.at(-1)] = ids;
    }, def.name + ': shown sections');

    const listBox = h('section', { class: 'a-card pe-list', 'aria-labelledby': 'pe-list-h' });
    const panel = h('section', { class: 'a-card pe-panel', 'aria-labelledby': 'pe-sec-h' });

    const drawList = (focus) => {
      const secs = orderedSections(pageId, app.draft);
      const hidden = hiddenList();
      if (!secs.some((s) => s.id === selected[pageId])) selected[pageId] = secs[0]?.id;
      listBox.replaceChildren(h('h2', { class: 'pe-list-head', id: 'pe-list-h', style: { margin: 0 } }, 'Sections, top to bottom'));
      const ul = h('ul', { class: 'rows' });
      const movable = secs.filter((s) => !isFixed(pageId, s));
      secs.forEach((s) => {
        const hid = hidden.includes(s.id);
        const on = s.id === selected[pageId];
        const fixed = isFixed(pageId, s);
        const i = movable.indexOf(s);
        const move = (d) => {
          const ids = movable.map((x) => x.id);
          [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
          const keep = (getPath(app.draft, def.orderPath) || []).filter((x) => !ids.includes(x));
          setOrder([...ids, ...keep]);
          drawList({ id: s.id, btn: d < 0 ? 'up' : 'down' });
        };
        const li = h('li', { class: 'pe-sec' + (on ? ' on' : '') + (hid ? ' hid' : ''), style: { borderTop: ul.children.length ? '' : '0' } },
          h('button', { type: 'button', class: 'pe-pick', 'aria-current': on ? 'true' : null, dataset: { sec: s.id }, onclick: () => { selected[pageId] = s.id; drawList({ id: s.id, btn: 'pick' }); drawPanel(); if (matchMedia('(max-width: 1100px)').matches) panel.scrollIntoView({ block: 'start' }); } },
            h('span', { class: 'n' }, s.name, hid ? h('span', { class: 'sr-only' }, ' (hidden)') : null), h('span', { class: 's' }, s.sub)),
          fixed ? null : h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move ' + s.name + ' up', disabled: i === 0, dataset: { up: s.id }, onclick: () => move(-1) }, '↑'),
          fixed ? null : h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move ' + s.name + ' down', disabled: i === movable.length - 1, dataset: { down: s.id }, onclick: () => move(1) }, '↓'),
          fixed ? null : h('button', { type: 'button', class: 'pe-eye', 'aria-pressed': String(hid), 'aria-label': (hid ? 'Show ' : 'Hide ') + s.name, dataset: { eye: s.id }, onclick: () => {
            setHidden(hid ? hidden.filter((x) => x !== s.id) : [...hidden, s.id]);
            drawList({ id: s.id, btn: 'eye' });
            toast(s.name + (hid ? ' will show again' : ' is hidden') + ' once you publish.');
          } }, hid ? 'Show' : 'Hide'));
        ul.append(li);
      });
      listBox.append(ul);
      if (focus) {
        const sel = focus.btn === 'pick' ? '[data-sec="' + focus.id + '"]' : focus.btn === 'eye' ? '[data-eye="' + focus.id + '"]' : '[data-' + focus.btn + '="' + focus.id + '"]';
        let el = listBox.querySelector(sel);
        if (el?.disabled) el = listBox.querySelector(focus.btn === 'up' ? '[data-down="' + focus.id + '"]' : '[data-up="' + focus.id + '"]');
        el?.focus();
      }
    };

    const drawPanel = () => {
      const secs = orderedSections(pageId, app.draft);
      const s = secs.find((x) => x.id === selected[pageId]);
      panel.replaceChildren();
      if (!s) { panel.append(h('p', { class: 'a-muted' }, 'This page has no sections yet.')); return; }
      const note = def.name + ': ' + s.name;
      const ctx = { note };
      panel.append(h('h2', { id: 'pe-sec-h', class: 'a-h2-serif' }, s.name),
        h('p', { class: 'a-help' }, s.help || 'Change any of these and press Publish changes.'));
      if (hiddenList().includes(s.id)) panel.append(h('p', { class: 'note note-warn' }, 'This section is hidden on your website. Press Show in the list to bring it back.'));
      const fields = h('div', { class: 'fields' });
      for (const p of s.paths) {
        const key = p.split('.').at(-1);
        const v = getPath(app.draft, p);
        let el;
        if (key === 'latest' && Array.isArray(v)) el = itemList(p, key, labelFor(key), ctx);
        else el = renderNode(p, key, ctx, { label: sectionLabel(p, key) });
        if (el) fields.append(el);
      }
      if (s.id === 'latest' && app.draft.settings?.lists) {
        fields.append(h('p', { class: 'a-help', style: { margin: 0 } }, 'Home shows ' + (app.draft.settings.lists.homeLatest ?? 1) + ' latest item. Change how many in ', h('a', { href: '#/lists' }, 'Lists and pins'), '.'));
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
        h('div', null, h('div', { class: 'a-eyebrow' }, pageId.startsWith('lab-') ? 'DiMoLab' : 'Your pages'),
          h('h1', { class: 'a-h1' }, def.name),
          h('p', { class: 'a-lede' }, 'Every word, number, photo and button on this page is here. Move sections up or down, or hide one.')),
        h('div', { class: 'a-head-actions' },
          h('button', { type: 'button', class: 'btn', onclick: () => openPreview(def.file) }, 'Preview'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => publishAll(def.name + ': published changes') }, 'Publish changes'))),
      pageId === 'news' ? h('p', { class: 'a-help' }, 'To add a news item with a photo, use ', h('a', { href: '#/news?new=1' }, 'Add a news item'), '.') : null,
      pageId === 'lab-publications' ? h('p', { class: 'a-help' }, 'To add papers, attach PDFs or check Crossref for new ones, go to ', h('a', { href: '#/publications' }, 'Publications'), '.') : null,
      pageId === 'lab-join' ? h('p', { class: 'a-help' }, 'Requests people send arrive in ', h('a', { href: '#/join-requests' }, 'Join requests'), '.') : null,
      h('div', { class: 'pe' }, listBox, panel)].filter(Boolean));
    drawList();
    drawPanel();
    view.refresh = () => { drawList(); drawPanel(); };
    if (params.section) setTimeout(() => panel.querySelector('h2')?.scrollIntoView({ block: 'start' }));
  },
};

const NICE = {
  'person.name': 'Name', 'person.titleLine1': 'Title, first line', 'person.titleLine2': 'Title, second line', 'person.tagline': 'Tagline',
  'home.dimoLine': 'Line', 'home.dimoSub': 'Small line under it', 'home.buttons': 'Buttons', 'home.research': 'Text',
  'grants': 'Grants', 'grantsNote': 'Note under the grants', 'links': 'Your links', 'about.heading': 'Heading', 'about.button': 'Button',
};
function sectionLabel(p, key) {
  return NICE[p] || labelFor(key);
}
