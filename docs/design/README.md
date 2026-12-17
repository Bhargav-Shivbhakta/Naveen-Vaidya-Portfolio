# Design rules

How the two websites and the editor look and behave, and the rules behind each choice. They were decided with Dr. Vaidya page by page in December 2026, on a design canvas (Bhargav has access to it). This file is now the reference: follow it for every change, and update it in the same pull request when a design decision changes.

## The idea in one paragraph

A calm, factual, university look that lets the work and the people speak. Paper white, near black ink and SDSU red. A serif for headings and a clean sans serif for text. Generous space, plain words and real photos. The personal site is about one person, in his own voice ("I"). DiMoLab is about a team ("we"), and its people should feel honored.

## Rules that apply everywhere

1. **No explanatory notes for visitors.** A professional site never says how it works ("updates by itself", "added automatically", "edit in the admin"). Help belongs in the editor.
2. **Everything is generalized.** Counts, groups, years and lists come from the data and read correctly for any number, including zero and one. An empty list or section hides itself, with no gap and no "nothing yet" text.
3. **No pill or chip filter buttons** on the public site. Filtering is done by search, a plain list or a dropdown. The area filter on Publications is the one exception still in place, and is up for review with the professor.
4. **People feel honored.** Big portrait cards with a real photo and their own research question. A person without a photo gets a calm card with initials, never a stock image.
5. **One signature motion per page at most**, and every motion respects "reduce motion", both the visitor's system setting and the professor's switch in Themes.
6. **Every visible thing is editable** in the editor, and every theme, layout, font and text size must look right.
7. **Facts only.** No invented numbers, months, quotes or claims. See [writing rules](../content/writing-rules.md).
8. **Accessible by default.** Text contrast of at least 4.5 to 1 in every theme, visible keyboard focus, real headings in order, alt text on every photo, nothing that works only on hover, and touch targets of at least 44 pixels.

## Colors and themes

The default theme is SDSU Classic. All colors are CSS variables in `apps/portfolio/src/styles/themes.css`. New code uses the variables, never raw colors, so every theme works.

| Variable | SDSU Classic | Used for |
| --- | --- | --- |
| `--bg` | `#FBFAF7` paper | Page background |
| `--ink` | `#16181D` | Headings and body text |
| `--accent` | `#A6192E` SDSU red | Links, buttons, highlights |
| `--soft` | `#3F444C` | Secondary text |
| `--muted` | `#4E535C` | Small notes |
| `--rule` | `#DEDAD1` | Lines between rows |
| `--line` | `#B9B4A8` | Stronger lines |
| `--surface` | `#F2F0EA` | Soft panels |
| `--card` | `#FFFFFF` | Cards |
| `--poster` | `#A6192E` | Red panels |

The professor can pick one of 14 themes in the editor (Themes). Each one passes the contrast check:

SDSU Classic, SDSU Red, Warm Light, Clean White, Midnight (dark), Ocean, Forest, Sandstone, Slate, Plum, Aztec Gold, Newsprint, Himalaya and Clinic.

The dark footer on DiMoLab pages stays dark in every theme on purpose.

## Type

- Headings: Newsreader by default. Other choices in Themes are Source Serif, Fraunces, Libre Baskerville and IBM Plex Sans.
- Text: IBM Plex Sans by default. Other choices are Inter, Public Sans and Source Sans.
- Text size in Themes: Standard, Large (112.5 percent) or Larger (125 percent). Sizes are set in `rem` where they should grow.
- Headings are regular weight, never bold. Sentence case for headings, buttons and labels. Lines of text stay under about 75 characters.

## Layout

- Content width up to 1,440 pixels, with side padding from 20 to 80 pixels (`--pad`). The header is 88 pixels high.
- Every page works from 360 pixels wide up, with no sideways scrolling. The tests check 1440, 768 and 390.
- Long pages have an "On this page" side menu that follows the reader and lists only the sections that are shown, in their order.
- Home has four layouts to choose from in Themes: One screen (the default), Red poster, Photo left with red, and Photo left, light.

