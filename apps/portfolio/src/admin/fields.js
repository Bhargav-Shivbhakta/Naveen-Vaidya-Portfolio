// Builds editable fields from the content JSON, so nothing on a page is missed.
import { blockExample } from '../lib/blocks-def.js';
import { CV_SOURCES, newCvSection } from './cv-full.js';
import { findPlace } from '../lib/places.js';
import { h, textField, switchBtn, fileButton, asset, nextId, toast, getPath, humanize, slug } from './ui.js';
import { app, edit } from './app.js';
import { uploadPhotoSet } from '../lib/store.js';
import { isPinList, pinPanel, pinActive, itemTitle } from './pins.js';
import { autoRule, autoValue, countedNote, countFor } from './auto.js';
import { COUNTS, countValue, countWhat } from '../lib/counts.js';

/* ----------------------------------------------------------------- labels */

const LABELS = {
  name: 'Name', title: 'Title', titleLine1: 'Title, first line', titleLine2: 'Title, second line', tagline: 'Tagline',
  nameLines: 'Name as it breaks over two lines', university: 'University', department: 'Department', college: 'College',
  footerTitle: 'Title in the footer', fullTitle: 'Full title', logo: 'Logo', logoReversed: 'Logo on dark backgrounds',
  portrait: 'Portrait', src: 'Photo', img: 'Photo', cover: 'Cover photo', alt: 'Short description, for people who cannot see the photo',
  href: 'Goes to', link: 'Link', label: 'Label', text: 'Text', sub: 'Small line under it', detail: 'Details', year: 'Year', years: 'Years',
  date: 'Date', kind: 'Kind', venue: 'Venue', outlet: 'Outlet', tone: 'Card color', place: 'Place', degree: 'Degree', when: 'When',
  code: 'Course code', where: 'Where', lead: 'Opening paragraph', paragraphs: 'Paragraphs', intro: 'Introduction', heading: 'Heading',
  button: 'Button', photo: 'Photo', expertise: 'Areas of expertise', diseases: 'Diseases', fields: 'Fields', methods: 'Methods',
  positions: 'Positions', education: 'Education', honors: 'Honors', mentoring: 'Mentoring', mentoringLink: 'Link under mentoring',
  service: 'Service', outside: 'Outside work', headline: 'Headline', video: 'Video', credits: 'Credits', cta: 'Button text',
  community: 'Community', emails: 'Email addresses', phone: 'Phone, as shown', phoneHref: 'Phone, for tapping to call (digits with +1)',
  office: 'Office', address: 'Address', mapUrl: 'Map link', officeHours: 'Office hours', scholar: 'Google Scholar',
  linkedin: 'LinkedIn', conversation: 'The Conversation', expertsDirectory: 'SDSU experts directory', cv: 'CV file',
  dept: 'Department website', deptLabel: 'Department link text', dimolab: 'DiMoLab website', dimolabPage: 'DiMoLab page on this site',
  join: 'Join the lab page', people: 'Lab people page', research: 'Text', researchLabel: 'Label', researchLinks: 'Topics shown as links',
  workLabel: 'Label', selectedWork: 'Featured paper', allPapersLabel: 'Link text to all papers', latestLabel: 'Label', latest: 'Items',
  dimoLine: 'Line', dimoLinkText: 'Words in the line that link to the lab', dimoHref: 'Lab link goes to', dimoSub: 'Small line under it',
  buttons: 'Buttons', stats: 'Numbers', numbers: 'Numbers', numbersLabel: 'Label', defaultNumber: 'Number shown first',
  courses: 'Courses', coursesNote: 'Note under the courses', notes: 'Notes', panels: 'Student tables', howITeach: 'How I teach',
  lede: 'Opening line', cards: 'Cards', big: 'Big words', foot: 'Small print', chips: 'Names shown as tags', funding: 'Research funding',
  note: 'Note', linkLabel: 'Link text', shortTitle: 'Short title', funder: 'Funder and grant number', shortFunder: 'Funder, short',
  role: 'Your role', amount: 'Amount in dollars', featured: 'Featured', grantsNote: 'Note under the grants', grants: 'Grants',
  source: 'Source', highlights: 'Highlights', highlightsHeading: 'Heading', press: 'Press stories', pressHeading: 'Heading',
  pressLinkLabel: 'Link text on each story', talks: 'Talks', talksHeading: 'Heading', inviteLabel: 'Invite button',
  inviteHref: 'Invite button goes to', talksTotal: 'Total talks', talksNote: 'Line after the total', talksFoot: 'Small print under the talks',
  tile: 'Words on the tile when there is no photo', current: 'Current position', primary: 'Main button (filled)',
  rail: 'Side menu', id: 'Short id', icon: 'Icon', hint: 'Hint', about: 'Subject line words', topics: 'Message topics',
  tiles: 'Link tiles', onlineHeading: 'Heading', visitingHeading: 'Heading', visiting: 'Text', directionsLabel: 'Directions link text',
  page: 'Page text', header: 'Header', hero: 'Top of the page', eyebrow: 'Small line above', chartLabel: 'Chart description for screen readers',
  scale: 'Cards', scaleHeading: 'Heading', themes: 'Themes', themesHeading: 'Heading', keyPapersLabel: 'Key papers label', keyPapers: 'Key papers',
  chip: 'Tag', seeAll: 'See all link text ({n} becomes the count)', fundingHeading: 'Heading', fundingText: 'Text',
  publicationsHeading: 'Heading', publicationsIntro: 'Introduction', searchPlaceholder: 'Search box hint', searchPlaceholderShort: 'Shorter search box hint, for phones', bibtexLabel: 'BibTeX button',
  nav: 'Menu links', personLabel: 'Name link', expertiseHeading: 'Heading', careerHeading: 'Heading', recognitionHeading: 'Heading',
  outsideHeading: 'Heading', communityHeading: 'Heading', pipeline: 'Students', pipelineTitle: 'Title', pipelineSub: 'Small line',
  went: 'Graduates', wentTitle: 'Title', wentSub: 'Small line', steps: 'Steps', columns: 'Column names', rows: 'Rows', status: 'Status',
  topic: 'Topic', names: 'Names', award: 'Award', value: 'Number', authors: 'Authors', theme: 'Theme', doi: 'DOI',
  // DiMoLab
  group: 'Group', program: 'Program or degree', project: 'Research project', area: 'Research area', start: 'Start date', end: 'End date',
  now: 'Where they are now', members: 'Names in this group', tag: 'Kind of story', pdf: 'PDF file of the paper', wordmark: 'Lab name in the header',
  universityLogo: 'University logo', joinLabel: 'Join button', joinHref: 'Join button goes to', personHref: 'Name link goes to', onThisPage: 'Side menu title',
  copyright: 'Copyright line ({year} becomes this year)', mission: 'Mission line', lineStart: 'Line, first part', lineHighlight: 'Line, underlined part',
  what: 'What we study', guide: 'Director’s note', reach: 'Our reach', life: 'Lab life', places: 'Places', partners: 'Partners',
  bigTile: 'Big photo tile', newsTiles: 'News tiles', moreLabel: 'More link text', moreHref: 'More link goes to', opening: 'Opening line', closing: 'Closing line',
  signature: 'Signature', noteHeading: 'Note heading', mapLabel: 'Map description for screen readers', lat: 'Latitude', lon: 'Longitude',
  areas: 'Research areas', projects: 'Current projects', how: 'How we work', models: 'How we model', work: 'Work with us', example: 'Example',
  exampleLabel: 'Example label', stepLabel: 'Step counter ({n} of {total})', again: 'Small line in the middle of the circle', secondsPerStep: 'Seconds on each step',
  short: 'Short name in the circle', chartTitle: 'Chart title ({years} becomes the span)', chartNote: 'Small note on the chart', totalLabel: 'Line beside the total',
  roles: 'Role names', titles: 'Grant titles shown', sortLabels: 'Sort button words', synonyms: 'Search synonyms', noneText: 'When nothing matches ({q} is the search)',
  groups: 'Group names', director: 'Lab director', collab: 'Who we work with', match: 'Name to count papers by (fills {papers})', paths: 'Ways to join',
  list: 'People', perSection: 'Stories before Show more', showMore: 'Show more button ({n} is the count)', autoPapers: 'Make a story for new papers by itself',
  autoGraduations: 'Make a story for graduates by itself', autoYears: 'Years of automatic stories', paperTitle: 'Title of paper stories', gradTitle: 'Title of graduate stories',
  one: 'For one', many: 'For more than one', honorRoll: 'Honor roll', stay: 'Stay in touch', stayRail: 'Side menu name for Stay in touch', stories: 'Stories',
  tags: 'Kinds of story', section: 'Section on the News page', color: 'Color', tint: 'Light color', alsoNew: 'Also new heading', meet: 'Meet line ({names})',
  form: 'Form', minChars: 'Fewest characters in the answer', maxChars: 'Most characters in the answer', maxLinks: 'Most web links in the answer',
  undergradEmailDomain: 'Email ending required for undergraduates', daysBetween: 'Days before the same email can send again',
  consent: 'Agreement line', levels: 'Choices', levelLabel: 'Question', thanks: 'Words in the thank you line', starts: 'Start choices', hours: 'Hour choices',
  skills: 'Skills', msPrograms: 'Master’s programs', only: 'Picks alone',
};

