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
  { type: 'numbers', name: 'Numbers', about: 'A few big figures with labels', make: () => ({ heading: '', figures: [{ value: '', label: '', count: '' }, { value: '', label: '', count: '' }, { value: '', label: '', count: '' }] }) },
  { type: 'quote', name: 'Quote', about: 'A quote with who said it', make: () => ({ quote: '', who: '', role: '' }) },
  { type: 'gallery', name: 'Photo gallery', about: 'A grid of photos with captions', make: () => ({ heading: '', photos: [{ ...photo(), caption: '' }, { ...photo(), caption: '' }, { ...photo(), caption: '' }] }) },
  { type: 'buttons', name: 'Buttons', about: 'A short line with one or more buttons', make: () => ({ heading: '', text: '', buttons: [link()] }) },
  { type: 'panel', name: 'Highlight panel', about: 'A colored panel that calls people to act', make: () => ({ heading: '', text: '', buttons: [link()] }) },
];

// For the editor only: a few plain steps for each kind, and grey examples inside the empty boxes.
// Examples are hints in the editor. They never show on the website.
// Example keys are field names, with list fields written as list.field (figures.value).
export const BLOCK_GUIDES = {
  text: {
    steps: ['Type a heading, a few words that say what this part is about.', 'Write the text. Press Add paragraph for each new paragraph.'],
    examples: { heading: 'Why disease modeling matters', paragraphs: 'Models help health officials decide where to send vaccines first, and what happens if they wait.' },
  },
  photoText: {
    steps: ['Press Choose photo and pick a picture from your computer.', 'Type a heading and a few lines of text.', 'Choose whether the photo sits on the left or the right.', 'If you want a button, type its words and where it goes. Leave both empty for no button.'],
    examples: { heading: 'Fieldwork in Nepal', text: 'Our team works with hospitals in Kathmandu to collect the data our dengue models need.', alt: 'Students collecting data at a hospital in Kathmandu', 'button.label': 'Read the paper', 'button.href': 'https://doi.org/…' },
  },
  cards: {
    steps: ['Type a heading for the whole group.', 'Open each card and give it a title and a sentence or two.', 'Add a link if the card should lead somewhere. Press Add card for more.'],
    examples: { heading: 'Ways to work with us', lead: 'Pick the one that fits you best.', 'cards.title': 'Visiting scholars', 'cards.text': 'Spend a semester in San Diego working on a shared project.', 'link.label': 'Learn more', 'link.href': 'contact.html' },
  },
  list: {
    steps: ['Type a heading, such as Awards or Projects.', 'Open each row and fill in its title, a short detail and the year.', 'Press Add row for more. Add a link to a row if it has its own page.'],
    examples: { heading: 'Recent awards', lead: '', 'rows.title': 'Outstanding Faculty Award', 'rows.detail': 'San Diego State University', 'rows.year': '2024', 'rows.href': 'https://…' },
  },
  numbers: {
    steps: ['Type a heading, or leave it empty.', 'Open each figure. In Number, type the big number, such as 65+. In Label, type the words under it, such as refereed papers.', 'Or let a figure count by itself: under Count it by itself?, pick what to count, such as refereed papers. It then goes up on its own.', 'Two to four figures look best. Press Add figure for more.'],
    examples: { heading: 'Our work in numbers', 'figures.value': '65+', 'figures.label': 'refereed papers' },
  },
  quote: {
    steps: ['Type or paste the quote, without quotation marks. They are added for you.', 'Type who said it, and their role.'],
    examples: { quote: 'Working in this lab taught me to ask questions that matter to people.', who: 'Audrey Oliver', role: 'PhD student' },
  },
  gallery: {
    steps: ['Open each photo and press Choose photo.', 'Write a short caption under each one, and a description for people who cannot see it.', 'Press Add photo for more. Three or six photos fill the rows neatly.'],
    examples: { heading: 'Lab life', 'photos.caption': 'Our team at SIAM Life Sciences, 2024', alt: 'Six lab members standing in front of a conference poster' },
  },
  buttons: {
    steps: ['Type a short line, or leave it empty.', 'For each button, type its words and where it goes: a page such as contact.html, or a full web address.'],
    examples: { heading: 'Want to know more?', text: 'Read the papers or send me a message.', 'buttons.label': 'Send a message', 'buttons.href': 'contact.html' },
  },
  panel: {
    steps: ['Type a short heading that asks people to do something.', 'Add a sentence of text.', 'Add one or two buttons with their words and where they go.'],
    examples: { heading: 'Join the lab', text: 'We welcome students at every level who are curious about disease.', 'buttons.label': 'See how to join', 'buttons.href': 'dimolab/join.html' },
  },
};

/** The grey example for a field inside a block, or ''. path is the field's place in the block, such as figures.0.value. */
export function blockExample(type, path) {
  const ex = BLOCK_GUIDES[type]?.examples || {};
  const parts = String(path).split('.').filter((x) => !/^\d+$/.test(x));
  for (let i = 0; i < parts.length; i++) {
    const k = parts.slice(i).join('.');
    if (k in ex) return ex[k];
  }
  return '';
}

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
