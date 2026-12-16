// The kinds of block the professor can add to any page, and to his own new pages.
// Shared by the editor (names, descriptions, empty block) and the public site (which kinds exist).
// To add a kind: add it here, draw it in src/site/blocks.js, style it in src/styles/blocks.css,
// and add it to tests/blocks.spec.js. Never rename a field of an existing kind without a migration
// in src/lib/content.js, because saved pages already use it.

const photo = () => ({ src: '', alt: '', focus: '50% 50%' });
const link = () => ({ label: '', href: '' });

export const BLOCK_KINDS = [
  { type: 'text', name: 'Text', about: 'A heading and paragraphs', make: () => ({ heading: '', paragraphs: [''] }) },
  { type: 'photoText', name: 'Photo and text', about: 'A photo beside a heading, text and a button', make: () => ({ heading: '', text: '', photo: photo(), side: 'left', button: link() }) },
  { type: 'cards', name: 'Cards', about: 'Two or more cards, each with a title, text and link', make: () => ({ heading: '', lead: '', cards: [{ title: '', text: '', link: link() }, { title: '', text: '', link: link() }] }) },
  { type: 'list', name: 'List', about: 'Rows with a title, detail and year, like awards or projects', make: () => ({ heading: '', lead: '', rows: [{ title: '', detail: '', year: '', href: '' }] }) },
  { type: 'numbers', name: 'Numbers', about: 'A few big figures with labels', make: () => ({ heading: '', figures: [{ value: '', label: '' }, { value: '', label: '' }, { value: '', label: '' }] }) },
  { type: 'quote', name: 'Quote', about: 'A quote with who said it', make: () => ({ quote: '', who: '', role: '' }) },
  { type: 'gallery', name: 'Photo gallery', about: 'A grid of photos with captions', make: () => ({ heading: '', photos: [{ ...photo(), caption: '' }, { ...photo(), caption: '' }, { ...photo(), caption: '' }] }) },
  { type: 'buttons', name: 'Buttons', about: 'A short line with one or more buttons', make: () => ({ heading: '', text: '', buttons: [link()] }) },
  { type: 'panel', name: 'Highlight panel', about: 'A colored panel that calls people to act', make: () => ({ heading: '', text: '', buttons: [link()] }) },
];

export const BLOCK_TYPES = new Set(BLOCK_KINDS.map((k) => k.type));

/** A new, empty block of a kind, with an id that is unique on the page. */
export function newBlock(type, taken = []) {
  const kind = BLOCK_KINDS.find((k) => k.type === type);
  if (!kind) throw new Error('Unknown block kind: ' + type);
  let id;
  do id = 'blk-' + Math.random().toString(36).slice(2, 8);
  while (taken.includes(id));
  return { id, type, ...kind.make() };
}

/** True when a section id belongs to a block. */
export const isBlockId = (id) => /^blk-[a-z0-9]+$/.test(String(id || ''));
