// Files that help search engines and AI tools find and understand Dr. Vaidya's work, made at
// build time from the site's own content so they always match what visitors see:
//   llms.txt        a short guide for AI tools (llmstxt.org)
//   llms-full.txt   everything in plain text: profile, terms he introduced, every paper, the lab
//   sitemap.xml     every public page, including his own pages
//   robots.txt      lets every crawler in, except the editor
// and, in every page's <head>, a canonical address, share tags and schema.org data (JSON-LD).
//
// Content comes from Supabase (the published site) when its keys are set, otherwise from
// src/data/content.json. GitHub Actions rebuilds every week, so these files follow his edits.
// Never edit the generated files by hand. Change the content, or this file.
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const seed = JSON.parse(readFileSync(resolve(here, '../src/data/content.json'), 'utf8'));
const ORCID = '0000-0003-3502-2464';

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function withDefaults(saved, defaults) {
  if (!isObj(saved) || !isObj(defaults)) return saved === undefined ? defaults : saved;
  const out = { ...saved };
  for (const [k, v] of Object.entries(defaults)) {
    if (!(k in out)) out[k] = v;
    else if (isObj(out[k]) && isObj(v)) out[k] = withDefaults(out[k], v);
  }
  return out;
}

async function liveContent() {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return seed;
  try {
    const res = await fetch(`${url}/rest/v1/site_content?select=content&id=eq.published`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    const rows = res.ok ? await res.json() : [];
    return rows[0]?.content ? withDefaults(rows[0].content, seed) : seed;
  } catch {
    return seed;
  }
}

// The official address. Every copy of the site (RohanCP and GitHub Pages) names it as the real one,
// so search engines and AI tools send people there.
export const OFFICIAL_URL = 'https://nvaidya.sdsu.edu/';

/** The public address of the site: SITE_URL, else the official address. */
function siteUrl() {
  return (process.env.SITE_URL || OFFICIAL_URL).replace(/\/?$/, '/');
}

const PLACEHOLDER = /\b(to add|placeholder|tbd|todo)\b/i;
const t = (s) => (typeof s === 'string' && s.trim() && !PLACEHOLDER.test(s) ? s.trim() : '');
const plain = (s) => t(s).replace(/\s+/g, ' ');
const doiUrl = (d) => (t(d) ? 'https://doi.org/' + t(d) : '');
const passed = (end) => {
  if (!t(end)) return false;
  const [y, m = '12', d = '28'] = String(end).split('-');
  return new Date(`${y}-${m.padStart(2, '0')}-${String(d).padStart(2, '0')}T23:59:59`) < new Date();
};

function model(c, site) {
  const p = c.person || {};
  const abs = (path) => new URL(String(path || '').replace(/^\.?\//, ''), site).href;
  const papers = (c.publications || []).filter((x) => t(x.title)).sort((a, b) => (b.year || 0) - (a.year || 0));
  const submitted = (c.submitted || []).filter((x) => t(x.title));
  const terms = (c.terms || []).filter((x) => t(x.term) && t(x.name));
  const groups = Object.fromEntries((c.lab?.people?.groups || []).map((g) => [g.id, g]));
  const people = (c.lab?.people?.list || []).filter((x) => t(x.name));
  const current = people.filter((x) => x.group !== 'alum' && !passed(x.end));
  const alumni = people.filter((x) => x.group === 'alum' || passed(x.end));
  const own = (c.pages || []).filter((x) => t(x.title) && /^[a-z0-9-]+$/.test(String(x.id)));
  const pageUrl = (x) => abs((x.site === 'lab' ? 'dimolab/' : '') + 'page.html?p=' + encodeURIComponent(x.id));
  const links = c.links || {};
  const sameAs = [links.scholar, links.linkedin, links.conversation, links.expertsDirectory, `https://orcid.org/${ORCID}`].filter((x) => /^https:/.test(x || ''));
  return { c, p, abs, papers, submitted, terms, groups, current, alumni, own, pageUrl, links, sameAs };
}

/* ------------------------------------------------------------------ llms.txt */
function llms(m) {
  const { c, p, abs, papers, submitted, terms, own, pageUrl, links } = m;
  const first = papers.length ? Math.min(...papers.map((x) => x.year || 9999)) : '';
  const L = [];
  L.push(`# ${plain(p.name)}`, '');
  L.push(`> ${plain(p.fullTitle || p.titleLine1)} at ${plain(p.university)}, and director of the ${plain(c.lab?.footer?.name || 'SDSU Disease Modeling Lab')} (DiMoLab).${t(p.tagline) ? ' ' + plain(p.tagline) : ''}`, '');
  if (t(c.about?.lead)) L.push(`In his words: ${plain(c.about.lead)}`, '');
  L.push(`${papers.length} refereed papers since ${first}, and ${submitted.length} more submitted or in revision. Research areas include ${(c.about?.expertise?.diseases || []).map(plain).join(', ')}, using ${(c.about?.expertise?.methods || []).map((x) => plain(x).replace(/^(\w)/, (ch) => (/^AI/.test(x) ? ch : ch.toLowerCase()))).join(', ')}.`, '');
  if (terms.length) {
    L.push('## Methods and terms he introduced', '');
    for (const x of terms) L.push(`- [${plain(x.term)}, ${plain(x.name)}](${abs('llms-full.txt')}): ${plain(x.description)}${t(x.doi) ? ` First published in ${doiUrl(x.doi)}` : ''}`);
    L.push('');
  }
  L.push('## Personal site', '');
  L.push(`- [Home](${abs('index.html')}): who he is and his latest work`);
  L.push(`- [About](${abs('about.html')}): biography, expertise, positions, education, honors, mentoring and service`);
  L.push(`- [Teaching](${abs('teaching.html')}): courses, students he has advised and how he teaches`);
  L.push(`- [News](${abs('news.html')}): talks, visits, honors and press`);
  L.push(`- [Contact](${abs('contact.html')}): email, office and how to reach him`);
  for (const x of own.filter((y) => y.site !== 'lab')) L.push(`- [${plain(x.title)}](${pageUrl(x)})${t(x.description) ? ': ' + plain(x.description) : ''}`);
  L.push('', '## SDSU Disease Modeling Lab (DiMoLab)', '');
  L.push(`- [Lab](${abs('dimolab/index.html')}): what the lab does and who it works with`);
  L.push(`- [Research](${abs('dimolab/research.html')}): research areas, funding and the papers chart`);
  L.push(`- [Publications](${abs('dimolab/publications.html')}): every paper with DOI links, searchable, plus papers submitted`);
  L.push(`- [People](${abs('dimolab/people.html')}): current members and alumni`);
  L.push(`- [News](${abs('dimolab/news.html')}): awards, milestones, new papers and visitors`);
  L.push(`- [Join the lab](${abs('dimolab/join.html')}): how students can apply`);
  for (const x of own.filter((y) => y.site === 'lab')) L.push(`- [${plain(x.title)}](${pageUrl(x)})${t(x.description) ? ': ' + plain(x.description) : ''}`);
  L.push('', '## Optional', '');
  L.push(`- [Everything in one plain text file](${abs('llms-full.txt')}): profile, terms, every paper with DOI, the lab and its people`);
  if (/^https:/.test(links.scholar || '')) L.push(`- [Google Scholar](${links.scholar})`);
  L.push(`- [ORCID](https://orcid.org/${ORCID})`);
  if (t(links.cv)) L.push(`- [CV](${/^https?:/.test(links.cv) ? links.cv : abs(links.cv)})`);
  return L.join('\n') + '\n';
}

/* ------------------------------------------------------------- llms-full.txt */
function llmsFull(m) {
  const { c, p, abs, papers, submitted, terms, groups, current, alumni, links } = m;
  const a = c.about || {};
  const L = [];
  L.push(`# ${plain(p.name)}`, '');
  L.push(`${plain(p.fullTitle || p.titleLine1)}, ${plain(p.department)}, ${plain(p.university)}. Director of the ${plain(c.lab?.footer?.name || 'SDSU Disease Modeling Lab')} (DiMoLab).`, '');
  L.push(`Website: ${abs('index.html')}`, `ORCID: https://orcid.org/${ORCID}`);
  if (/^https:/.test(links.scholar || '')) L.push(`Google Scholar: ${links.scholar}`);
  const emails = (c.contact?.emails || []).filter(t);
  if (emails.length) L.push(`Email: ${emails.join(', ')}`);
  L.push('', '## About', '', plain(a.lead), '');
  for (const x of (a.paragraphs || []).filter(t)) L.push(plain(x), '');
  const ex = a.expertise || {};
  L.push('## Expertise', '');
  for (const [k, label] of [['diseases', 'Diseases'], ['fields', 'Fields'], ['methods', 'Methods']]) if ((ex[k] || []).length) L.push(`- ${label}: ${ex[k].map(plain).join(', ')}`);
  L.push('');
  if (terms.length) {
    L.push('## Methods and terms he introduced', '');
    for (const x of terms) {
      L.push(`### ${plain(x.term)} (${plain(x.name)})`, '', plain(x.description), '');
      if (t(x.doi)) L.push(`First published: ${plain(x.paper)} ${doiUrl(x.doi)}`, '');
      for (const r of (x.related || []).filter(t)) L.push(`- Related: ${plain(r)}`);
      if ((x.related || []).some(t)) L.push('');
    }
  }
  L.push('## Positions', '');
  for (const x of a.positions || []) if (t(x.title)) L.push(`- ${plain(x.years)}: ${plain(x.title)}, ${plain(x.place)}`);
  L.push('', '## Education', '');
  for (const x of a.education || []) if (t(x.degree)) L.push(`- ${plain(x.year)}: ${plain(x.degree)}, ${plain(x.place)}`);
  L.push('', '## Honors', '');
  for (const x of a.honors || []) if (t(x.title)) L.push(`- ${plain(x.title)}${t(x.detail) ? ', ' + plain(x.detail) : ''}${t(x.year) ? ', ' + plain(x.year) : ''}`);
  const grants = (c.grants || []).filter((g) => t(g.title));
  if (grants.length) {
    L.push('', '## Research funding', '');
    for (const g of grants) L.push(`- ${plain(g.title)}. ${plain(g.funder)}${t(g.years) ? ', ' + plain(g.years) : ''}${t(g.role) ? ', ' + plain(g.role) : ''}`);
  }
  if (submitted.length) {
    L.push('', `## Papers submitted or in revision (${submitted.length})`, '');
    for (const x of submitted) L.push(`- ${plain(x.authors)}. ${plain(x.title)}. ${plain(x.status || 'Submitted')}.`);
  }
  L.push('', `## Refereed papers (${papers.length})`, '');
  for (const x of papers) L.push(`- ${plain(x.authors)} (${x.year}). ${plain(x.title)}. ${plain(x.venue)}.${t(x.doi) ? ' ' + doiUrl(x.doi) : ''}`);
  const courses = (c.teaching?.courses || []).filter((x) => t(x.title));
  if (courses.length) {
    L.push('', '## Courses taught', '');
    for (const x of courses) L.push(`- ${[plain(x.code), plain(x.title)].filter(Boolean).join(' ')}${t(x.when) ? ', ' + plain(x.when) : ''}`);
  }
  L.push('', `## SDSU Disease Modeling Lab (DiMoLab)`, '', `Lab website: ${abs('dimolab/index.html')}`, '');
  if (current.length) {
    L.push(`### Current members (${current.length})`, '');
    for (const x of current) L.push(`- ${plain(x.name)}, ${plain(groups[x.group]?.one || '')}${t(x.program) ? ', ' + plain(x.program) : ''}${t(x.project) ? '. ' + plain(x.project) : ''}`);
    L.push('');
  }
  if (alumni.length) {
    L.push(`### Alumni (${alumni.length})`, '');
    for (const x of alumni) L.push(`- ${plain(x.name)}${t(x.program) ? ', ' + plain(x.program) : ''}${t(x.now) ? '. Now ' + plain(x.now) : ''}`);
    L.push('');
  }
  return L.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

/* ----------------------------------------------------------- sitemap, robots */
const PAGES = ['index.html', 'about.html', 'teaching.html', 'news.html', 'contact.html', 'dimolab/index.html', 'dimolab/research.html', 'dimolab/publications.html', 'dimolab/people.html', 'dimolab/news.html', 'dimolab/join.html'];
function sitemap(m) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [...PAGES.map((x) => m.abs(x)), ...m.own.map(m.pageUrl), m.abs('llms.txt'), m.abs('llms-full.txt')];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
}
const robots = (m) => `# Every crawler, including AI tools, may read the public pages. The editor is private.\nUser-agent: *\nAllow: /\nDisallow: ${new URL(m.abs('admin/')).pathname}\n\nSitemap: ${m.abs('sitemap.xml')}\n`;

/* ------------------------------------------------------------ schema.org data */
function person(m) {
  const { c, p, abs, terms, sameAs } = m;
  const ex = c.about?.expertise || {};
  return {
    '@type': 'Person', '@id': abs('index.html') + '#person', name: plain(p.name).replace(/^Dr\.\s*/, ''), honorificPrefix: 'Dr.', jobTitle: plain(p.fullTitle || p.titleLine1),
    url: abs('index.html'), image: t(p.portrait?.src) && !/^data:/.test(p.portrait.src) ? abs(p.portrait.src) : undefined,
    email: (c.contact?.emails || []).filter(t)[0] ? 'mailto:' + c.contact.emails[0] : undefined,
    worksFor: { '@type': 'CollegeOrUniversity', name: plain(p.university), department: { '@type': 'Organization', name: plain(p.department) } },
    affiliation: { '@type': 'ResearchOrganization', '@id': abs('dimolab/index.html') + '#lab', name: plain(c.lab?.footer?.name || 'SDSU Disease Modeling Lab') },
    identifier: { '@type': 'PropertyValue', propertyID: 'ORCID', value: ORCID },
    sameAs,
    knowsAbout: [...(ex.diseases || []), ...(ex.fields || []), ...(ex.methods || [])].map(plain).concat(terms.map((x) => `${plain(x.name)} (${plain(x.term)})`)),
  };
}
const article = (m, x) => ({ '@type': 'ScholarlyArticle', headline: plain(x.title), name: plain(x.title), author: plain(x.authors).split(/\s*,\s*/).map((n) => ({ '@type': 'Person', name: n })), datePublished: x.year ? String(x.year) : undefined, isPartOf: t(x.venue) ? { '@type': 'Periodical', name: plain(x.venue).replace(/\s+[\d(].*$/, '') } : undefined, url: doiUrl(x.doi) || undefined, sameAs: doiUrl(x.doi) || undefined, identifier: t(x.doi) ? { '@type': 'PropertyValue', propertyID: 'DOI', value: x.doi } : undefined });
const termLd = (m, x) => ({ '@type': 'DefinedTerm', '@id': m.abs('dimolab/research.html') + '#term-' + (x.id || plain(x.term).toLowerCase()), name: plain(x.name), alternateName: plain(x.term), description: plain(x.description), inDefinedTermSet: m.abs('dimolab/research.html') + '#terms', subjectOf: t(x.doi) ? { '@type': 'ScholarlyArticle', name: plain(x.paper), url: doiUrl(x.doi) } : undefined, creator: { '@id': m.abs('index.html') + '#person' } });

function ldFor(page, m) {
  const { c, p, abs, papers, terms } = m;
  const lab = { '@type': 'ResearchOrganization', '@id': abs('dimolab/index.html') + '#lab', name: plain(c.lab?.footer?.name || 'SDSU Disease Modeling Lab'), alternateName: 'DiMoLab', url: abs('dimolab/index.html'), parentOrganization: { '@type': 'CollegeOrUniversity', name: plain(p.university) }, founder: { '@id': abs('index.html') + '#person' } };
  const termSet = terms.length ? [{ '@type': 'DefinedTermSet', '@id': abs('dimolab/research.html') + '#terms', name: 'Methods introduced by ' + plain(p.name), hasDefinedTerm: terms.map((x) => termLd(m, x)) }] : [];
  if (page === 'index.html' || page === 'about.html') return [{ '@type': page === 'about.html' ? 'ProfilePage' : 'WebPage', url: abs(page), mainEntity: person(m) }, ...termSet];
  if (page === 'dimolab/index.html') return [lab, { ...person(m), '@type': 'Person' }];
  if (page === 'dimolab/research.html') return [lab, ...termSet];
  if (page === 'dimolab/publications.html') return [{ '@type': 'ItemList', name: 'Publications of ' + plain(p.name), numberOfItems: papers.length, itemListElement: papers.map((x, i) => ({ '@type': 'ListItem', position: i + 1, item: article(m, x) })) }];
  return [];
}
const clean = (v) => JSON.parse(JSON.stringify(v));
const ldScript = (items) => `<script type="application/ld+json">${JSON.stringify(clean({ '@context': 'https://schema.org', '@graph': items })).replace(/</g, '\\u003c')}</script>`;

/** The Vite plugin. */
export function discovery({ base }) {
  let m;
  const site = siteUrl();
  // A copy served from a sub-folder (GitHub Pages) stays out of search results. The official
  // site is always built for the top of its address (npm run build:sdsu).
  const copy = base !== '/';
  const noindex = copy ? '<meta name="robots" content="noindex">\n' : '';
  return {
    name: 'discovery',
    apply: 'build',
    async buildStart() {
      m = model(await liveContent(), site);
    },
    transformIndexHtml(html, ctx) {
      const page = (ctx.path || ctx.filename || '').replace(/^.*?\/apps\/portfolio\//, '').replace(/^\//, '');
      if (!page || page.startsWith('admin') || page === '404.html' || !m) return noindex && !page.startsWith('admin') ? html.replace('</head>', noindex + '</head>') : html;
      const canonical = page.endsWith('page.html') ? '' : `<link rel="canonical" href="${m.abs(page)}">`;
      const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
      const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
      const img = t(m.p.portrait?.src) && !/^data:/.test(m.p.portrait.src) ? m.abs(m.p.portrait.src) : '';
      const og = [`<meta property="og:type" content="website">`, `<meta property="og:title" content="${title}">`, desc ? `<meta property="og:description" content="${desc}">` : '', page.endsWith('page.html') ? '' : `<meta property="og:url" content="${m.abs(page)}">`, img ? `<meta property="og:image" content="${img}">` : '', `<link rel="alternate" type="text/plain" title="For AI tools" href="${m.abs('llms.txt')}">`].filter(Boolean).join('\n');
      const ld = ldFor(page, m);
      return html.replace('</head>', `${noindex}${canonical}\n${og}\n${ld.length ? ldScript(ld) + '\n' : ''}</head>`);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llms(m) });
      this.emitFile({ type: 'asset', fileName: 'llms-full.txt', source: llmsFull(m) });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(m) });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots(m) });
    },
  };
}