// Fields that pick from a list. Each returns [[value, label], ...] or null.
const CHOICES = [
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+$/, 'type', () => [['text', 'A line of text'], ['url', 'A web address'], ['date', 'A date'], ['email', 'An email address'], ['number', 'A number'], ['select', 'Pick from a list']]],
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+$/, 'inputmode', () => [['', 'Usual keyboard'], ['numeric', 'Numbers only']]],
  [/\.blocks\.\d+\.figures\.\d+$/, 'count', () => [['', 'No, I type the number'], ...COUNTS.map(([id, what]) => [id, 'Yes: ' + what])]],
  [/^teaching$/, 'defaultNumber', (c) => (c.teaching?.numbers || []).filter((n) => n && n.id).map((n) => [n.id, [n.value, n.label].filter(Boolean).join(' ') || n.id])],
  [/^lab\.people\.list\.\d+$/, 'group', (c) => [...(c.lab?.people?.groups || []).map((g) => [g.id, g.one]), ['alum', 'Alumni (finished with the lab)']]],
  [/^lab\.people\.list\.\d+$/, 'area', (c) => [['', 'None'], ...(c.lab?.areas || []).map((a) => [a.id, a.name])]],
  [/^(publications|submitted|lab\.research\.projects\.items)\.\d+$/, 'theme', (c) => (c.lab?.areas || []).map((a) => [a.id, a.name])],
  [/^lab\.research\.projects\.items\.\d+$/, 'area', (c) => [['', 'None'], ...(c.lab?.areas || []).map((a) => [a.id, a.name])]],
  [/^lab\.news\.stories\.\d+$/, 'tag', (c) => (c.lab?.news?.tags || []).map((t) => [t.name, t.name])],
  [/^lab\.news\.tags\.\d+$/, 'section', (c) => (c.lab?.news?.sections || []).map((t) => [t.id, t.heading])],
  [/\.blocks\.\d+$/, 'side', () => [['left', 'Left'], ['right', 'Right']]],
  [/^cv\.sections\.\d+(\.parts\.\d+)*$/, 'from', () => CV_SOURCES.map(([v, l]) => [v, l])],
];
export function choicesFor(path, key, content) {
  const parent = path.split('.').slice(0, -1).join('.');
  for (const [re, k, fn] of CHOICES) if (k === key && re.test(parent)) return fn(content || {});
  return null;
}

