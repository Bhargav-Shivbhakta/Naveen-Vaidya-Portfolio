# Build contract

Every agent working on this app follows this file. If something here is wrong, stop and report it instead of working around it.

## Stack

- Static multi page site built with Vite (`npm run build` gives `dist/`), served from GitHub Pages at `/Naveen-Vaidya-Portfolio/`. Never hard code that base path: use relative links (`about.html`, `../index.html`) or `import.meta.env.BASE_URL`.
- Plain JavaScript modules and CSS. No framework.
- Backend: Supabase (database, sign in, photo storage). Until its keys exist the app runs in **demo mode**: everything is saved in the browser with `localStorage`, and a small banner in the admin says so.
- Tests: Playwright and `@axe-core/playwright` in `tests/`.

## Design source of truth

The approved designs are in `/home/claude/fin/project/*.dc.html`, the canvas files of the design artifact. Read them for every word, size, color and spacing. They use a templating syntax (`{{ }}`, `<sc-if>`, `<sc-for>`, `<dc-import>`) and inline styles: translate them into real HTML and CSS classes. Do not copy that syntax.

- Portfolio pages: `Main.dc.html` (Home, layout 1), `HomeG.dc.html`, `HomeG5.dc.html`, `HomeG6.dc.html` (other layouts), `HeroCopy`, `HeroName`, `Glance`, `Stats`, `AboutProto`, `AboutBio`, `TeachingProto`, `NewsProto` (scope "me" only), `ContactProto`, `SiteHeader`, `SiteFooter`.
- DiMoLab: `LabResearch.dc.html` (also uses the publication list and funding table in `ResearchProto.dc.html`).
- Admin: `AdminLogin`, `AdminNav`, `AdminHome`, `AdminPage`, `AdminNews`, `AdminHistory`, `AdminPhone`, `AdminThemes`, `AdminPhoto`, `AdminDisplay`, `AdminCV`.
- Writing rules: `docs/content/writing-rules.md` in the repo. Follow them in every word you write.
- Long term plan (pins, list limits, moving university): `docs/content/long-term-plan.md`.

Rule: never invent facts. Use only text that is in the designs. Placeholders that are already in the designs (for example "Link to add", "Days and times to add") must not show on the public site: hide that item instead.

## Who owns what

| Area | Owner | Files |
| --- | --- | --- |
| Scaffold, contract, content read API | Lead | `package.json`, `vite.config.js`, `CONTRACT.md`, `src/lib/content.js` |
| Public site | Site agent | `*.html` at the root, `dimolab/`, `404.html`, `src/site/`, `src/styles/`, `src/data/content.json` |
| Admin | Admin agent | `admin/`, `src/admin/`, `src/lib/store.js`, `src/lib/writing-check.js`, `supabase/` |
| Tests | Verifier | `tests/`, `playwright.config.js` |

Do not edit files you do not own. If you need a change in someone else's file, write it under "Requests" at the end of your report.

## Content data

All public content lives in `src/data/content.json`, shaped exactly like this (the site agent fills in every value from the designs; the admin agent edits it):

```jsonc
{
  "version": 1,
  "settings": {
    "layout": "1",                 // "1" One screen, "G" Red poster, "5" Red photo left, "6" Light photo left
    "theme": "sdsu-classic",       // one of the 14 theme ids below
    "headingFont": "newsreader",   // newsreader | source-serif | fraunces | libre-baskerville | plex-sans
    "bodyFont": "plex-sans",       // plex-sans | inter | public-sans | source-sans
    "textSize": "standard",        // standard | large | larger
    "reduceMotion": false,
    "lists": { "homeLatest": 1, "highlights": 3, "press": 8, "talks": 6, "honors": 5, "courses": 15, "papersPerPage": 10 }
  },
  "person": { "name": "", "titleLine1": "", "titleLine2": "", "tagline": "", "university": "", "department": "", "college": "", "logo": "images/sdsu-logo.png", "logoReversed": "images/sdsu-logo-reversed.png", "portrait": { "src": "", "alt": "", "focus": "50% 50%" } },
  "contact": { "emails": [""], "phone": "", "office": "", "address": "", "mapUrl": "", "officeHours": "" },
  "links": { "scholar": "", "linkedin": "", "conversation": "", "expertsDirectory": "", "cv": "", "dept": "" },
  "home": {
    "sectionOrder": ["photo", "name", "dimo", "buttons", "research", "work", "latest", "numbers"],
    "hidden": [],
    "research": "", "selectedWork": { "title": "", "venue": "", "year": "", "href": "" },
    "dimoLine": "", "dimoSub": "",
    "buttons": [{ "label": "", "href": "" }],
    "stats": [{ "id": "papers", "value": "65+", "label": "refereed papers", "auto": true }]
  },
  "about": { "lead": "", "paragraphs": [""], "photo": { "src": "", "alt": "", "focus": "" }, "expertise": { "diseases": [], "fields": [], "methods": [] }, "positions": [{ "years": "", "title": "", "place": "" }], "education": [{ "year": "", "degree": "", "place": "" }], "honors": [{ "id": "", "title": "", "detail": "", "year": "", "pinned": [], "major": false }], "mentoring": [{ "name": "", "detail": "" }], "service": [{ "title": "", "detail": "" }], "outside": { "headline": "", "text": "", "video": { "href": "", "cover": "", "alt": "", "title": "", "credits": "" } }, "community": "" },
  "teaching": { "intro": "", "numbers": [{ "id": "", "value": "", "label": "", "sub": "" }], "courses": [{ "code": "", "title": "", "when": "" }], "notes": [""], "howITeach": { "lede": "", "cards": [{ "big": "", "title": "", "text": "", "foot": "", "chips": [] }] }, "panels": {} },
  "grants": [{ "years": "", "title": "", "shortTitle": "", "funder": "", "role": "", "amount": 0, "featured": true }],
  "grantsNote": "",
  "news": {
    "intro": "",
    "lead": { "source": "", "date": "", "title": "", "text": "", "img": "", "alt": "", "href": "" },
    "highlights": [{ "id": "", "kind": "", "date": "", "title": "", "text": "", "img": "", "alt": "", "tile": "", "pinned": false }],
    "press": [{ "id": "", "year": "", "outlet": "", "text": "", "href": "", "tone": "beige" }],
    "talksTotal": "70+", "talksNote": "",
    "talks": [{ "date": "", "kind": "", "venue": "" }]
  },
  "publications": [{ "year": 2026, "authors": "", "title": "", "venue": "", "theme": "hiv", "doi": "" }],
  "lab": { "hero": {}, "scale": [], "themes": [] }
}
```

