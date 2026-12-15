// Which content paths make up each section of each page.
// Any key of a page's own objects that no section lists is shown under "More on this page", so nothing is missed.
import { getPath } from './ui.js';

export const PAGES = {
  home: {
    name: 'Home', file: 'index.html', orderPath: 'home.sectionOrder', hiddenPath: 'home.hidden', roots: ['home'],
    sections: [
      { id: 'photo', name: 'Portrait', sub: 'Photo and description', paths: ['person.portrait'], help: 'Your main portrait on Home.' },
      { id: 'name', name: 'Name and title', sub: 'Name, title, tagline', paths: ['person.name', 'person.nameLines', 'person.titleLine1', 'person.titleLine2', 'person.tagline'] },
      { id: 'dimo', name: 'DiMoLab line', sub: 'Director of the lab', paths: ['home.dimoLine', 'home.dimoLinkText', 'home.dimoHref', 'home.dimoSub'] },
      { id: 'buttons', name: 'Buttons', sub: 'About my work, Join DiMoLab', paths: ['home.buttons'] },
      { id: 'research', name: 'Research', sub: 'One line about your research', paths: ['home.researchLabel', 'home.research', 'home.researchLinks'] },
      { id: 'work', name: 'Selected work', sub: 'One featured paper', paths: ['home.workLabel', 'home.selectedWork', 'home.allPapersLabel'] },
      { id: 'latest', name: 'Latest', sub: 'Newest news item, picked for you', paths: ['home.latestLabel', 'home.latest'], help: 'This fills itself from your News page. Pin an item here to keep it on Home.' },
      { id: 'numbers', name: 'Numbers', sub: 'Five figures', paths: ['home.stats'], help: 'Each figure can count by itself or show a number you type.' },
    ],
  },
  about: {
    name: 'About', file: 'about.html', orderPath: 'about.sectionOrder', hiddenPath: 'about.hidden', roots: ['about'],
    sections: [
      { id: 'intro', name: 'Introduction', sub: 'Heading, opening and paragraphs', paths: ['about.heading', 'about.lead', 'about.paragraphs', 'about.button'] },
      { id: 'photo', name: 'Photo', sub: 'Photo beside the introduction', paths: ['about.photo'] },
      { id: 'expertise', name: 'Areas of expertise', sub: 'Diseases, fields and methods', paths: ['about.expertiseHeading', 'about.expertise'] },
      { id: 'career', name: 'Positions and education', sub: 'Jobs and degrees', paths: ['about.careerHeading', 'about.positions', 'about.education'] },
      { id: 'recognition', name: 'Recognition', sub: 'Honors and awards', paths: ['about.recognitionHeading', 'about.honors'] },
      { id: 'mentoring', name: 'Mentoring', sub: 'Students you advised', paths: ['about.mentoring', 'about.mentoringLink'] },
      { id: 'service', name: 'Service', sub: 'Editorial and other roles', paths: ['about.service'] },
      { id: 'outside', name: 'Outside work', sub: 'Singing and the music video', paths: ['about.outsideHeading', 'about.outside'] },
      { id: 'community', name: 'Community', sub: 'Giving back', paths: ['about.communityHeading', 'about.community'] },
      { id: 'rail', name: 'Side menu', sub: 'Links down the side of the page', paths: ['about.rail'] },
    ],
  },
  teaching: {
    name: 'Teaching', file: 'teaching.html', orderPath: 'teaching.sectionOrder', hiddenPath: 'teaching.hidden', roots: ['teaching'],
    sections: [
      { id: 'intro', name: 'Introduction', sub: 'Title and opening', paths: ['teaching.title', 'teaching.intro'] },
      { id: 'numbers', name: 'Teaching in numbers', sub: 'Six figures', paths: ['teaching.numbersLabel', 'teaching.defaultNumber', 'teaching.numbers', 'teaching.notes'] },
      { id: 'students', name: 'Students', sub: 'PhD, master’s, undergraduate and awards', paths: ['teaching.panels'] },
      { id: 'courses', name: 'Courses', sub: 'Classes you taught', paths: ['teaching.courses', 'teaching.coursesNote'] },
      { id: 'how', name: 'How I teach', sub: 'Three cards', paths: ['teaching.howITeach'] },
      { id: 'funding', name: 'Research funding', sub: 'Grants, shared with DiMoLab', paths: ['teaching.funding', 'grants', 'grantsNote'] },
    ],
  },
  news: {
    name: 'News', file: 'news.html', orderPath: 'news.sectionOrder', hiddenPath: 'news.hidden', roots: ['news'],
    sections: [
      { id: 'intro', name: 'Introduction', sub: 'Title and opening', paths: ['news.title', 'news.intro'] },
      { id: 'lead', name: 'Lead story', sub: 'The big story at the top', paths: ['news.lead'] },
      { id: 'highlights', name: 'Highlights', sub: 'Talks, visits and honors with photos', paths: ['news.highlightsHeading', 'news.highlights'] },
      { id: 'press', name: 'In the press', sub: 'Press stories', paths: ['news.pressHeading', 'news.press', 'news.pressLinkLabel'] },
      { id: 'talks', name: 'Talks', sub: 'Recent talks and the total', paths: ['news.talksHeading', 'news.talksTotal', 'news.talksNote', 'news.talks', 'news.talksFoot', 'news.inviteLabel', 'news.inviteHref'] },
    ],
  },
  contact: {
    name: 'Contact page', file: 'contact.html', orderPath: 'contact.page.sectionOrder', hiddenPath: 'contact.page.hidden', roots: ['contact', 'contact.page', 'links'],
    sections: [
      { id: 'intro', name: 'Introduction', sub: 'Title and opening', paths: ['contact.page.title', 'contact.page.intro'] },
      { id: 'topics', name: 'Message form', sub: 'Topics people can pick', paths: ['contact.page.topics'] },
      { id: 'details', name: 'Email and phone', sub: 'Shown here and in the footer', paths: ['contact.emails', 'contact.phone', 'contact.phoneHref'] },
      { id: 'online', name: 'Find me online', sub: 'Scholar, LinkedIn and more', paths: ['contact.page.onlineHeading', 'contact.page.tiles', 'links'] },
      { id: 'visiting', name: 'Visiting campus', sub: 'Office, address and map', paths: ['contact.page.visitingHeading', 'contact.page.visiting', 'contact.page.directionsLabel', 'contact.office', 'contact.address', 'contact.mapUrl', 'contact.officeHours'] },
      { id: 'university', name: 'University and logo', sub: 'Used on every page', paths: ['person.university', 'person.department', 'person.college', 'person.footerTitle', 'person.fullTitle', 'person.logo', 'person.logoReversed'] },
    ],
  },
  'lab-research': {
    name: 'Lab research', file: 'dimolab/research.html', orderPath: 'lab.sectionOrder', hiddenPath: 'lab.hidden', roots: ['lab'],
    sections: [
      { id: 'header', name: 'Lab header', sub: 'Lab name and menu', paths: ['lab.header'] },
      { id: 'hero', name: 'Top of the page', sub: 'Headline and numbers', paths: ['lab.hero'] },
      { id: 'scale', name: 'From one cell to a whole country', sub: 'Four cards', paths: ['lab.scaleHeading', 'lab.scale'] },
      { id: 'themes', name: 'Research themes', sub: 'Themes and key papers', paths: ['lab.themesHeading', 'lab.keyPapersLabel', 'lab.themes'] },
      { id: 'funding', name: 'Funding', sub: 'Grants table', paths: ['lab.fundingHeading', 'lab.fundingText', 'grants', 'grantsNote'] },
      { id: 'publications', name: 'Publications', sub: 'Headings for the paper list', paths: ['lab.publicationsHeading', 'lab.publicationsIntro', 'lab.searchPlaceholder', 'lab.bibtexLabel'], help: 'The papers themselves are under Library, Publications.' },
      { id: 'rail', name: 'Side menu', sub: 'Links down the side of the page', paths: ['lab.rail'] },
    ],
  },
};