const HINTS = {
  start: 'A year, or year and month, like 2024 or 2024-08.',
  end: 'The day they finish, like 2026-05. Leave it empty while they are in the lab. Once the date passes they move to All alumni by themselves.',
  now: 'For alumni. Their job or school now, like Faculty, Drury University.',
  featured: null,
  members: 'Only for a group record, such as a summer research group. Names separated by commas.',
  date: 'A year, or year and month, like 2026-03. Stories are sorted by this.',
  pdf: 'Optional. Upload or link a PDF, and the paper shows a Download PDF link.',
};
const PATH_LABELS = [
  [/^teaching\.panels$/, 'Student lists, one for each figure above'],
  [/^teaching\.panels\.all$/, 'Students advised, all levels'],
  [/^teaching\.panels\.phd$/, 'PhD students'],
  [/^teaching\.panels\.ms$/, 'Master’s students'],
  [/^teaching\.panels\.ug$/, 'Undergraduate students'],
  [/^teaching\.panels\.aw$/, 'Student awards'],
  [/^teaching\.panels\.co$/, 'Classes taught'],
  [/^lab\.research\.funding\.titles$/, 'Shorter grant titles to show on the page'],
  [/^lab\.research\.funding\.roles$/, 'How each role is written on the page'],
  [/^lab\.publications\.synonyms$/, 'Words that find each other'],
  [/^lab\.news\.sections\.\d+\.id$/, 'Section code (keep it the same)'],
  [/^news\.lead$/, 'Lead story'],
  [/^news\.lead\.source$/, 'Where it was published'],
  [/^news\.lead\.text$/, 'Short summary'],
  [/^news\.lead\.title$/, 'Headline'],
  [/^news\.lead\.linkLabel$/, 'Link text'],
  [/^contact\.page\.words$/, 'Words on the form'],
  [/^contact\.page\.words\.topicLabel$/, 'Question above the topics'],
  [/^contact\.page\.words\.topicError$/, 'Note when no topic is picked'],
  [/^contact\.page\.words\.nameLabel$/, 'Name box label'],
  [/^contact\.page\.words\.nameError$/, 'Note when the name is missing'],
  [/^contact\.page\.words\.emailLabel$/, 'Email box label'],
  [/^contact\.page\.words\.emailError$/, 'Note when the email is wrong'],
  [/^contact\.page\.words\.orgLabel$/, 'University or organization box label'],
  [/^contact\.page\.words\.roleLabel$/, 'Role box label'],
  [/^contact\.page\.words\.rolePlaceholder$/, 'Grey example inside the role box (leave empty for none)'],
  [/^contact\.page\.words\.subjectLabel$/, 'Subject box label'],
  [/^contact\.page\.words\.subjectError$/, 'Note when the subject is missing'],
  [/^contact\.page\.words\.messageLabel$/, 'Message box label'],
  [/^contact\.page\.words\.messageError$/, 'Note when the message is too short'],
  [/^contact\.page\.words\.linksErrorOne$/, 'Note when there are too many links (one allowed)'],
  [/^contact\.page\.words\.linksErrorMany$/, 'Note when there are too many links ({n} is how many are allowed)'],
  [/^contact\.page\.words\.agreeLabel$/, 'Tick box text'],
  [/^contact\.page\.words\.agreeError$/, 'Note when the box is not ticked'],
  [/^contact\.page\.words\.requiredNote$/, 'Word next to the star at the bottom'],
  [/^contact\.page\.words\.sendLabel$/, 'Send button'],
  [/^contact\.page\.words\.sentTitle$/, 'Heading after sending'],
  [/^contact\.page\.words\.sentText$/, 'Thank-you note ({first}, {about} and {email} are filled in)'],
  [/^contact\.page\.words\.againLabel$/, 'Button to write another message'],
  [/^contact\.page\.words\.waitError$/, 'Note when someone sends again too soon ({time} is filled in)'],
  [/^contact\.page\.words\.failError$/, 'Note when the message could not be sent'],
  [/^contact\.page\.words\.emailHeading$/, 'Heading for your email'],
  [/^contact\.page\.words\.phoneHeading$/, 'Heading for your phone'],
  [/^contact\.page\.words\.officeHeading$/, 'Heading for your office'],
  [/^contact\.page\.words\.hoursHeading$/, 'Heading for office hours'],
  [/^contact\.page\.words\.chooseOne$/, 'First line of every drop-down list'],
  [/^contact\.page\.words\.formHeading$/, 'Name of the form for screen readers'],
  [/^contact\.page\.extras$/, 'Extra questions for each topic'],
  [/^contact\.page\.extras\.[^.]+$/, 'Extra questions'],
  [/^contact\.page\.extras\.[^.]+\.title$/, 'Heading above the extra questions (leave empty for none)'],
  [/^contact\.page\.extras\.[^.]+\.fields$/, 'Questions'],
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+\.k$/, 'Short code for the question (letters only, keep it the same)'],
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+\.label$/, 'Question'],
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+\.placeholder$/, 'Grey example inside the box'],
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+\.options$/, 'Choices, for a drop-down list'],
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+\.wide$/, 'Full width'],
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+\.type$/, 'Kind of answer'],
  [/^contact\.page\.extras\.[^.]+\.fields\.\d+\.inputmode$/, 'Phone keyboard'],
  [/^about\.recognitionTabs$/, 'Tab names'],
  [/^about\.recognitionTabs\.honors$/, 'Honors tab'],
  [/^about\.recognitionTabs\.mentoring$/, 'Mentoring tab'],
  [/^about\.recognitionTabs\.service$/, 'Service tab'],
  [/^settings\.words$/, 'Words on buttons and labels'],
  [/^settings\.words\.showAllCourses$/, 'Button under the courses ({n} is how many)'],
  [/^settings\.words\.showAllHonors$/, 'Button under the honors ({n} is how many)'],
  [/^settings\.words\.showAllHighlights$/, 'Button under the highlights ({n} is how many)'],
  [/^settings\.words\.showAllStories$/, 'Button under the press stories ({n} is how many)'],
  [/^settings\.words\.showAllTalks$/, 'Button under the talks ({n} is how many)'],
  [/^settings\.words\.majorHonor$/, 'Tag on a major honor'],
  [/^settings\.words\.downloadCv$/, 'CV button at the top'],
  [/^settings\.words\.menu$/, 'Menu button on phones'],
  [/^settings\.words\.copy$/, 'Copy button next to your email (leave empty to hide it)'],
  [/^settings\.words\.copied$/, 'Word after copying'],
  [/^settings\.words\.onThisPage$/, 'Heading of the side menu'],
  [/^settings\.words\.skipLink$/, 'Skip link for keyboard users'],
  [/^settings\.words\.notFoundTitle$/, 'Heading'],
  [/^settings\.words\.notFoundText$/, 'Line under the heading'],
  [/^settings\.words\.goHome$/, 'Button to your home page'],
  [/^settings\.words\.goLab$/, 'Button to DiMoLab'],
  [/^settings\.words\.goContact$/, 'Button to Contact'],
  [/^settings\.words\.goLabHome$/, 'Link back to the lab home (on lab pages)'],
  [/^lab\.home\.reach\.auto$/, 'What puts a dot on the map by itself'],
  [/^lab\.home\.reach\.auto\.talks$/, 'Places of talks (from News, Talks)'],
  [/^lab\.home\.reach\.auto\.collaborators$/, 'Where collaborators work (from People, Who we work with)'],
  [/^lab\.home\.reach\.auto\.students$/, 'Students’ home countries (from People, Home country)'],
  [/^lab\.home\.reach\.auto\.alumni$/, 'Where alumni work now (from People, Where they are now)'],
  [/^lab\.home\.reach\.auto\.partners$/, 'Partners listed below'],
  [/^lab\.home\.reach\.summary$/, 'Totals line above the map'],
  [/^lab\.home\.reach\.summary\.talks$/, 'Talks total ({n} is the number of countries)'],
  [/^lab\.home\.reach\.summary\.collaborators$/, 'Collaborators total (leave empty to hide)'],
  [/^lab\.home\.reach\.summary\.students$/, 'Students total ({n} is the number of countries)'],
  [/^lab\.home\.reach\.summary\.alumni$/, 'Alumni total ({n} is the number of countries)'],
  [/^lab\.home\.reach\.summary\.partners$/, 'Partners total (leave empty to hide)'],
  [/^lab\.home\.reach\.hide$/, 'Countries or places to leave off the map'],
  [/^lab\.home\.reach\.maxLabels$/, 'How many countries get a name on the map'],
  [/^lab\.home\.reach\.listMax$/, 'How many countries are listed when the section is Large'],
  [/^lab\.home\.reach\.moreLabel$/, 'Underlined line that opens the rest ({n} is how many more)'],
  [/^lab\.home\.reach\.places$/, 'Places you add yourself'],
  [/^lab\.home\.reach\.(places\.\d+|home)\.lat$/, 'Latitude (leave empty, it is found from the name)'],
  [/^lab\.home\.reach\.(places\.\d+|home)\.lon$/, 'Longitude (leave empty, it is found from the name)'],
  [/^lab\.people\.list\.\d+\.country$/, 'Home country'],
  [/^cv\.sections$/, 'Sections, in the order they appear in your CV'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.title$/, 'Heading'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.text$/, 'Paragraph under the heading (optional)'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.from$/, 'Fill in by itself from your website'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.numbered$/, 'Number the lines 1, 2, 3'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.byYear$/, 'Group the lines by year, newest first'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.leaveOut$/, 'Leave this out of the CV for now'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.items$/, 'Lines you add yourself'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.items\.\d+\.text$/, 'The line, exactly as it should read in your CV'],
  [/^cv\.sections\.\d+(\.parts\.\d+)*\.parts$/, 'Parts of this section (A, B, C)'],
  [/^cv\.header\.name$/, 'Name at the top (empty uses your name from the website)'],
  [/^cv\.header\.lines$/, 'Address lines under your name, one per line (empty uses your department, college, university, address, phone and email)'],
  [/^cv\.header\.websites$/, 'Websites, one per line'],
  [/^cv\.header\.showLogo$/, 'Show the university logo at the top'],
  [/^lab\.people\.groups$/, 'Groups, in the order they show on the page'],
  [/^contact\.page\.form$/, 'Message rules'],
  [/^contact\.page\.form\.minChars$/, 'Fewest characters in a message'],
  [/^contact\.page\.form\.maxChars$/, 'Most characters in a message'],
  [/^contact\.page\.form\.maxLinks$/, 'Most web links in a message'],
  [/^contact\.page\.form\.minutesBetween$/, 'Minutes before the same browser can send again'],
  [/^lab\.join\.form\.daysBetween$/, 'Days before the same email or browser can send again'],
  [/^lab\.people\.list\.\d+\.featured$/, 'Show in Where our alumni went'],
  [/^lab\.news\.stories\.\d+\.featured$/, 'Feature at the top of the News page'],
  [/^lab\.news\.stories\.\d+\.pinned$/, 'Keep first in its section'],
  [/^lab\.news\.stories\.\d+\.people$/, 'People in this story (linked to the People page)'],
  [/^lab\.people$/, 'People page'],
  [/\.blocks\.\d+\.heading$/, 'Heading'],
  [/\.blocks\.\d+\.lead$/, 'Short line under the heading'],
  [/\.blocks\.\d+\.paragraphs$/, 'Paragraphs'],
  [/\.blocks\.\d+\.text$/, 'Text'],
  [/\.blocks\.\d+\.photo$/, 'Photo'],
  [/\.blocks\.\d+\.side$/, 'Photo goes on the'],
  [/\.blocks\.\d+\.button$/, 'Button'],
  [/\.blocks\.\d+\.cards$/, 'Cards'],
  [/\.blocks\.\d+\.cards\.\d+\.title$/, 'Title'],
  [/\.blocks\.\d+\.cards\.\d+\.text$/, 'Text'],
  [/\.blocks\.\d+\.cards\.\d+\.link$/, 'Link'],
  [/\.blocks\.\d+\.rows$/, 'Rows'],
  [/\.blocks\.\d+\.rows\.\d+\.title$/, 'Title'],
  [/\.blocks\.\d+\.rows\.\d+\.detail$/, 'Detail'],
  [/\.blocks\.\d+\.rows\.\d+\.year$/, 'Year or date'],
  [/\.blocks\.\d+\.rows\.\d+\.href$/, 'Link (optional)'],
  [/\.blocks\.\d+\.figures$/, 'Figures'],
  [/\.blocks\.\d+\.figures\.\d+\.value$/, 'Number'],
  [/\.blocks\.\d+\.figures\.\d+\.label$/, 'Label'],
  [/\.blocks\.\d+\.figures\.\d+\.count$/, 'Count it by itself?'],
  [/\.blocks\.\d+\.quote$/, 'Quote'],
  [/\.blocks\.\d+\.who$/, 'Who said it'],
  [/\.blocks\.\d+\.role$/, 'Their role (optional)'],
  [/\.blocks\.\d+\.photos$/, 'Photos'],
  [/\.blocks\.\d+\.photos\.\d+\.caption$/, 'Caption (optional)'],
  [/\.blocks\.\d+\.buttons$/, 'Buttons'],
  [/^pages\.\d+\.title$/, 'Page title'],
  [/^pages\.\d+\.intro$/, 'Opening line (optional)'],
  [/^pages\.\d+\.menuLabel$/, 'Shorter name for the menu (optional)'],
  [/^pages\.\d+\.inMenu$/, 'Show in the menu'],
  [/^pages\.\d+\.description$/, 'Short description for search engines (optional)'],
  [/^submitted$/, 'Submitted papers'],
  [/^terms$/, 'Terms you introduced'],
  [/^terms\.\d+\.term$/, 'Short name, like MINN'],
  [/^terms\.\d+\.name$/, 'Full name'],
  [/^terms\.\d+\.description$/, 'What it is, in a few plain sentences'],
  [/^terms\.\d+\.paper$/, 'Paper that introduced it'],
  [/^terms\.\d+\.doi$/, 'DOI of that paper'],
  [/^terms\.\d+\.related$/, 'Related papers'],
  [/^submitted\.\d+\.status$/, 'Status, like Submitted or In revision'],
  [/^submitted\.\d+\.theme$/, 'Research area'],
  [/^lab\.publications\.submittedHeading$/, 'Heading above them'],
  [/^lab\.publications\.submittedNote$/, 'Line under the heading'],
  [/^lab\.publications\.submittedJump$/, 'Name in Jump to year'],
  [/^lab\.publications\.submittedCount$/, 'Count after the paper total ({n} is the number)'],
  [/^lab\.research\.hero\.numbers\.\d+\.labelOne$/, 'Label when there is only one'],
  [/^lab\.research\.areas\.groups$/, 'Groups of areas'],
  [/^lab\.research\.areas\.groups\.\d+\.title$/, 'Group name'],
  [/^lab\.research\.areas\.groups\.\d+\.items$/, 'Areas in this group'],
  [/^lab\.research\.areas\.groups\.\d+\.items\.\d+\.name$/, 'Area name'],
  [/^lab\.research\.areas\.groups\.\d+\.items\.\d+\.search$/, 'Words to find its papers'],
  [/^lab\.research\.areas\.groups\.\d+\.items\.\d+\.text$/, 'One line about it (optional)'],
  [/^lab\.research\.areas\.countLabel$/, 'Paper count, many ({n} is the number)'],
  [/^lab\.research\.areas\.countLabelOne$/, 'Paper count, one'],
];

