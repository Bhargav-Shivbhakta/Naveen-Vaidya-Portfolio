// Which content paths make up each section of each page.
// Any key of a page's own objects that no section lists is shown under "More on this page", so nothing is missed.
import { getPath } from './ui.js';
import { BLOCK_KINDS } from '../lib/blocks-def.js';

export const PAGES = {
  home: {
    name: 'Home', file: 'index.html', blocksPath: 'home.blocks', orderPath: 'home.sectionOrder', hiddenPath: 'home.hidden', roots: ['home'],
    sections: [
      { id: 'photo', noRoom: true, name: 'Portrait', sub: 'Photo and description', paths: ['person.portrait'], help: 'Your main portrait on Home.' },
      { id: 'name', noRoom: true, name: 'Name and title', sub: 'Name, title, tagline', paths: ['person.name', 'person.nameLines', 'person.titleLine1', 'person.titleLine2', 'person.tagline'] },
      { id: 'dimo', noRoom: true, name: 'DiMoLab line', sub: 'Director of the lab', paths: ['home.dimoLine', 'home.dimoLinkText', 'home.dimoHref', 'home.dimoSub'] },
      { id: 'buttons', noRoom: true, name: 'Buttons', sub: 'About my work, Join DiMoLab', paths: ['home.buttons'] },
      { id: 'research', noRoom: true, name: 'Research', sub: 'One line about your research', paths: ['home.researchLabel', 'home.research', 'home.researchLinks'] },
      { id: 'work', noRoom: true, name: 'Selected work', sub: 'One featured paper', paths: ['home.workLabel', 'home.selectedWork', 'home.allPapersLabel'] },
      { id: 'latest', noRoom: true, name: 'Latest', sub: 'Newest news item, picked for you', paths: ['home.latestLabel', 'home.latest'], help: 'This fills itself from your News page. Pin an item here to keep it on Home.' },
      { id: 'numbers', noRoom: true, name: 'Numbers', sub: 'Five figures', paths: ['home.stats'], help: 'Each figure can count by itself or show a number you type.' },
    ],
  },
  about: {
    name: 'About', file: 'about.html', blocksPath: 'about.blocks', orderPath: 'about.sectionOrder', hiddenPath: 'about.hidden', roots: ['about'],
    sections: [
      { id: 'intro', name: 'Introduction', sub: 'Heading, opening and paragraphs', paths: ['about.heading', 'about.lead', 'about.paragraphs', 'about.button'], fixed: true },
      { id: 'photo', noRoom: true, name: 'Photo', sub: 'Photo beside the introduction', paths: ['about.photo'], hideOnly: true },
      { id: 'expertise', name: 'Areas of expertise', sub: 'Diseases, fields and methods', paths: ['about.expertiseHeading', 'about.expertise'] },
      { id: 'career', name: 'Positions and education', sub: 'Jobs and degrees', paths: ['about.careerHeading', 'about.positions', 'about.education'] },
      { id: 'recognition', name: 'Recognition', sub: 'Honors and awards', paths: ['about.recognitionHeading', 'about.recognitionTabs', 'about.honors', 'settings.words.showAllHonors', 'settings.words.majorHonor'] },
      { id: 'mentoring', noRoom: true, name: 'Mentoring', sub: 'Students you advised', paths: ['about.mentoring', 'about.mentoringLink'], hideOnly: true },
      { id: 'service', noRoom: true, name: 'Service', sub: 'Editorial and other roles', paths: ['about.service'], hideOnly: true },
      { id: 'outside', name: 'Outside work', sub: 'Singing and the music video', paths: ['about.outsideHeading', 'about.outside'] },
      { id: 'community', noRoom: true, name: 'Community', sub: 'Giving back', paths: ['about.communityHeading', 'about.community'], hideOnly: true },
      { id: 'rail', name: 'Side menu', sub: 'Links down the side of the page', paths: ['about.rail'], fixed: true },
    ],
  },
  teaching: {
    name: 'Teaching', file: 'teaching.html', blocksPath: 'teaching.blocks', orderPath: 'teaching.sectionOrder', hiddenPath: 'teaching.hidden', roots: ['teaching'],
    sections: [
      { id: 'intro', name: 'Introduction', sub: 'Title and opening', paths: ['teaching.title', 'teaching.intro'], fixed: true },
      { id: 'numbers', name: 'Teaching in numbers', sub: 'Six figures', paths: ['teaching.numbersLabel', 'teaching.defaultNumber', 'teaching.numbers', 'teaching.notes'] },
      { id: 'students', name: 'Students', sub: 'PhD, master’s, undergraduate and awards', paths: ['teaching.panels'], fixed: true },
      { id: 'courses', name: 'Courses', sub: 'Classes you taught', paths: ['teaching.courses', 'teaching.coursesNote', 'settings.words.showAllCourses'], fixed: true },
      { id: 'how', name: 'How I teach', sub: 'Three cards', paths: ['teaching.howITeach'] },
      { id: 'funding', name: 'Research funding', sub: 'Grants, shared with DiMoLab', paths: ['teaching.funding', 'grants', 'grantsNote'] },
    ],
  },
  news: {
    name: 'News', file: 'news.html', blocksPath: 'news.blocks', orderPath: 'news.sectionOrder', hiddenPath: 'news.hidden', roots: ['news'],
    sections: [
      { id: 'intro', name: 'Introduction', sub: 'Title and opening', paths: ['news.title', 'news.intro'], fixed: true },
      { id: 'lead', noRoom: true, name: 'Lead story', sub: 'The big story at the top', paths: ['news.lead'] },
      { id: 'highlights', name: 'Highlights', sub: 'Talks, visits and honors with photos', paths: ['news.highlightsHeading', 'news.highlights', 'settings.words.showAllHighlights'] },
      { id: 'press', name: 'In the press', sub: 'Press stories', paths: ['news.pressHeading', 'news.press', 'news.pressLinkLabel', 'settings.words.showAllStories'] },
      { id: 'talks', name: 'Talks', sub: 'Recent talks and the total', paths: ['news.talksHeading', 'news.talksTotal', 'news.talksNote', 'news.talks', 'news.talksFoot', 'news.inviteLabel', 'news.inviteHref', 'settings.words.showAllTalks'], help: 'This is the one list of your talks. Add one here, or in News with Add a news item. The same list puts talk places on the DiMoLab map and counts talks on your Home page.' },
    ],
  },
  contact: {
    name: 'Contact page', file: 'contact.html', blocksPath: 'contact.page.blocks', orderPath: 'contact.page.sectionOrder', hiddenPath: 'contact.page.hidden', roots: ['contact', 'contact.page', 'links'],
    sections: [
      { id: 'intro', name: 'Introduction', sub: 'Title and opening', paths: ['contact.page.title', 'contact.page.intro'], fixed: true },
      { id: 'topics', name: 'Message form', sub: 'Topics people can pick', paths: ['contact.page.topics', 'contact.page.extras'], fixed: true, help: 'Each topic can ask a few extra questions. They are under Extra questions for each topic, named by the topic id.' },
      { id: 'words', name: 'Form words', sub: 'Labels, errors and the thank-you note', paths: ['contact.page.words'], fixed: true, help: 'In the thank-you note, {first} is the first name, {about} the topic and {email} their email. In the wait note, {time} is how long to wait. In the links note, {n} is how many links are allowed.' },
      { id: 'rules', name: 'Message rules', sub: 'Lengths, links and how often', paths: ['contact.page.form'], fixed: true, help: 'These rules keep out spam. The database also accepts at most 20 messages a minute for the whole site.' },
      { id: 'details', noRoom: true, name: 'Email and phone', sub: 'Shown here and in the footer', paths: ['contact.emails', 'contact.phone', 'contact.phoneHref'] },
      { id: 'online', noRoom: true, name: 'Find me online', sub: 'Scholar, LinkedIn and more', paths: ['contact.page.onlineHeading', 'contact.page.tiles', 'links'] },
      { id: 'visiting', noRoom: true, name: 'Visiting campus', sub: 'Office, address and map', paths: ['contact.page.visitingHeading', 'contact.page.visiting', 'contact.page.directionsLabel', 'contact.office', 'contact.address', 'contact.mapUrl', 'contact.officeHours'] },
      { id: 'university', noRoom: true, name: 'University and logo', sub: 'Used on every page', paths: ['person.university', 'person.department', 'person.college', 'person.footerTitle', 'person.fullTitle', 'person.logo', 'person.logoReversed'] },
    ],
  },
  'site-words': {
    name: 'Words on buttons and labels', file: 'index.html', orderPath: 'settings.wordsOrder', hiddenPath: 'settings.wordsHidden', roots: ['settings.words'], fixedAll: true,
    eyebrow: 'Look and feel', lede: 'The small words on buttons and labels across your website. Change one here and it changes on every page.',
    sections: [
      { id: 'buttons', name: 'Buttons and menus', sub: 'CV button, Menu, Copy and the side menu', paths: ['settings.words.downloadCv', 'settings.words.menu', 'settings.words.copy', 'settings.words.copied', 'settings.words.onThisPage', 'settings.words.skipLink'], help: 'These words show on every page of your website. Leave Copy empty to hide the Copy button next to your email.' },
      { id: 'more-buttons', name: 'Show all buttons', sub: 'Under long lists of courses, honors, news and talks', paths: ['settings.words.showAllCourses', 'settings.words.showAllHonors', 'settings.words.showAllHighlights', 'settings.words.showAllStories', 'settings.words.showAllTalks', 'settings.words.majorHonor'], help: '{n} is replaced by how many there are.' },
      { id: 'missing', name: 'Page not found', sub: 'When someone opens an old or wrong link', paths: ['settings.words.notFoundTitle', 'settings.words.notFoundText', 'settings.words.goHome', 'settings.words.goLab', 'settings.words.goContact', 'settings.words.goLabHome'] },
    ],
  },
  'lab-site': {
    name: 'Lab header and footer', file: 'dimolab/index.html', lede: 'The header, footer and research areas show on every DiMoLab page. Change them here once.', orderPath: 'lab.site.sectionOrder', hiddenPath: 'lab.site.hidden', roots: ['lab.header', 'lab.footer'], fixedAll: true,
    sections: [
      { id: 'header', name: 'Header', sub: 'Logos, menu and Join button', paths: ['lab.header'], help: 'The header at the top of every DiMoLab page.' },
      { id: 'footer', name: 'Footer', sub: 'Links, email, phone and address', paths: ['lab.footer'] },
      { id: 'areas', name: 'Research areas', sub: 'Names and colors used on every lab page', paths: ['lab.areas'], help: 'Papers, people and projects pick one of these areas. Changing a name or color here changes it everywhere.' },
    ],
  },
  'lab-home': {
    name: 'Lab', file: 'dimolab/index.html', blocksPath: 'lab.home.blocks', orderPath: 'lab.home.sectionOrder', hiddenPath: 'lab.home.hidden', roots: ['lab.home'],
    sections: [
      { id: 'hero', name: 'Top of the page', sub: 'Title, mission and group photo', paths: ['lab.home.hero'], fixed: true },
      { id: 'what', name: 'What we study', sub: 'Three cards', paths: ['lab.home.what'] },
      { id: 'guide', name: 'Director’s note', sub: 'Photo and note', paths: ['lab.home.guide'] },
      { id: 'reach', name: 'Our reach', sub: 'Map of countries and partners', paths: ['lab.home.reach'], help: 'The map shows countries and fills itself: every talk, collaborator, student home country and alumni job counts for its country, found by name. Countries with the most come first. Switch any kind off below. To add a place yourself, type its name, such as Pokhara, Nepal. To take a country off, add its name to Places to leave off the map.' },
      { id: 'life', name: 'Lab life', sub: 'Photo tiles and points', paths: ['lab.home.life'], help: 'The smaller tiles fill themselves with the newest News stories that have photos.' },
      { id: 'join', name: 'Join the lab', sub: 'Closing cards', paths: ['lab.home.join'] },
      { id: 'rail', name: 'Side menu', sub: 'Links down the side of the page', paths: ['lab.home.rail'], fixed: true },
    ],
  },
  'lab-research': {
    name: 'Research', file: 'dimolab/research.html', blocksPath: 'lab.research.blocks', orderPath: 'lab.research.sectionOrder', hiddenPath: 'lab.research.hidden', roots: ['lab.research'],
    sections: [
      { id: 'hero', name: 'Top of the page', sub: 'Headline, chart and numbers', paths: ['lab.research.hero'], fixed: true, help: 'The chart and the paper and grant numbers count by themselves from Publications and Grants.' },
      { id: 'areas', name: 'Research areas', sub: 'Every area, grouped, with its papers', paths: ['lab.research.areas'], help: 'Add as many areas as you like. "Words to find its papers" is what the Publications search looks for. The count next to each area updates by itself.' },
      { id: 'projects', name: 'Current projects', sub: 'Shown once you add one', paths: ['lab.research.projects'], help: 'This section stays hidden on the website until it has at least one project.' },
      { id: 'funding', name: 'Funding', sub: 'Grants, shared with Teaching', paths: ['lab.research.funding', 'grants', 'grantsNote'] },
      { id: 'terms', name: 'Terms you introduced', sub: 'For search engines and AI tools', paths: ['terms'], fixed: true, help: 'Methods and terms you introduced, such as MINN. They are not shown on the page. They go into llms.txt, llms-full.txt and the search engine data, so search engines and AI tools can find and explain them. Use plain sentences, and give the DOI of the paper that introduced each one.' },
      { id: 'work', name: 'Work with us', sub: 'Closing panel', paths: ['lab.research.work'] },
      { id: 'rail', name: 'Side menu', sub: 'Links down the side of the page', paths: ['lab.research.rail'], fixed: true },
    ],
  },
  'lab-publications': {
    name: 'Publications page', file: 'dimolab/publications.html', blocksPath: 'lab.publications.blocks', orderPath: 'lab.publications.sectionOrder', hiddenPath: 'lab.publications.hidden', roots: ['lab.publications'],
    sections: [
      { id: 'top', fixed: true, noRoom: true, name: 'Title and buttons', sub: 'Title, search, labels', paths: ['lab.publications.title', 'lab.publications.lead', 'lab.publications.searchLabel', 'lab.publications.searchPlaceholder', 'lab.publications.searchPlaceholderShort', 'lab.publications.bibtexLabel', 'lab.publications.bibtexFile', 'lab.publications.allLabel', 'lab.publications.sortLabels', 'lab.publications.jumpLabel'], help: 'The papers themselves are under Library, Publications.' },
      { id: 'paper', fixed: true, noRoom: true, name: 'Each paper', sub: 'Link and button words', paths: ['lab.publications.readLabel', 'lab.publications.scholarLabel', 'lab.publications.pdfLabel', 'lab.publications.copyLabel', 'lab.publications.copiedLabel', 'lab.publications.boldNote', 'lab.publications.studentWord', 'lab.publications.studentNote', 'lab.publications.researchLinkLabel', 'lab.publications.researchLinkHref'] },
      { id: 'search', fixed: true, noRoom: true, name: 'Smart search', sub: 'Words that find each other', paths: ['lab.publications.synonyms', 'lab.publications.noneText', 'lab.publications.showAllLabel'], help: 'Each word lists other words to search too. For example covid also finds SARS-CoV-2.' },
      { id: 'submitted', noRoom: true, name: 'Submitted papers', sub: 'Shown first, before the newest year', paths: ['submitted', 'lab.publications.submittedHeading', 'lab.publications.submittedNote', 'lab.publications.submittedJump', 'lab.publications.submittedCount'], help: 'Add a paper here when you submit it. Once it is published, delete it here and add it under Library, Publications. The Research page counts these by itself.' },
    ],
  },
  'lab-people': {
    name: 'People', file: 'dimolab/people.html', blocksPath: 'lab.people.blocks', orderPath: 'lab.people.sectionOrder', hiddenPath: 'lab.people.hidden', roots: ['lab.people'],
    sections: [
      { id: 'hero', name: 'Top of the page', sub: 'Title, count and face wall', paths: ['lab.people.hero'], fixed: true, help: 'The count and faces update by themselves from the people list.' },
      { id: 'list', name: 'Everyone', sub: 'Members and alumni, with dates', paths: ['lab.people.list'], fixed: true, help: 'Add each person once. Give an end date and they move from Current members to All alumni on that day. Switch on Show in Where our alumni went and fill Where they are now to feature them.' },
      { id: 'members', name: 'Current members', sub: 'Groups, their order, and the director card', paths: ['lab.people.groups', 'lab.people.members', 'lab.people.director'], help: 'Current members show in groups, in the order of the Groups list here. To show Researchers after Master’s students, press Move to next to Researchers and choose After Master’s students. Each person’s group is set on them under Everyone.' },
      { id: 'went', name: 'Where our alumni went', sub: 'Heading and link', paths: ['lab.people.went'] },
      { id: 'alumni', name: 'All alumni', sub: 'Heading', paths: ['lab.people.alumni'] },
      { id: 'collab', name: 'Who we work with', sub: 'Mentors and coauthors', paths: ['lab.people.collab'] },
      { id: 'join', name: 'Join the lab', sub: 'Ways to join', paths: ['lab.people.join'] },
      { id: 'rail', name: 'Side menu', sub: 'Links down the side of the page', paths: ['lab.people.rail'], fixed: true },
    ],
  },
  'lab-news': {
    name: 'Lab news', file: 'dimolab/news.html', blocksPath: 'lab.news.blocks', orderPath: 'lab.news.sectionOrder', hiddenPath: 'lab.news.hidden', roots: ['lab.news'],
    sections: [
      { id: 'top', name: 'Top of the page', sub: 'Title and opening', paths: ['lab.news.title', 'lab.news.lead', 'lab.news.alsoNew', 'lab.news.meet'], fixed: true },
      { id: 'stories', name: 'Stories', sub: 'Add a story with a photo', paths: ['lab.news.stories'], fixed: true, help: 'Pick the kind of story and it goes to the right section. Switch on Feature to put it at the top. New papers and graduates get stories by themselves.' },
      { id: 'auto', name: 'Automatic stories', sub: 'New papers and graduates', paths: ['lab.news.autoPapers', 'lab.news.autoGraduations', 'lab.news.autoYears', 'lab.news.paperTitle', 'lab.news.gradTitle', 'lab.news.seeAllPapers', 'lab.news.seeAllAlumni'], fixed: true },
      { id: 'sections', name: 'Sections and kinds', sub: 'Headings, kinds of story, Show more', paths: ['lab.news.sections', 'lab.news.tags', 'lab.news.perSection', 'lab.news.showMore', 'lab.news.honorRoll'], fixed: true, help: 'The honor roll fills itself from the awards table on Teaching.' },
      { id: 'stay', name: 'Stay in touch', sub: 'Closing panel', paths: ['lab.news.stay', 'lab.news.stayRail'] },
    ],
  },
  'lab-join': {
    name: 'Join the lab', file: 'dimolab/join.html', blocksPath: 'lab.join.blocks', orderPath: 'lab.join.sectionOrder', hiddenPath: 'lab.join.hidden', roots: ['lab.join', 'lab.join.form'],
    sections: [
      { id: 'intro', noRoom: true, name: 'Introduction', sub: 'Title, steps and email', help: 'Hide it to show only the form.', paths: ['lab.join.title', 'lab.join.text', 'lab.join.nextHeading', 'lab.join.steps', 'lab.join.emailNote', 'lab.join.email', 'lab.join.peopleLink'] },
      { id: 'paths', fixed: true, noRoom: true, name: 'Who can join', sub: 'Undergraduate, master’s, PhD', paths: ['lab.join.form.pathLabel', 'lab.join.form.paths'] },
      { id: 'questions', fixed: true, noRoom: true, name: 'Questions', sub: 'Every label, hint and choice', paths: ['lab.join.form.aboutHeading', 'lab.join.form.nameLabel', 'lab.join.form.emailLabel', 'lab.join.form.emailHint', 'lab.join.form.emailHintUg', 'lab.join.form.majorLabel', 'lab.join.form.majorHint', 'lab.join.form.msProgramLabel', 'lab.join.form.msPrograms', 'lab.join.form.interestsHeading', 'lab.join.form.hoursLabel', 'lab.join.form.hours', 'lab.join.form.startLabel', 'lab.join.form.starts', 'lab.join.form.areasLabel', 'lab.join.form.areasHint', 'lab.join.form.areas', 'lab.join.form.skillsLabel', 'lab.join.form.skillsHint', 'lab.join.form.skills', 'lab.join.form.yourselfHeading', 'lab.join.form.whyLabel', 'lab.join.form.whyHint', 'lab.join.form.linkLabel', 'lab.join.form.linkHint', 'lab.join.form.consent', 'lab.join.form.requiredNote', 'lab.join.form.submitLabel', 'lab.join.form.sendingLabel', 'lab.join.form.errorsOne', 'lab.join.form.errorsMany'] },
      { id: 'rules', fixed: true, noRoom: true, name: 'Rules', sub: 'Lengths, links, email and repeat requests', paths: ['lab.join.form.minChars', 'lab.join.form.maxChars', 'lab.join.form.maxLinks', 'lab.join.form.undergradEmailDomain', 'lab.join.form.daysBetween'], help: 'A browser can send one request within the days you choose, and the database also blocks a second request from the same email in that time.' },
      { id: 'thanks', fixed: true, noRoom: true, name: 'Thank you screen', sub: 'After someone sends the form', paths: ['lab.join.form.thanksTitle', 'lab.join.form.thanksText', 'lab.join.form.thanksPhd', 'lab.join.form.thanksButtons', 'lab.join.form.againLabel'] },
    ],
  },
};

