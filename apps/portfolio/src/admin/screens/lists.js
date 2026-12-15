// Lists and pins (AdminDisplay): how many items each section shows, their order, and pins.
import { h, nextId, getPath, plural } from '../ui.js';
import { app, edit } from '../app.js';
import { allPinnable, pinPanel, pinActive, itemTitle, PIN_TARGETS, getPin } from '../pins.js';

const ROWS = [
  ['homeLatest', 'Home, Latest', (c) => plural((c.news?.highlights || []).length + (c.news?.press || []).length, 'news item'), 1],
  ['highlights', 'News, Highlights', (c) => plural((c.news?.highlights || []).length, 'item'), 3],
  ['press', 'News, In the press', (c) => plural((c.news?.press || []).length, 'story', 'stories'), 8],
  ['talks', 'News, Talks', (c) => plural((c.news?.talks || []).length, 'talk'), 6],
  ['honors', 'About, Honors', (c) => plural((c.about?.honors || []).length, 'award'), 5],
  ['courses', 'Teaching, courses', (c) => plural((c.teaching?.courses || []).length, 'class', 'classes'), 15],
  ['papersPerPage', 'DiMoLab, papers per page', (c) => plural((c.publications || []).length, 'paper'), 10],
];
const ORDERS = [['pinned-newest', 'Pinned, then newest'], ['newest', 'Newest first'], ['oldest', 'Oldest first'], ['manual', 'As I arrange them']];

