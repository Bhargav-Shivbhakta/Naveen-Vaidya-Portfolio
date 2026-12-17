// Pins and major honors (docs/content/long-term-plan.md).
// Data: item.pinned keeps its original type. Array style (honors): pinned = ['home', 'honors'].
// Boolean style (highlights, home latest, any other list): pinned = true, pinnedOn = ['home'].
// item.pinnedUntil = 'YYYY-MM-DD' or '' (always). item.major = true adds a label everywhere.
import { h, switchBtn, nextId, getPath, toast } from './ui.js';

export const PIN_TARGETS = [
  { id: 'home', label: 'Home, Latest', limit: 1 },
  { id: 'honors', label: 'About, top of Honors', limit: 3 },
  { id: 'highlights', label: 'News, Highlights', limit: 3 },
  { id: 'lead', label: 'News, lead story', limit: 1 },
];

/** Lists whose items can be pinned and marked major, with their own place on the site. */
export const PIN_LISTS = {
  'about.honors': { name: 'About, Honors', natural: 'honors' },
  'news.highlights': { name: 'News, Highlights', natural: 'highlights' },
  'home.latest': { name: 'Home, Latest', natural: 'home' },
  'news.press': { name: 'News, In the press', natural: null },
  'news.talks': { name: 'News, Talks', natural: null },
  'about.positions': { name: 'About, Positions', natural: null },
  'teaching.courses': { name: 'Teaching, Courses', natural: null },
  'grants': { name: 'Research grants', natural: null },
};

export const isPinList = (listPath) => Object.prototype.hasOwnProperty.call(PIN_LISTS, listPath);

const today = () => new Date().toISOString().slice(0, 10);

export function getPin(item, listPath) {
  if (!item) return { on: false, places: [], until: '' };
  const natural = PIN_LISTS[listPath]?.natural;
  if (Array.isArray(item.pinned)) return { on: item.pinned.length > 0, places: [...item.pinned], until: item.pinnedUntil || '' };
  const on = !!item.pinned;
  const places = Array.isArray(item.pinnedOn) ? [...item.pinnedOn] : on && natural ? [natural] : [];
  return { on, places, until: item.pinnedUntil || '' };
}

export function setPin(item, listPath, { on, places, until }) {
  const natural = PIN_LISTS[listPath]?.natural;
  if (Array.isArray(item.pinned)) {
    item.pinned = on ? (places.length ? places : natural ? [natural] : []) : [];
  } else {
    item.pinned = !!on;
    if (on && places.length) item.pinnedOn = places;
    else delete item.pinnedOn;
  }
  if (on && until) item.pinnedUntil = until;
  else delete item.pinnedUntil;
}

export function pinActive(item, listPath) {
  const p = getPin(item, listPath);
  return p.on && (!p.until || p.until >= today());
}

export function itemTitle(item) {
  if (!item || typeof item !== 'object') return String(item ?? '');
  const t = item.title || item.name || item.names || item.label || item.text || item.venue || item.outlet || item.degree || item.code || item.shortTitle || item.many || item.one || item.id || 'Item';
  const extra = item.code && item.title ? item.code + ', ' + item.title : null;
  // People, positions, degrees and awards often share a name or title, so add what tells them apart.
  const tells = (item.name || item.names || item.place || item.degree) && !item.code
    ? [item.award || item.program || item.place, item.years || item.year || item.end].filter((x) => x && String(x).trim() && String(x) !== String(t)).slice(0, 2)
    : [];
  return String(extra || [t, ...tells].join(', ')).replace(/\n/g, ' ');
}

/** Every pinnable item: [{ listPath, index, item, list }] */
export function allPinnable(content) {
  const out = [];
  for (const [listPath, meta] of Object.entries(PIN_LISTS)) {
    const arr = getPath(content, listPath);
    if (!Array.isArray(arr)) continue;
    arr.forEach((item, index) => { if (item && typeof item === 'object') out.push({ listPath, index, item, list: meta.name }); });
  }
  return out;
}

/** How many active pins a place has, leaving out one item. */
export function pinCount(content, place, except) {
  return allPinnable(content).filter(({ item, listPath }) => item !== except && pinActive(item, listPath) && getPin(item, listPath).places.includes(place)).length;
}