Anything in a design that this shape cannot hold: add a field next to the closest one and note it in your report.

## Reading content (src/lib/content.js, owned by Lead)

```js
import { getContent } from '../lib/content.js';
const c = await getContent(); // published content: Supabase when configured, else demo copy in localStorage, else content.json
```

`getContent()` is the only way pages read data. Pages must render correctly from `content.json` alone.

## Store API (src/lib/store.js, owned by Admin agent)

```js
export async function signIn(method)            // 'google' | 'sdsu' | 'email'; demo mode signs in at once
export async function signOut()
export async function currentUser()              // { email, name } or null
export async function loadDraft()                // full content object (draft, else published)
export async function saveDraft(content, note)   // keeps a history entry
export async function publish(content, note)     // makes it live; writes localStorage key 'nv-published' in demo mode
export async function listHistory()              // [{ id, at, what, before, after, state }]
export async function undo(id)
export async function uploadPhoto(file)          // returns a URL; demo mode returns a data: URL, resized to 1600px max
export async function listMessages()             // contact form messages
export async function sendMessage(msg)           // used by the Contact page
export async function uploadDocument(file)       // a paper PDF; returns a URL (demo: data: URL up to 3 MB)
export async function sendJoinRequest(req, cv, rules) // used by dimolab/join.html; cv is a PDF File or null
export async function listJoinRequests()         // owner only, newest first
export async function updateJoinRequest(id, patch) // { read, status, notes }
export async function deleteJoinRequest(id)      // also removes the CV
export async function getCvUrl(req)              // short lived link to the CV
export const mode                                // 'demo' | 'supabase'
```

DiMoLab pages read everything from `content.lab` (header, footer, areas, home, research, publications, people, news, join). People move from current members to alumni when their `end` date passes, and paper and graduate stories are made from `publications` and `lab.people.list`, so nothing is counted by hand.

In demo mode the published copy lives in `localStorage['nv-published']`, so changes made in the admin show on the public pages in the same browser.

## Themes (14)

Ids and colors, in order: `sdsu-classic` (#FBFAF7, ink #16181D, accent #A6192E), `sdsu-red` (bg #A6192E, ink #FFFFFF), `warm-light` (#F7F2EA, #16181D, #A6192E), `clean-white` (#FFFFFF, #16181D, #A6192E), `midnight` (#12141A, #F2F0EA, #FF8FA3), `ocean` (#F4F8FA, #0F2230, #0B5F86), `forest` (#F5F7F2, #1B261C, #2F6B3A), `sandstone` (#F7F1E8, #2A211B, #9A4A1F), `slate` (#F3F4F6, #111827, #3B4A6B), `plum` (#FAF6F9, #241726, #6E2C68), `aztec-gold` (#FFFDF7, #16181D, #7A5C00), `newsprint` (#FFFFFF, #111111, #111111), `himalaya` (#F3F6F9, #14202B, #1F5AA6), `clinic` (#FFFFFF, #16181D, #00695C). Muted text in each theme must keep at least 4.5:1 contrast.

Themes are CSS custom properties on `<html data-theme="…">`. Layouts are `<html data-layout="1|G|5|6">`. Fonts are `data-heading-font` and `data-body-font`. Text size is `data-text-size`.

## Quality bar

- Responsive: 360px phones, 768px tablets, 1024px, 1440px and wider (content centered, max about 1280px). No sideways scrolling at any width.
- Accessible: WCAG 2.2 AA. Real headings in order, labels on every field, visible focus, alt text, 44px tap targets, works with keyboard only, respects `prefers-reduced-motion`.
- Text: body 18px, nothing under 16px, as in the designs.
- No console errors. No broken links. Every link opens the right page.
- Header stays fixed at the top while scrolling (except where the design says otherwise).