export default {
  async render(view) {
    let pick = null; // 'listPath|index'
    const draw = (focusSel) => {
      const ctls = () => [...view.querySelectorAll('button, select, input')];
      const activeIdx = focusSel ? -1 : ctls().indexOf(document.activeElement);
      const c = app.draft;
      const lists = (c.settings ??= {}).lists ??= {};
      const order = c.settings.listOrder || {};

      const table = h('section', { class: 'a-card', 'aria-labelledby': 'lp-h' },
        h('h2', { id: 'lp-h', class: 'sr-only' }, 'How many items each section shows'),
        h('div', { class: 'lp-row lp-head', 'aria-hidden': 'true' }, h('span', null, 'Section'), h('span', null, 'Shows'), h('span', null, 'Order')));
      for (const [key, name, total, dflt] of ROWS) {
        const n = lists[key] ?? dflt;
        const outId = nextId('o');
        const selId = nextId('s');
        const setN = (v) => { edit((d) => { d.settings.lists[key] = v; }, 'Lists and pins: ' + name); draw('[data-k="' + key + '"][data-d="' + (v < n ? '-' : '+') + '"]'); };
        const sel = h('select', { id: selId, class: 'select', 'aria-label': 'Order for ' + name, style: { minHeight: '44px' } },
          ORDERS.map(([v, l]) => h('option', { value: v, selected: (order[key] || 'pinned-newest') === v }, l)));
        sel.addEventListener('change', () => edit((d) => { (d.settings.listOrder ??= {})[key] = sel.value; }, 'Lists and pins: order of ' + name));
        table.append(h('div', { class: 'lp-row' },
          h('span', null, h('span', { style: { display: 'block', fontSize: '17px', fontWeight: 600 } }, name), h('span', { class: 'a-small a-muted', style: { display: 'block' } }, 'You have ' + total(c))),
          h('span', { class: 'stepper', role: 'group', 'aria-label': name + ', how many show' },
            h('button', { type: 'button', 'aria-label': 'Show fewer in ' + name, dataset: { k: key, d: '-' }, disabled: n <= 1, onclick: () => setN(Math.max(1, n - 1)) }, '−'),
            h('output', { id: outId, 'aria-live': 'polite' }, String(n)),
            h('button', { type: 'button', 'aria-label': 'Show more in ' + name, dataset: { k: key, d: '+' }, disabled: n >= 48, onclick: () => setN(Math.min(48, n + 1)) }, '+')),
          sel));
      }
      const pressN = (c.news?.press || []).length;
      const pressShow = lists.press ?? 8;
      table.append(h('p', { class: 'a-small a-muted', style: { margin: 0, padding: '16px 24px 20px', borderTop: '1px solid var(--a-rule)' } },
        pressN > pressShow
          ? 'With ' + pressN + ' press stories and ' + pressShow + ' showing, visitors see ' + pressShow + ' cards and a See all press page with filters by year and outlet.'
          : 'With ' + pressN + ' press stories and ' + pressShow + ' showing, visitors see all ' + pressN + '. A See all link appears once you have more.'));

      // pin panel
      const items = allPinnable(c);
      const current = items.find((x) => x.listPath + '|' + x.index === pick) || items.find((x) => pinActive(x.item, x.listPath)) || items[0];
      if (current) pick = current.listPath + '|' + current.index;
      const selId = nextId('pick');
      const picker = h('select', { id: selId, class: 'select' });
      const groups = {};
      for (const x of items) (groups[x.list] ??= []).push(x);
      for (const [g, xs] of Object.entries(groups)) {
        picker.append(h('optgroup', { label: g }, xs.map((x) => h('option', { value: x.listPath + '|' + x.index, selected: x === current }, (pinActive(x.item, x.listPath) ? 'Pinned: ' : '') + itemTitle(x.item).slice(0, 70)))));
      }
      picker.addEventListener('change', () => { pick = picker.value; draw('#' + selId); });

      const pinned = items.filter((x) => pinActive(x.item, x.listPath));
      const pinSec = h('section', { class: 'a-card a-pad', 'aria-labelledby': 'pin-h' },
        h('h2', { id: 'pin-h', class: 'a-h2-serif', style: { fontSize: '30px' } }, 'Pins'),
        h('p', { class: 'a-help', style: { marginBottom: '16px' } }, 'Pin any item to Home, the top of your honors, News highlights or the lead story. Home and the lead story hold one pin, highlights and honors three.'),
        h('div', { class: 'places', style: { marginBottom: '20px' } }, PIN_TARGETS.map((t) => {
          const on = pinned.filter((x) => getPin(x.item, x.listPath).places.includes(t.id));
          return h('div', { class: 'a-small', style: { display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '8px 0', borderTop: '1px solid var(--a-rule)' } },
            h('span', null, h('strong', null, t.label), h('span', { class: 'a-muted', style: { display: 'block' } }, on.length ? on.map((x) => itemTitle(x.item)).join('; ') : 'Nothing pinned')),
            h('span', { class: 'a-muted', style: { whiteSpace: 'nowrap' } }, on.length + ' of ' + t.limit));
        })),
        h('label', { class: 'f', for: selId }, h('span', { class: 'f-label' }, 'Item'), picker));
      if (current) {
        const p = current.listPath + '.' + current.index;
        pinSec.append(
          h('div', { class: 'a-eyebrow', style: { marginTop: '20px' } }, current.list),
          h('h3', { style: { margin: '4px 0 10px', fontFamily: 'var(--a-serif)', fontWeight: 400, fontSize: '26px', lineHeight: 1.2 } }, itemTitle(current.item)),
          pinPanel({ item: getPath(app.draft, p), listPath: current.listPath, getContent: () => app.draft, onchange: () => { edit(() => {}, 'Lists and pins: pin for “' + itemTitle(current.item).slice(0, 40) + '”'); setTimeout(() => draw()); } }));
      } else pinSec.append(h('p', { class: 'a-muted' }, 'No items to pin yet.'));

      view.replaceChildren(
        h('div', { class: 'a-eyebrow' }, 'Look and feel'),
        h('h1', { class: 'a-h1' }, 'Lists and pins'),
        h('p', { class: 'a-lede', style: { maxWidth: '760px', marginBottom: '28px' } }, 'Decide how many items each section shows. Everything else stays one click away under See all.'),
        h('div', { class: 'lp' }, table, pinSec));
      if (focusSel) view.querySelector(focusSel)?.focus();
      else if (activeIdx >= 0) ctls()[activeIdx]?.focus();
    };
    draw();
    view.refresh = () => draw();
  },
};