function untilChoice(until) {
  if (!until) return 'always';
  return 'date';
}
function addMonths(n) {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * Pin panel for one item (AdminDisplay). onchange() is called after the item was changed in place.
 * getContent() returns the draft so limits can be checked.
 */
export function pinPanel({ item, listPath, getContent, onchange, showMajor = true }) {
  const root = h('div', { class: 'pin-panel' });
  const render = () => {
    root.replaceChildren();
    const p = getPin(item, listPath);
    const pinLbl = nextId('pin');
    root.append(h('div', { class: 'switch-line', style: { borderTop: 0 } },
      h('span', { id: pinLbl }, h('strong', null, 'Pin to the top'), h('span', { class: 'sub' }, 'Stays first, however many newer items arrive')),
      switchBtn({ checked: p.on, labelledby: pinLbl, onchange: (on) => {
        let places = p.places;
        if (on && !places.length) {
          const nat = PIN_LISTS[listPath]?.natural;
          if (nat && pinCount(getContent(), nat, item) < PIN_TARGETS.find((t) => t.id === nat).limit) places = [nat];
        }
        setPin(item, listPath, { on, places, until: p.until });
        onchange();
        render();
      } })));
    if (p.on) {
      const placesLbl = nextId('pl');
      const box = h('div', { style: { padding: '4px 0 16px' } },
        h('div', { id: placesLbl, class: 'f-label', style: { marginBottom: '10px' } }, 'Pinned on'));
      const places = h('div', { class: 'places', role: 'group', 'aria-labelledby': placesLbl });
      for (const t of PIN_TARGETS) {
        const on = p.places.includes(t.id);
        const used = pinCount(getContent(), t.id, item);
        const b = h('button', { type: 'button', role: 'checkbox', class: 'place', 'aria-checked': String(on) },
          h('span', { class: 'box', 'aria-hidden': 'true' }, on ? '✓' : ''), t.label,
          h('span', { class: 'a-muted', style: { marginLeft: 'auto', fontSize: '16px' } }, (used + (on ? 1 : 0)) + ' of ' + t.limit));
        b.addEventListener('click', () => {
          if (!on && used >= t.limit) {
            toast(t.label + ' can show ' + t.limit + ' pinned ' + (t.limit === 1 ? 'item' : 'items') + '. Unpin one there first, in Lists and pins.', { kind: 'err' });
            return;
          }
          const next = on ? p.places.filter((x) => x !== t.id) : [...p.places, t.id];
          setPin(item, listPath, { on: true, places: next, until: p.until });
          onchange();
          render();
          root.querySelectorAll('.place')[PIN_TARGETS.indexOf(t)]?.focus();
        });
        places.append(b);
      }
      box.append(places);
      const selId = nextId('until');
      const choice = untilChoice(p.until);
      const sel = h('select', { id: selId, class: 'select' },
        h('option', { value: 'always', selected: choice === 'always' }, 'Always, until I unpin it'),
        h('option', { value: '3m' }, 'For 3 months'),
        h('option', { value: '1y' }, 'For 1 year'),
        h('option', { value: 'date', selected: choice === 'date' }, 'Until a date I choose'));
      const dateId = nextId('d');
      const date = h('input', { type: 'date', id: dateId, class: 'input', value: p.until || '', min: today() });
      const dateWrap = h('label', { class: 'f', for: dateId, style: { marginTop: '10px' }, hidden: choice !== 'date' }, h('span', { class: 'f-label' }, 'Date'), date);
      sel.addEventListener('change', () => {
        let until = '';
        if (sel.value === '3m') until = addMonths(3);
        else if (sel.value === '1y') until = addMonths(12);
        else if (sel.value === 'date') until = p.until || addMonths(1);
        setPin(item, listPath, { on: true, places: getPin(item, listPath).places, until });
        onchange();
        render();
        root.querySelector('select')?.focus();
      });
      date.addEventListener('change', () => {
        setPin(item, listPath, { on: true, places: getPin(item, listPath).places, until: date.value });
        onchange();
      });
      box.append(h('label', { class: 'f', for: selId, style: { marginTop: '16px' } }, h('span', { class: 'f-label' }, 'Keep pinned until'), sel), dateWrap);
      if (p.until) box.append(h('p', { class: 'f-hint' }, p.until < today() ? 'This pin ended on ' + p.until + '. It no longer counts.' : 'Pinned until ' + p.until + '.'));
      root.append(box);
    }
    if (showMajor) {
      const majLbl = nextId('maj');
      root.append(h('div', { class: 'switch-line' },
        h('span', { id: majLbl }, h('strong', null, 'Mark as a major honor'), h('span', { class: 'sub' }, 'Adds a small label wherever it appears')),
        switchBtn({ checked: !!item.major, labelledby: majLbl, onchange: (on) => { item.major = on; onchange(); } })));
    }
  };
  render();
  return root;
}