const SINGULAR = {
  honors: 'honor', positions: 'position', education: 'degree', mentoring: 'student', service: 'role', talks: 'talk', press: 'press story',
  highlights: 'highlight', courses: 'course', grants: 'grant', buttons: 'button', latest: 'item', cards: 'card', rows: 'row', tiles: 'tile',
  topics: 'topic', scale: 'card', themes: 'theme', keyPapers: 'paper', nav: 'link', rail: 'link', pipeline: 'student', went: 'graduate',
  steps: 'step', paragraphs: 'paragraph', emails: 'email address', diseases: 'disease', fields: 'field', methods: 'method', chips: 'name',
  researchLinks: 'topic', notes: 'note', columns: 'column', nameLines: 'line', stats: 'number', numbers: 'number',
  stories: 'story', collab: 'person', areas: 'area', skills: 'skill', hours: 'choice', starts: 'start date', msPrograms: 'program', paths: 'path', levels: 'level', thanksButtons: 'button',
};
// A list called list holds people on the People page and papers elsewhere.
const singularFor = (path, key) => (key === 'cards' && /\.blocks\./.test(path) ? 'card' : key === 'rows' && /\.blocks\./.test(path) ? 'row' : key === 'figures' ? 'figure' : key === 'submitted' ? 'paper' : key === 'terms' ? 'term' : key === 'related' ? 'paper' : key === 'photos' ? 'photo' : key === 'buttons' && /\.blocks\./.test(path) ? 'button' : key === 'paragraphs' ? 'paragraph' : key === 'list' && /lab\.people\.list$/.test(path) ? 'person' : key === 'items' && /lab\.people\.collab\.items$/.test(path) ? 'person' : key === 'groups' && /lab\.people/.test(path) ? 'group' : key === 'groups' && /lab\.research\.areas/.test(path) ? 'group' : key === 'sections' && /^cv\./.test(path) ? 'section' : key === 'parts' && /^cv\./.test(path) ? 'part' : key === 'items' && /^cv\./.test(path) ? 'line' : key === 'items' && /lab\.research\.areas/.test(path) ? 'area' : SINGULAR[key] || 'item');

export const labelFor = (key, path = '') => {
  if (/^\d+$/.test(String(key))) return null;
  for (const [re, l] of PATH_LABELS) if (re.test(path)) return l;
  // Lists keyed by his own words: show the word itself, never a code name.
  if (/\.synonyms\.[^.]+$/.test(path)) return 'Searching “' + key + '” also finds';
  if (/\.funding\.titles\.[^.]+$/.test(path)) return 'Shown in place of “' + key + '”';
  if (/\.funding\.roles\.[^.]+$/.test(path)) return 'Shown in place of “' + key + '”';
  if (LABELS[key]) return LABELS[key];
  // Never show code words. linkHref becomes "Where the link goes", buttonHref "Where the button goes".
  const m = String(key).match(/^(.*?)(Href|Url|Src)$/);
  if (m && m[1]) return 'Where the ' + humanize(m[1]).toLowerCase() + ' goes';
  return humanize(key).replace(/\bHref\b|\bhref\b/g, 'link').replace(/\bUrl\b|\burl\b/g, 'web address');
};

const SKIP = new Set(['sectionOrder', 'hidden', 'sizes', 'focus', 'zoom', 'fix', 'pinned', 'pinnedOn', 'pinnedUntil', 'major', 'auto', 'width', 'height', 'originalWidth', 'originalHeight', 'id', 'version']);
const PHOTO_KEYS = new Set(['src', 'img', 'cover', 'logo', 'logoReversed', 'image']);
const NO_CHECK = new Set(['name', 'names', 'emails', 'phone', 'phoneHref', 'code', 'doi', 'icon', 'id', 'tone', 'theme', 'link', 'where', 'authors', 'venue', 'funder', 'shortFunder', 'outlet', 'source', 'place', 'degree', 'year', 'years', 'date', 'when', 'chip', 'chips', 'nameLines', 'personLabel', 'office', 'address', 'value', 'defaultNumber', 'k', 'type', 'inputmode', 'options']);
// Longer text gets a box that wraps and grows, so nothing is cut off. Phones wrap sooner.
const wrapAt = () => (typeof matchMedia === 'function' && matchMedia('(max-width: 600px)').matches ? 26 : 44);
const LONG = new Set(['lines', 'websites', 'text', 'lead', 'intro', 'detail', 'lede', 'note', 'credits', 'visiting', 'community', 'paragraphs', 'fundingText', 'publicationsIntro', 'grantsNote', 'coursesNote', 'talksNote', 'research', 'headline', 'chartLabel', 'notes']);
const LINK_KEYS = new Set(['pdf', 'personHref', 'joinHref', 'moreHref', 'linkHref', 'buttonHref', 'researchLinkHref', 'href', 'url', 'mapUrl', 'inviteHref', 'dimoHref', 'scholar', 'linkedin', 'conversation', 'expertsDirectory', 'cv', 'dept', 'dimolab', 'dimolabPage', 'join', 'people']);

export const isUrlish = (v) => typeof v === 'string' && /^(https?:\/\/|mailto:|tel:|#)|\.html(#.*)?$|\.pdf$/i.test(v.trim());
const isPhotoString = (key, v) => typeof v === 'string' && (PHOTO_KEYS.has(key) || /\.(jpe?g|png|webp|gif|svg)$/i.test(v) || v.startsWith('data:image'));
const PHOTO_PARTS = new Set(['src', 'alt', 'focus', 'zoom', 'fix', 'width', 'height', 'originalWidth', 'originalHeight']);
export const isPhotoObject = (v) => v && typeof v === 'object' && !Array.isArray(v) && typeof v.src === 'string' && ('alt' in v || 'focus' in v);
const isStatsList = (arr) => Array.isArray(arr) && arr.length > 0 && arr.every((x) => x && typeof x === 'object' && 'value' in x && 'label' in x && !('href' in x));
const isPaperTitle = (path) => /(keyPapers|selectedWork|publications)/.test(path);

function shouldCheck(path, key, value) {
  if (NO_CHECK.has(key) || LINK_KEYS.has(key) || isUrlish(value)) return false;
  if (key === 'title' && isPaperTitle(path)) return false;
  if (/\.synonyms(\.|$)/.test(path)) return false; // search words, not sentences
  if (/^[\w.-]+\.[a-z]{2,4}$/i.test(String(value || '').trim())) return false; // a file name, such as dimolab-publications.bib
  if (/file$/i.test(key)) return false;
  return true;
}

/* --------------------------------------------------------- empty shapes */

function emptyLike(v) {
  if (Array.isArray(v)) return [];
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => !['pinnedOn', 'pinnedUntil', 'src800', 'src400', 'img800', 'img400'].includes(k)).map(([k, x]) => [k, emptyLike(x)]));
  if (typeof v === 'number') return 0;
  if (typeof v === 'boolean') return false;
  return '';
}

/* ------------------------------------------------------------- context */
// ctx: { note: 'Home: Numbers', onStructure: () => rerender section }

function at(path) { return getPath(app.draft, path); }
function put(path, value, ctx) {
  edit((d) => {
    const parts = path.split('.');
    let cur = d;
    for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
    cur[parts[parts.length - 1]] = value;
  }, ctx.note);
}
const join = (path, key) => (path ? path + '.' + key : String(key));

/** Render the fields for one value at a content path. */
export function renderNode(path, key, ctx, opts = {}) {
  const el = renderNodeInner(path, key, ctx, opts);
  // Each box knows which piece of content it edits, so a click in the live preview can find it.
  if (el?.dataset && !el.dataset.path) el.dataset.path = path;
  return el;
}

