// History (AdminHistory): every saved and published change, with before, after and Undo.
import * as store from '../../lib/store.js';
import { h, when, tabs } from '../ui.js';
import { undoEntry, publishParts, discardAll } from '../app.js';

export default {
  async render(view) {
    let filter = 'all';
    const draw = async (focusId) => {
      const all = await store.listHistory();
      const rows = all.filter((e) => filter === 'all' || (filter === 'live' && e.state !== 'Draft') || (filter === 'draft' && e.state === 'Draft'));
      const list = h('ul', { class: 'rows a-card' });
      const panel = h('div', { id: 'hist-list', role: 'tabpanel', 'aria-labelledby': 'ht-' + filter }, list);
      for (const e of rows) {
        const d = store.describeEntry(e);
        const undone = e.state === 'Undone';
        const btn = e.state === 'Draft'
          ? h('span', { class: 'hist-actions' },
            h('button', { type: 'button', class: 'btn btn-sm', dataset: { id: e.id }, 'aria-label': 'Publish: ' + e.what, onclick: async () => { await publishParts(Object.keys(e.after || {}), e.what); draw(e.id); } }, 'Publish'),
            h('button', { type: 'button', class: 'btn btn-sm', 'aria-label': 'Undo, not published: ' + e.what, onclick: async () => { await undoEntry(e.id); draw(); } }, 'Undo'))
          : h('button', { type: 'button', class: 'btn btn-sm' + (undone ? ' btn-undone' : ''), dataset: { id: e.id }, 'aria-label': undone ? 'Undone. Press to put back: ' + e.what : 'Undo: ' + e.what,
            onclick: async () => { await undoEntry(e.id); draw(e.id); } }, undone ? 'Undone' : 'Undo');
        list.append(h('li', { class: 'hist-row' },
          h('span', { class: 'when' }, when(e.at, true)),
          h('span', null,
            h('span', { class: 'what' }, e.what, ' ', h('span', { class: 'pill ' + (e.state === 'Live' ? 'pill-live' : e.state === 'Draft' ? 'pill-draft' : 'pill-undone'), style: { fontWeight: 400, marginLeft: '6px' } }, e.state)),
            h('span', { class: 'ba' },
              d.beforeText ? [h('span', { class: 'sr-only' }, 'Before: '), h('del', null, d.beforeText), ' '] : null,
              d.afterText ? [h('span', { class: 'sr-only' }, 'After: '), d.afterText] : (d.beforeText ? ' Removed' : ''),
              d.count > 1 ? h('span', { class: 'a-muted' }, ' (' + d.count + ' changes)') : null)),
          btn));
      }
      const drafts = all.filter((e) => e.state === 'Draft').length;
      let discard = null;
      if (drafts) {
        const ask = h('button', { type: 'button', class: 'btn' }, 'Throw away all unpublished changes');
        const box = h('div', { class: 'discard-box' }, ask);
        ask.addEventListener('click', () => {
          box.replaceChildren(
            h('p', { role: 'alert', style: { margin: '0 0 12px' } }, 'This removes all ' + drafts + (drafts === 1 ? ' unpublished change' : ' unpublished changes') + ' and brings the editor back to what visitors see now. Published changes stay in History.'),
            h('div', { class: 'move-actions' },
              h('button', { type: 'button', class: 'btn btn-danger', onclick: async () => { if (await discardAll()) draw(); } }, 'Yes, throw them away'),
              h('button', { type: 'button', class: 'btn', onclick: () => draw() }, 'Keep them')));
          box.querySelector('.btn-danger').focus();
        });
        discard = box;
      }
      if (!rows.length) list.append(h('li', { class: 'empty' }, 'No changes yet. Everything you save or publish shows here.'));
      view.replaceChildren(
        h('div', { style: { maxWidth: '1040px' } },
          h('div', { class: 'a-eyebrow' }, 'Library'),
          h('h1', { class: 'a-h1' }, 'History'),
          h('p', { class: 'a-lede', style: { maxWidth: '640px', marginBottom: '28px' } }, 'Every change you make is kept here. Undo puts back exactly what was there before, even months later. Changes marked Draft are not on the website yet: Publish puts one live, and Undo throws it away.'),
          discard,
          tabs({ label: 'Show', value: filter, items: [['all', 'All'], ['live', 'Published'], ['draft', 'Drafts']].map(([value, label]) => ({ value, label, id: 'ht-' + value, controls: 'hist-list' })), onchange: (v) => { filter = v; draw().then(() => document.getElementById('ht-' + v)?.focus()); } }),
          panel));
      if (focusId) view.querySelector('[data-id="' + focusId + '"]')?.focus();
    };
    view.refresh = () => draw();
    await draw();
  },
};