## Personal site

| Page | Sections, top to bottom |
| --- | --- |
| Home | Portrait, name and title, DiMoLab line, buttons, and research line, selected work and latest news beside them, then the five figures in one row across the page. All on one screen. Blocks go below it |
| About | Introduction with photo, areas of expertise, positions and education (tabs), recognition with honors, mentoring and service (tabs), outside work with community |
| Teaching | Introduction, teaching in numbers (each number opens its own panel of students or courses), how I teach, research funding |
| News | Introduction, lead story, highlights, in the press, talks |
| Contact | Introduction, message form with topics, email and phone, find me online, visiting campus, university |

Sections can be hidden and reordered in the editor, and blocks added between them. The introduction always stays first.

## DiMoLab site

Menu: Lab, Research, Publications, People, News, then the professor's own lab pages, a link to Dr. Naveen K. Vaidya and a red Join the lab button. No dropdowns.

| Page | Sections, top to bottom |
| --- | --- |
| Lab | Group photo and mission, what we do (three cards with drawings), who guides us (director's note), who we work with (map of places and partner cards), lab life (photo tiles from News), join us |
| Research | Headline with one dot per paper chart and three figures (papers since the first year, papers submitted, grants), research areas, current projects (hidden until there is one), funding, work with us |
| Publications | Search, area filter, BibTeX export, Submitted or in revision, then every paper by year with Jump to year |
| People | Count and a wall of faces (hover shows the name, a click goes to the card), current members by group, where our alumni went, all alumni by year, who we work with closely, join the lab |
| News | Awards and honors with the honor roll, milestones, new papers, visitors and events, stay in touch. Show more after six stories |
| Join the lab | A form with its own rules: path, about you, interests as tick tiles, skills, why, a link to their work or CV, and consent |

Rules specific to DiMoLab:

- **Research areas** is one list of every disease and question in the papers, in groups. Each area shows how many papers it has and links to them on Publications. The count uses the same search as Publications, so the two always agree.
- **Papers submitted** on Research counts the Submitted list. When a paper is published it moves from Submitted to its year.
- **Lab numbers and grants live on Research**, not on the Lab page.
- **People move to alumni by themselves** when their end date passes. "Where our alumni went" shows those he marks.
- **N. K. Vaidya is bold** in author lists, and lab students are underlined.
- **No student emails** on public cards.

## Blocks and his own pages

The professor can add blocks to any page except Publications and Join the lab, and build his own pages from blocks under New pages in the editor. The kinds are Text, Photo and text, Cards, List, Numbers, Quote, Photo gallery, Buttons and Highlight panel.

- Blocks take the look of the page they sit on, and of the current theme.
- Empty parts of a block are left out. An empty block does not show at all.
- A block with a heading appears in the page's side menu.
- His own pages appear in that site's menu, before Contact on the personal site and after News on DiMoLab, unless he turns "Show in the menu" off.
- Do not add a block kind that duplicates an existing one. A new kind needs a real need, and follows the steps in [AGENTS.md](../../AGENTS.md).

## The editor

- One clear task per screen. The left menu mirrors the two sites.
- Each page screen lists its sections top to bottom with ↑, ↓ and Hide, and the fields of the chosen section beside it. Sections that cannot move show no arrows.
- Changes save as a draft. Preview shows the draft on the real site, page after page, with a bar to exit. Publish makes it live. History keeps every published change, with Undo.
- Writing check under every text field, using the same rules as the public pages.
- Deleting anything takes two presses, and History can bring it back.
- Plain words in every label and message. Errors say what happened and how to fix it.

## Checking a design change

Look at the page at 390 and 1440 pixels wide, in SDSU Classic and in Midnight, with Larger text and with reduce motion on, then run `npm test`.