/** Unfold the list items on the way to a piece of content, so its box is drawn open. */
export function openPath(path) {
  const parts = String(path).split('.');
  for (let i = 1; i < parts.length; i++) {
    if (!/^\d+$/.test(parts[i])) continue;
    const list = parts.slice(0, i).join('.');
    if (!Array.isArray(at(list))) continue;
    if (!expandedState.has(list)) expandedState.set(list, new Set());
    expandedState.get(list).add(Number(parts[i]));
  }
}

function renderNodeInner(path, key, ctx, opts = {}) {
  const value = at(path);
  if (SKIP.has(key) && !opts.force) return null;
  if (key === 'type' && /\.blocks\.\d+\.type$/.test(path)) return null; // a block's kind never changes
  if ((key === 'site' || key === 'blocks') && /^pages\.\d+\.\w+$/.test(path)) return null;
  if (/^(src|img|cover|logo|logoReversed|image)(800|400)$/.test(key)) return null;
  const label = opts.label || labelFor(key, path) || 'Item';

  if (isPhotoObject(value)) {
    // A photo with words of its own (a caption): the photo, then those words.
    const own = Object.keys(value).filter((k) => !PHOTO_PARTS.has(k) && !/^src(800|400)$/.test(k));
    if (!own.length || !/\.blocks\./.test(path)) return photoField(path, 'src', label, ctx);
    const fs = h('fieldset', { class: 'group' }, h('legend', null, label));
    const inner = h('div', { class: 'fields' }, photoField(path, 'src', label, ctx));
    renderObjectInto(inner, path, ctx, { keys: own });
    fs.append(inner);
    return fs;
  }
  const choices = typeof value === 'string' ? choicesFor(path, key, app.draft) : null;
  if (choices) return selectField(path, label, value, choices, ctx);
  if (typeof value === 'string') {
    if (isPhotoString(key, value) && !opts.plainText) {
      const parent = path.split('.').slice(0, -1).join('.');
      return photoField(parent, key, label, ctx);
    }
    if (key === 'alt' && !opts.force) return null; // shown with its photo
    if (LINK_KEYS.has(key) || isUrlish(value)) return linkField(path, label, value, ctx);
    // Words in curly brackets, like {n}, are where the website puts a number or a name.
    // If one goes missing while he types, say so plainly and offer to put it back.
    const tokens = [...new Set(value.match(/\{\w+\}/g) || [])];
    const warn = h('div', { class: 'f-error token-warn', role: 'status', hidden: true });
    const wrap = textField({
      label, value, check: shouldCheck(path, key, value), placeholder: exampleFor(path),
      multiline: LONG.has(key) || value.length > wrapAt() || value.includes('\n'),
      oninput: (v) => {
        put(path, v, ctx);
        const gone = tokens.filter((t) => !v.includes(t));
        warn.hidden = !gone.length;
        if (gone.length) {
          warn.replaceChildren(
            'Keep ' + gone.join(' and ') + ' in this text. The website puts the real ' + (gone.length === 1 ? 'value' : 'values') + ' there. ',
            h('button', { type: 'button', class: 'btn-link', onclick: () => {
              const c = wrap.querySelector('input, textarea');
              c.value = (c.value.trimEnd() + ' ' + gone.join(' ')).trim();
              c.dispatchEvent(new Event('input', { bubbles: true }));
              c.focus();
            } }, 'Put ' + (gone.length === 1 ? 'it' : 'them') + ' back'));
        }
      },
      hint: HINTS[key] || (key === 'seeAll' || tokens.length ? 'Keep the words in curly brackets, like ' + (tokens[0] || '{n}') + ', exactly as they are. The website fills in the real number or name there.' : null),
    });
    if (tokens.length) wrap.append(warn);
    const fig = /\.blocks\.\d+\.figures\.\d+\.value$/.test(path) ? path.replace(/\.value$/, '') : null;
    if (fig) {
      const note = h('span', { class: 'f-hint count-note', role: 'status', dataset: { countNote: fig } });
      wrap.append(note);
      figureNote(fig, note);
    }
    const total = countFor(path, app.draft);
    if (total) {
      const note = h('span', { class: 'f-hint count-note', role: 'status' });
      const show = (v) => { note.textContent = 'Counted from your list: ' + total.n + ' ' + total.what + '. ' + (String(v || '').trim() ? 'Visitors see the number you typed, ' + String(v).trim() + '.' : 'Leave it empty to show nothing here.'); };
      show(value);
      wrap.querySelector('input, textarea')?.addEventListener('input', (e) => show(e.target.value));
      wrap.append(note);
    }
    if (/^lab\.home\.reach\.(places\.\d+\.name|home\.name)$|^lab\.people\.list\.\d+\.country$|^lab\.home\.reach\.hide\.\d+$/.test(path)) {
      const note = h('span', { class: 'f-hint place-note', role: 'status' });
      const show = (v) => {
        const p = findPlace(v);
        note.textContent = !String(v || '').trim() ? (/country$/.test(path) ? 'Type a country, such as Nepal. It adds this person to the map.' : 'Type a city and country, such as Pokhara, Nepal.')
          : p ? 'On the map at ' + p.name + (p.city ? ', ' + p.country : '') + '.' : 'Not found on the map. Try the city and country, such as Pokhara, Nepal.';
        note.classList.toggle('bad', !!String(v || '').trim() && !p);
      };
      show(value);
      wrap.querySelector('input, textarea')?.addEventListener('input', (e) => show(e.target.value));
      wrap.append(note);
    }
    return wrap;
  }
  if (typeof value === 'number') {
    return textField({ label, value: String(value), type: 'number', inputmode: 'decimal', oninput: (v) => put(path, v === '' ? 0 : Number(v), ctx), hint: key === 'amount' ? 'Digits only, for example 179990' : null });
  }
  if (typeof value === 'boolean') {
    const id = nextId('sw');
    return h('div', { class: 'switch-row' }, switchBtn({ checked: value, labelledby: id, onchange: (on) => put(path, on, ctx) }), h('span', { id }, label));
  }
  if (Array.isArray(value)) {
    if (/^cv\.sections\.\d+(\.parts\.\d+)*\.items$/.test(path)) return itemList(path, key, label, ctx);
    if (isStatsList(value) && !/\.blocks\./.test(path)) return numbersEditor(path, label, ctx);
    if (value.every((x) => typeof x === 'string') && !value.some((x) => isPhotoString('', x))) return stringList(path, key, label, ctx);
    return itemList(path, key, label, ctx);
  }
  if (value && typeof value === 'object') {
    const fs = h('fieldset', { class: 'group' }, h('legend', null, label));
    const inner = h('div', { class: 'fields' });
    renderObjectInto(inner, path, ctx);
    fs.append(inner);
    return fs;
  }
  return null;
}

/** Render every key of an object (photo + alt are shown together). */
export function renderObjectInto(container, path, ctx, { keys } = {}) {
  const obj = at(path);
  if (!obj || typeof obj !== 'object') return container;
  const ks = keys || Object.keys(obj);
  const photoKeys = ks.filter((k) => isPhotoString(k, obj[k]));
  for (const k of ks) {
    if (k === 'alt' && photoKeys.length) continue;
    const el = renderNode(join(path, k), k, ctx);
    if (el) container.append(el);
  }
  // an alt with no photo (rare): still editable
  if ('alt' in obj && !photoKeys.length && !isPhotoObject(obj)) {
    const el = renderNode(join(path, 'alt'), 'alt', ctx, { force: true });
    if (el) container.append(el);
  }
  return container;
}

/** Inside a block, a grey example in an empty box: "For example 65+". Never saved, never on the site. */
function exampleFor(path) {
  const m = String(path).match(/^(.*\.blocks\.\d+)\.(.+)$/);
  if (!m) return undefined;
  const type = at(m[1])?.type;
  const ex = type && blockExample(type, m[2]);
  return ex ? 'For example: ' + ex : undefined;
}

/* -------------------------------------------------------------- choices */

function selectField(path, label, value, choices, ctx) {
  const id = nextId('se');
  const sel = h('select', { id, class: 'input' });
  const list = choices.some(([v]) => v === value) ? choices : [[value, value || 'None'], ...choices];
  for (const [v, l] of list) sel.append(h('option', { value: v }, l));
  sel.value = value;
  sel.addEventListener('change', () => {
    put(path, sel.value, ctx);
    const fig = path.replace(/\.count$/, '');
    const note = path.endsWith('.count') && document.querySelector('[data-count-note="' + CSS.escape(fig) + '"]');
    if (note) figureNote(fig, note);
  });
  const wrap = h('div', { class: 'f' }, h('label', { class: 'f-label', for: id }, label), sel);
  const key = path.split('.').at(-1);
  if (HINTS[key]) wrap.append(h('span', { class: 'f-hint' }, HINTS[key]));
  return wrap;
}