const SKIP_LEFTOVER = new Set(['sectionOrder', 'hidden', 'page']);

/** Sections for a page, including a catch-all for keys no section lists. */
export function sectionsFor(pageId, content) {
  const def = PAGES[pageId];
  if (!def) return [];
  const listed = new Set(def.sections.flatMap((s) => s.paths));
  const extra = [];
  for (const root of def.roots) {
    const obj = getPath(content, root);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) continue;
    for (const k of Object.keys(obj)) {
      const p = root + '.' + k;
      if (SKIP_LEFTOVER.has(k) && root !== 'links') continue;
      if (listed.has(p) || [...listed].some((l) => p.startsWith(l + '.') || l === root)) continue;
      extra.push(p);
    }
  }
  const secs = def.sections
    .map((s) => ({ ...s, paths: s.paths.filter((p) => getPath(content, p) !== undefined) }))
    .filter((s) => s.paths.length);
  if (extra.length) secs.push({ id: 'more', name: 'More on this page', sub: 'Everything else', paths: extra });
  return secs;
}

/** Sections in the order the professor chose. */
export function orderedSections(pageId, content) {
  const def = PAGES[pageId];
  const secs = sectionsFor(pageId, content);
  const order = getPath(content, def.orderPath);
  if (!Array.isArray(order)) return secs;
  const pos = (id) => { const i = order.indexOf(id); return i < 0 ? 999 + secs.findIndex((s) => s.id === id) : i; };
  return [...secs].sort((a, b) => pos(a.id) - pos(b.id));
}