const SKIP_LEFTOVER = new Set(['sectionOrder', 'hidden', 'page', 'blocks']);

/* ------------------------------------------------ pages the professor makes
 * They live in content.pages. Their editor id is "my-<id>", for example #/page/my-outreach.
 */
export const MY = 'my-';

/** The definition for any page id: a built-in page, or one of his own pages. */
export function pageDef(pageId, content) {
  if (PAGES[pageId]) return PAGES[pageId];
  if (!String(pageId).startsWith(MY)) return null;
  const id = String(pageId).slice(MY.length);
  const i = (content?.pages || []).findIndex((p) => p.id === id);
  if (i < 0) return null;
  const pg = content.pages[i];
  const base = 'pages.' + i;
  return {
    name: pg.title || 'Untitled page', own: true, site: pg.site, pageIndex: i,
    file: (pg.site === 'lab' ? 'dimolab/' : '') + 'page.html?p=' + encodeURIComponent(pg.id),
    blocksPath: base + '.blocks', orderPath: base + '.sectionOrder', hiddenPath: base + '.hidden', roots: [],
    sections: [
      { id: 'settings', name: 'Page settings', sub: 'Title, opening and menu', fixed: true, paths: [base + '.title', base + '.intro', base + '.menuLabel', base + '.inMenu', base + '.description'], help: 'The title shows at the top of the page and in the menu. Turn off "Show in the menu" to keep the page out of the menu and share its link yourself.' },
    ],
  };
}