/* ---------------------------------------------------------------- links */

function linkField(path, label, value, ctx) {
  const wrap = textField({
    label, value, type: 'text', inputmode: 'url', spellcheck: 'false', placeholder: exampleFor(path),
    hint: 'A web address (https://…) or a page on your site, such as about.html. Leave it empty to hide the link.',
    oninput: (v) => { put(path, v.trim(), ctx); test.href = resolveLink(v); test.hidden = !v.trim(); },
  });
  const test = h('a', { class: 'btn-link', href: resolveLink(value), target: '_blank', rel: 'noopener', hidden: !value.trim() }, 'Open this link in a new tab');
  wrap.append(test);
  return wrap;
}

export function resolveLink(v) {
  v = String(v || '').trim();
  if (!v) return '#';
  if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(v)) return v;
  return import.meta.env.BASE_URL + v.replace(/^\.?\//, '');
}

/* --------------------------------------------------------------- photos */

// The same initials the website shows for a person without a photo.
const personInitials = (n) => { const p = String(n || '').split(/[\s.]+/).filter(Boolean); return ((p[0] || '')[0] || '') + (p.length > 1 ? p[p.length - 1][0] : ''); };

/** Photo with Replace photo and alt text. objPath is the object holding srcKey, alt and focus. */
export function photoField(objPath, srcKey, label, ctx) {
  const obj = at(objPath) || {};
  const id = nextId('ph');
  // Logos and drawings are shown whole; photos fill the frame.
  const isLogo = /logo|uni|mark/i.test(srcKey + ' ' + objPath);
  const whole = isLogo || /\.(svg|png)$/i.test(String(obj[srcKey] || ''));
  const dark = /reversed|onDark/i.test(srcKey + ' ' + objPath);
  const frame = h('div', { class: 'photo-frame' + (whole || dark ? ' whole' : '') + (dark ? ' dark' : '') });
  const draw = () => {
    frame.replaceChildren();
    const o = at(objPath) || {};
    if (o[srcKey]) {
      const zoom = (Number(o.zoom) || 100) / 100;
      frame.append(h('img', { src: asset(o[srcKey]), alt: '', style: { objectPosition: o.focus || '50% 50%', transform: zoom > 1 ? 'scale(' + zoom + ')' : '', transformOrigin: o.focus || '50% 50%' } }));
    } else if (person()) {
      // A person with no photo: show the initials tile visitors see on the website.
      const r = person();
      const tint = (app.draft.lab?.areas || []).find((x) => x.id === r.area)?.tint;
      frame.append(h('span', { class: 'ph-ini', style: tint ? { background: tint } : {} }, personInitials(r.name)));
    } else frame.append(h('span', { class: 'ph' }, 'No photo yet'));
  };
  // The record that holds this photo, when it is a person (People, the director, alumni).
  const person = () => {
    if (srcKey !== 'src') return null;
    const parent = at(objPath.split('.').slice(0, -1).join('.'));
    return parent && typeof parent === 'object' && !Array.isArray(parent) && typeof parent.name === 'string' && parent.name.trim() ? parent : null;
  };
  draw();
  const altKey = 'alt';
  const altVal = obj[altKey] ?? '';
  // A logo kept as one field of a bigger record (such as the university logo) is read out by the name next to it.
  const named = srcKey !== 'src' && !(altKey in obj);
  const err = h('div', { class: 'f-error', hidden: !!String(altVal).trim() || !obj[srcKey] }, 'Add a short description before this photo goes live.');
  const alt = textField({
    label: 'Short description, for people who cannot see the photo', value: altVal, multiline: true, rows: 2, check: true, placeholder: exampleFor(join(objPath, 'alt')),
    oninput: (v) => { put(join(objPath, altKey), v, ctx); err.hidden = !!v.trim() || !at(objPath)?.[srcKey]; },
  });
  const pathParam = encodeURIComponent(objPath + (srcKey !== 'src' ? ':' + srcKey : ''));
  const buttons = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px' } });
  const drawButtons = () => {
    const has = !!at(objPath)?.[srcKey];
    buttons.replaceChildren(...[
      !has && person() ? h('div', { class: 'f-hint', style: { flexBasis: '100%', margin: '0' } }, 'No photo yet, so visitors see these initials.') : null,
      fileButton({ label: has ? 'Replace photo' : 'Add a photo', onfile: (f) => replacePhoto(objPath, srcKey, f, ctx, () => { draw(); drawButtons(); err.hidden = !!String(at(objPath)?.alt || '').trim(); }) }),
      has && !isLogo ? h('a', { class: 'btn btn-sm', href: '#/photos?path=' + pathParam }, 'Choose focus and zoom') : null,
      has ? h('button', { type: 'button', class: 'btn btn-sm btn-quiet', onclick: () => {
        const before = JSON.parse(JSON.stringify(at(objPath) || {}));
        edit((d) => {
          const o = getPath(d, objPath);
          if (!o) return;
          o[srcKey] = '';
          delete o[srcKey + '800']; delete o[srcKey + '400'];
          if (srcKey === 'src') { delete o.zoom; o.focus = '50% 50%'; }
        }, ctx.note, { immediate: true, quiet: true });
        draw(); drawButtons(); err.hidden = true;
        toast(person() ? 'Photo removed. Visitors see the initials until you add a new one.' : 'Photo removed.', { action: 'Undo', onAction: () => {
          edit((d) => { const o = getPath(d, objPath); if (o) Object.assign(o, before); }, ctx.note, { immediate: true, quiet: true });
          draw(); drawButtons(); err.hidden = !!String(at(objPath)?.alt || '').trim() || !at(objPath)?.[srcKey];
        } });
      } }, 'Remove photo') : null].filter(Boolean));
  };
  drawButtons();
  const controls = h('div', { class: 'fields' },
    buttons,
    named ? h('div', { class: 'f-hint' }, 'People who cannot see the logo hear its name instead, so it needs no description.') : alt, named ? null : err,
    isLogo ? null : h('div', { class: 'f-hint' }, 'The focus point decides which part shows on small screens.'));
  return h('div', { class: 'f', role: 'group', 'aria-labelledby': id },
    h('div', { class: 'f-label', id }, label),
    h('div', { class: 'photo-field' }, frame, controls));
}

export async function replacePhoto(objPath, srcKey, file, ctx, done) {
  const t = toast('Resizing your photo…', { timeout: 30000 });
  try {
    const set = await uploadPhotoSet(file);
    edit((d) => {
      const o = getPath(d, objPath);
      o[srcKey] = set.src;
      o[srcKey + '800'] = set.src800;
      o[srcKey + '400'] = set.src400;
      if (srcKey === 'src') {
        if (!('alt' in o)) o.alt = '';
        if (!('focus' in o)) o.focus = '50% 50%';
      }
    }, ctx.note, { immediate: true });
    t.remove();
    if (set.small) toast('This photo is ' + set.originalWidth + ' pixels wide, so it may look blurry on large screens. A photo at least 1000 pixels wide looks sharp.', { kind: 'err', timeout: 10000 });
    else toast('Photo saved in three sizes. Add a short description if it needs one.');
    done?.(set);
  } catch (e) {
    t.remove();
    toast(e.message || 'Could not use that photo.', { kind: 'err' });
  }
}

/** Under a figure in a Numbers block: what it counts right now, or a reminder that it can count by itself. */
function figureNote(fig, note) {
  const f = at(fig) || {};
  const v = f.count ? countValue(f.count, app.draft) : null;
  note.textContent = v != null ? 'Counts by itself: ' + v + ' right now (' + countWhat(f.count).replace(/ \(.*\)$/, '').toLowerCase() + '). It goes up by itself. What you type here is not shown.'
    : 'Or let it count by itself: pick what to count under Count it by itself?';
}

/* ------------------------------------------------------------- numbers */