/** Name shown in the editor for a block: its kind, and its heading once it has one. */
function blockName(b) {
  const kind = BLOCK_KINDS.find((k) => k.type === b.type);
  const title = String(b.heading || b.quote || '').trim();
  return { name: title ? title.slice(0, 60) : kind?.name || 'Block', sub: (kind?.name || 'Block') + (title ? '' : ', not filled in yet') };
}

/** Sections for a page, including a catch-all for keys no section lists. */
export function sectionsFor(pageId, content) {
  const def = pageDef(pageId, content);
  if (!def) return [];
  const listed = new Set(def.sections.flatMap((s) => s.paths));
  const extra = [];
  for (const root of def.roots) {
    const obj = getPath(content, root);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) continue;
    for (const k of Object.keys(obj)) {
      const p = root + '.' + k;
      if (SKIP_LEFTOVER.has(k) && root !== 'links') continue;
      if (def.roots.includes(p)) continue;
      if (listed.has(p) || [...listed].some((l) => p.startsWith(l + '.') || l === root)) continue;
      extra.push(p);
    }
  }
  const secs = def.sections
    .map((s) => ({ ...s, paths: s.paths.filter((p) => getPath(content, p) !== undefined) }))
    .filter((s) => s.paths.length);
  if (extra.length) secs.push({ id: 'more', name: 'More on this page', sub: 'Everything else', paths: extra });
  // Blocks the professor added, each one a section of its own.
  const blocks = def.blocksPath ? getPath(content, def.blocksPath) : null;
  if (Array.isArray(blocks)) {
    blocks.forEach((b, i) => {
      if (b && b.id) secs.push({ id: b.id, ...blockName(b), block: true, blockIndex: i, paths: [def.blocksPath + '.' + i] });
    });
  }
  return secs;
}

/** Sections in the order the professor chose. */
/** Sections the professor cannot move or hide (the top of a page, lists, side menu). */
export function isFixed(pageId, s, content) {
  if (s.block) return false;
  const def = pageDef(pageId, content);
  return !!(def?.fixedAll || s.fixed || s.id === 'more');
}

export function orderedSections(pageId, content) {
  const def = pageDef(pageId, content);
  const secs = sectionsFor(pageId, content);
  const order = getPath(content, def.orderPath);
  if (!Array.isArray(order)) return secs;
  if (def.fixedAll) return secs;
  const pos = (id) => { const i = order.indexOf(id); return i < 0 ? 999 + secs.findIndex((s) => s.id === id) : i; };
  const fixed = (s) => def.fixedAll || s.fixed || s.id === 'more';
  return [...secs.filter((s) => fixed(s) && s.id !== 'more' && s.id !== 'rail'), ...secs.filter((s) => !fixed(s)).sort((a, b) => pos(a.id) - pos(b.id)), ...secs.filter((s) => fixed(s) && (s.id === 'more' || s.id === 'rail'))];
}