function numbersEditor(path, label, ctx) {
  const wrap = h('div', { class: 'f' }, h('div', { class: 'f-label' }, label));
  const list = at(path);
  list.forEach((n, i) => {
    const p = join(path, i);
    const rule = autoRule(n, path);
    const isAuto = n.auto === true && !!rule;
    const valId = nextId('nv');
    const val = h('input', { id: valId, class: 'input input-num', type: 'text', 'aria-label': 'Number for ' + (n.label || 'this figure'), readOnly: isAuto });
    val.value = isAuto ? autoValue(n, app.draft, path) : n.value;
    val.addEventListener('input', () => put(join(p, 'value'), val.value, ctx));
    const lab = h('input', { class: 'input', type: 'text', 'aria-label': 'Label for ' + (n.label || 'this figure') });
    lab.value = n.label || '';
    lab.addEventListener('input', () => put(join(p, 'label'), lab.value, ctx));
    const modeId = nextId('m');
    const mode = h('span', { id: modeId }, isAuto ? 'Counts by itself' : 'Typed by you');
    const sw = switchBtn({
      checked: isAuto, labelledby: modeId, disabled: !rule,
      describedby: rule ? null : modeId + '-why',
      onchange: (on) => {
        edit((d) => {
          const item = getPath(d, p);
          item.auto = on;
          if (on) item.value = autoValue(item, d, path);
        }, ctx.note);
        val.readOnly = on;
        val.value = on ? autoValue(n, app.draft, path) : getPath(app.draft, p).value;
        mode.textContent = on ? 'Counts by itself' : 'Typed by you';
        showCount();
      },
    });
    // When he types his own number, show what the lists add up to, so he can see both. His number wins.
    const counted = h('span', { class: 'f-hint count-note', role: 'status' });
    const showCount = () => {
      const c = countedNote(n, app.draft, path);
      const typed = String(getPath(app.draft, p)?.value ?? '').trim();
      const on = getPath(app.draft, p)?.auto === true;
      counted.hidden = !c || on;
      if (c && !on) counted.textContent = 'Counted from your lists: ' + c.n + ' ' + c.what + '. ' + (typed ? 'Visitors see the number you typed, ' + typed + '.' : 'Type a number, or switch on Counts by itself.');
    };
    val.addEventListener('input', showCount);
    showCount();
    const row = h('div', { class: 'numrow', dataset: { path: p } }, val, lab,
      h('div', null, h('label', { class: 'switch-row' }, sw, mode), rule ? null : h('span', { class: 'f-hint', id: modeId + '-why' }, 'Nothing to count this from yet')), counted);
    if ('sub' in n) {
      const sub = textField({ label: 'Small line under it', value: n.sub || '', check: true, oninput: (v) => put(join(p, 'sub'), v, ctx) });
      sub.classList.add('sub-field');
      row.append(sub);
    }
    wrap.append(row);
  });
  wrap.append(h('p', { class: 'a-help', style: { margin: '16px 0 0' } }, 'Counting by itself means the number goes up when you add a paper, a talk or a person. Switch it off to type your own, for example when your CV has more than the website lists. Your number is then what visitors see.'));
  return wrap;
}

/* ---------------------------------------------------------- string lists */

function stringList(path, key, label, ctx) {
  const wrap = h('div', { class: 'f', role: 'group' });
  const lblId = nextId('sl');
  wrap.setAttribute('aria-labelledby', lblId);
  const one = singularFor(path, key);
  const draw = (focusIndex) => {
    wrap.replaceChildren(h('div', { class: 'f-label', id: lblId }, label));
    const arr = at(path) || [];
    const items = h('div', { class: 'items' });
    arr.forEach((s, i) => {
      const f = textField({
        label: humanize(one) + ' ' + (i + 1), value: s, check: shouldCheck(path, key, s), multiline: LONG.has(key) || s.length > wrapAt(), placeholder: exampleFor(join(path, i)),
        oninput: (v) => put(join(path, i), v, ctx),
      });
      const tools = h('div', { style: { display: 'flex', paddingTop: '30px' } },
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move ' + one + ' ' + (i + 1) + ' up', disabled: i === 0, onclick: () => move(i, -1) }, '↑'),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move ' + one + ' ' + (i + 1) + ' down', disabled: i === arr.length - 1, onclick: () => move(i, 1) }, '↓'),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Delete ' + one + ' ' + (i + 1), onclick: () => remove(i) }, '✕'));
      items.append(h('div', { class: 'str-item' }, f, tools));
    });
    wrap.append(items, h('button', { type: 'button', class: 'btn btn-sm add-btn', style: { marginTop: '12px' }, onclick: add }, '+ Add ' + one));
    if (focusIndex != null) wrap.querySelectorAll('.str-item')[focusIndex]?.querySelector('input,textarea')?.focus();
  };
  const move = (i, d) => {
    edit((dr) => { const a = getPath(dr, path); [a[i], a[i + d]] = [a[i + d], a[i]]; }, ctx.note);
    draw();
    wrap.querySelectorAll('.str-item')[i + d]?.querySelectorAll('.icon-btn')[d < 0 ? 0 : 1]?.focus();
  };
  const remove = (i) => {
    const old = at(path)[i];
    edit((dr) => getPath(dr, path).splice(i, 1), ctx.note, { quiet: true });
    draw();
    toast('Deleted “' + String(old).slice(0, 40) + '”.', { action: 'Undo', onAction: () => { edit((dr) => getPath(dr, path).splice(i, 0, old), ctx.note, { quiet: true }); draw(i); } });
  };
  const add = () => {
    edit((dr) => getPath(dr, path).push(''), ctx.note);
    draw(at(path).length - 1);
  };
  draw();
  return wrap;
}

/* ------------------------------------------------------------ item lists */

const expandedState = new Map(); // path -> Set of open indexes

/** Editable list of objects: add, edit, delete, reorder, pin, mark major. */
export function itemList(path, key, label, ctx, { addAtTop } = {}) {
  const wrap = h('div', { class: 'f item-list', role: 'group' });
  const lblId = nextId('il');
  wrap.setAttribute('aria-labelledby', lblId);
  const one = singularFor(path, key);
  const pinnable = isPinList(path);
  const topFirst = addAtTop ?? ['honors', 'positions', 'education', 'talks', 'press', 'highlights', 'latest', 'grants', 'courses', 'mentoring', 'rows', 'service'].includes(key);
  if (!expandedState.has(path)) expandedState.set(path, new Set());
  const open = expandedState.get(path);
  let filter = '';
  const One = one.charAt(0).toUpperCase() + one.slice(1);
  // A row is named by what is in it. An empty row says so, so he knows to open it and fill it in.
  const rowTitle = (item, i) => {
    const t = item && typeof item === 'object' && item.value && item.label ? item.value + ' ' + item.label : itemTitle(item);
    return t && t !== 'Item' ? t : One + ' ' + (i + 1) + ', empty. Open it to fill it in';
  };

  const draw = (focusSel) => {
    wrap.replaceChildren(h('div', { class: 'f-label', id: lblId }, label, h('span', { class: 'a-muted', style: { fontWeight: 400 } }, ' (' + (at(path) || []).length + ')')));
    const arr = at(path) || [];
    // Long lists get a search box, so one person or paper is found without scrolling.
    if (arr.length > 8) {
      const findId = nextId('find');
      const find = h('input', { id: findId, class: 'input list-find', type: 'search', value: filter, placeholder: 'Type a name or word', autocomplete: 'off' });
      find.addEventListener('input', () => {
        filter = find.value;
        const q = filter.trim().toLowerCase();
        wrap.querySelectorAll('.items > .item').forEach((el) => { el.hidden = !!q && !el.dataset.title.includes(q); });
      });
      wrap.append(h('div', { class: 'list-find-row' }, h('label', { for: findId, class: 'a-small' }, 'Find in this list'), find));
    }
    const items = h('div', { class: 'items' });
    const q = filter.trim().toLowerCase();
    arr.forEach((item, i) => {
      const p = join(path, i);
      const bodyId = nextId('ib');
      const isOpen = open.has(i);
      const tags = h('span', { class: 'item-tags' },
        pinnable && pinActive(item, path) ? h('span', { class: 'pill pill-draft' }, 'Pinned') : null,
        item && item.major ? h('span', { class: 'pill pill-major' }, 'Major') : null,
        item && item.featured === true ? h('span', { class: 'pill pill-live' }, 'Featured') : null);
      const toggle = h('button', { type: 'button', class: 'item-toggle', 'aria-expanded': String(isOpen), 'aria-controls': bodyId, dataset: { i } },
        h('span', { class: 'chev', 'aria-hidden': 'true' }, '›'), h('span', { class: 'ttl' }, rowTitle(item, i)), tags);
      toggle.addEventListener('click', () => { if (open.has(i)) open.delete(i); else open.add(i); draw('[data-i="' + i + '"]'); });
      const grip = h('span', { class: 'drag-grip', title: 'Drag to move', 'aria-hidden': 'true' }, '⠿');
      grip.addEventListener('pointerdown', (e) => startDrag(e, i));
      const head = h('div', { class: 'item-head' }, arr.length > 1 ? grip : null, toggle,
        arr.length > 2 ? h('button', { type: 'button', class: 'btn btn-sm move-to', 'aria-label': 'Move to: ' + (itemTitle(item) || one), onclick: () => moveMenu(i) }, 'Move to') : null,
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move up: ' + itemTitle(item), disabled: i === 0, onclick: () => move(i, -1) }, '↑'),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move down: ' + itemTitle(item), disabled: i === arr.length - 1, onclick: () => move(i, 1) }, '↓'));
      const title = (itemTitle(item) || '').toLowerCase();
      const box = h('div', { class: 'item', dataset: { title, i } }, head);
      if (q && !title.includes(q)) box.hidden = true;
      if (isOpen) {
        const body = h('div', { class: 'item-body', id: bodyId });
        const fields = h('div', { class: 'fields' });
        if (item && typeof item === 'object') renderObjectInto(fields, p, ctx);
        // keep the heading in step with edits
        fields.addEventListener('input', () => { toggle.querySelector('.ttl').textContent = rowTitle(at(p), i); });
        body.append(fields);
        if (pinnable) {
          body.append(h('div', { class: 'pin-box' }, pinPanel({
            item: at(p), listPath: path, getContent: () => app.draft,
            onchange: () => { edit(() => {}, ctx.note); draw(); },
          })));
        }
        body.append(h('div', { class: 'item-tools' },
          h('button', { type: 'button', class: 'btn btn-sm btn-danger', onclick: () => remove(i) }, 'Delete this ' + one)));
        box.append(body);
      }
      items.append(box);
    });
    if (!arr.length) items.append(h('p', { class: 'a-help', style: { margin: 0 } }, 'Nothing here yet.'));
    wrap.append(items, h('button', { type: 'button', class: 'btn btn-sm add-btn', style: { marginTop: '12px' }, onclick: add }, '+ Add ' + one));
    if (focusSel) wrap.querySelector(focusSel)?.focus();
  };
  /** Put item `from` at position `to` (both counted from 0, in the list before the move). */
  const moveTo = (from, to) => {
    const arr = at(path) || [];
    to = Math.max(0, Math.min(arr.length - 1, to));
    if (to === from) return;
    const wasOpen = open.has(from);
    const title = itemTitle(arr[from]);
    edit((dr) => { const a = getPath(dr, path); const [x] = a.splice(from, 1); a.splice(to, 0, x); }, ctx.note, { quiet: true });
    open.clear();
    if (wasOpen) open.add(to);
    draw();
    const moved = wrap.querySelectorAll('.items > .item')[to];
    moved?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    moved?.classList.add('just-moved');
    setTimeout(() => moved?.classList.remove('just-moved'), 1600);
    moved?.querySelector('.item-toggle')?.focus({ preventScroll: true });
    toast('Moved “' + title.slice(0, 50) + '” to place ' + (to + 1) + ' of ' + arr.length + '.', {
      action: 'Undo',
      onAction: () => { edit((dr) => { const a = getPath(dr, path); const [x] = a.splice(to, 1); a.splice(from, 0, x); }, ctx.note, { quiet: true }); open.clear(); draw(); },
    });
  };

  /** A picker: To the top, After <each other item>, To the bottom. */
  const moveMenu = (i) => {
    const arr = at(path) || [];
    const box = wrap.querySelectorAll('.items > .item')[i];
    if (!box || box.querySelector('.move-panel')) { box?.querySelector('.move-panel select')?.focus(); return; }
    const selId = nextId('mv');
    const sel = h('select', { id: selId, class: 'input' },
      h('option', { value: '' }, 'Choose a place'),
      i > 0 ? h('option', { value: '0' }, 'To the top of the list') : null,
      arr.map((x, j) => (j === i || j === i - 1 ? null : h('option', { value: String(j < i ? j + 1 : j) }, 'After ' + (itemTitle(x) || 'item ' + (j + 1))))),
      i < arr.length - 1 ? h('option', { value: String(arr.length - 1) }, 'To the bottom of the list') : null);
    const go = h('button', { type: 'button', class: 'btn btn-sm btn-primary' }, 'Move here');
    const cancel = h('button', { type: 'button', class: 'btn btn-sm' }, 'Cancel');
    const panel = h('div', { class: 'move-panel' }, h('label', { for: selId, class: 'f-label' }, 'Where should “' + (itemTitle(arr[i]) || one) + '” go?'), sel, h('div', { class: 'move-actions' }, go, cancel));
    go.addEventListener('click', () => { if (sel.value !== '') moveTo(i, Number(sel.value)); else sel.focus(); });
    sel.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } if (e.key === 'Escape') cancel.click(); });
    cancel.addEventListener('click', () => { panel.remove(); box.querySelector('.move-to')?.focus(); });
    box.querySelector('.item-head').after(panel);
    sel.focus();
  };

  /** Drag by the ⠿ handle, with a mouse, a pen or a finger. */
  const startDrag = (e, from) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    const rows = [...wrap.querySelectorAll('.items > .item')];
    const me = rows[from];
    const grip = e.currentTarget;
    grip.setPointerCapture?.(e.pointerId);
    me.classList.add('dragging');
    let to = from;
    let scrollTimer = null;
    const mark = (y) => {
      to = from;
      let best = Infinity;
      rows.forEach((r, j) => {
        if (r.hidden) return;
        const b = r.getBoundingClientRect();
        const d = Math.abs(y - (b.top + b.height / 2));
        if (d < best) { best = d; to = j; }
      });
      rows.forEach((r, j) => { r.classList.toggle('drop-before', j === to && to < from); r.classList.toggle('drop-after', j === to && to > from); });
    };
    const onMove = (ev) => {
      mark(ev.clientY);
      clearInterval(scrollTimer);
      const edge = 80;
      if (ev.clientY < edge) scrollTimer = setInterval(() => { window.scrollBy(0, -18); mark(ev.clientY); }, 30);
      else if (ev.clientY > window.innerHeight - edge) scrollTimer = setInterval(() => { window.scrollBy(0, 18); mark(ev.clientY); }, 30);
    };
    const onUp = () => {
      clearInterval(scrollTimer);
      grip.removeEventListener('pointermove', onMove);
      grip.removeEventListener('pointerup', onUp);
      grip.removeEventListener('pointercancel', onUp);
      rows.forEach((r) => r.classList.remove('dragging', 'drop-before', 'drop-after'));
      moveTo(from, to);
    };
    grip.addEventListener('pointermove', onMove);
    grip.addEventListener('pointerup', onUp);
    grip.addEventListener('pointercancel', onUp);
  };

  const shiftOpen = (fn) => { const next = new Set([...open].map(fn).filter((x) => x >= 0)); open.clear(); next.forEach((x) => open.add(x)); };
  const move = (i, d) => {
    edit((dr) => { const a = getPath(dr, path); [a[i], a[i + d]] = [a[i + d], a[i]]; }, ctx.note);
    shiftOpen((x) => (x === i ? i + d : x === i + d ? i : x));
    draw();
    const btns = wrap.querySelectorAll('.item')[i + d]?.querySelectorAll('.item-head .icon-btn');
    (btns?.[d < 0 ? 0 : 1]?.disabled ? btns?.[d < 0 ? 1 : 0] : btns?.[d < 0 ? 0 : 1])?.focus();
  };
  const remove = (i) => {
    const old = JSON.parse(JSON.stringify(at(path)[i]));
    edit((dr) => getPath(dr, path).splice(i, 1), ctx.note, { quiet: true });
    shiftOpen((x) => (x === i ? -1 : x > i ? x - 1 : x));
    draw();
    toast('Deleted “' + itemTitle(old).slice(0, 50) + '”.', {
      action: 'Undo',
      onAction: () => { edit((dr) => getPath(dr, path).splice(i, 0, old), ctx.note, { quiet: true }); shiftOpen((x) => (x >= i ? x + 1 : x)); open.add(i); draw('[data-i="' + i + '"]'); },
    });
  };
  const add = () => {
    const arr = at(path) || [];
    const proto = arr.find((x) => x && typeof x === 'object');
    const cvSec = /^cv\.sections(\.\d+\.parts)*$/.test(path);
    const cvLine = /^cv\.sections\.\d+(\.parts\.\d+)*\.items$/.test(path);
    const fresh = cvSec ? newCvSection() : cvLine ? { text: '' } : proto ? emptyLike(proto) : { title: '', text: '' };
    if ('id' in fresh) fresh.id = slug(one) + '-' + Date.now().toString(36);
    if (Array.isArray(proto?.pinned)) fresh.pinned = [];
    const idx = topFirst ? 0 : arr.length;
    edit((dr) => { const a = getPath(dr, path) || []; a.splice(idx, 0, fresh); }, ctx.note);
    shiftOpen((x) => (topFirst ? x + 1 : x));
    open.add(idx);
    draw();
    wrap.querySelectorAll('.item')[idx]?.querySelector('.item-body input, .item-body textarea')?.focus();
  };
  draw();
  return wrap;
}
