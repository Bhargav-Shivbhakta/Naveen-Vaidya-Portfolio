# Dr. Naveen K. Vaidya: personal site, DiMoLab site and website editor

The websites of Dr. Naveen K. Vaidya, Professor of Mathematics and Statistics at San Diego State University, and of his SDSU Disease Modeling Lab (DiMoLab), with an editor where he changes everything himself.

| Part | Address | What it is |
| --- | --- | --- |
| Personal site | `/` | Home, About, Teaching, News, Contact |
| DiMoLab site | `/dimolab/` | Lab, Research, Publications, People, News, Join the lab |
| His own pages | `/page.html?p=…`, `/dimolab/page.html?p=…` | Pages he adds in the editor, built from blocks |
| Editor | `/admin/` | Every word, photo, link, list, section, block, page and theme |

**New here?** Read [START-HERE.md](START-HERE.md). It goes from a fresh copy to a live site, step by step, without writing code.

**Using an AI tool to change the site?** It must read [AGENTS.md](AGENTS.md) first. Claude, Copilot, Cursor and Gemini are pointed there by `CLAUDE.md`, `.github/copilot-instructions.md`, `.cursorrules` and `GEMINI.md`.

## How it works

- A static site, built with Vite from plain JavaScript and CSS, and hosted on RohanCP, SDSU's web hosting, at nvaidya.sdsu.edu. After every change GitHub builds a ready-to-upload folder, `nvaidya-website.zip`, under Releases.
- Supabase holds the live content, drafts, History, contact messages, join requests, CVs, photos and paper PDFs. Row Level Security lets visitors read the published site and send forms, and lets only the owner do anything else.
- Until the Supabase keys are added, the editor runs in demo mode and saves in the browser.
- GitHub Actions checks every change (repository rules, writing rules, database security rules and browser tests at three screen sizes) before it builds the folder.

## Folders

```
apps/portfolio/          The whole site and the editor
  src/                   Page scripts, styles, editor, content and shared code
  supabase/              Database schema, its security test and the setup guide
  tests/                 Browser tests and the rules and writing checks
docs/
  design/                Design rules for every page and the editor
  content/               Writing rules, content sources and what still needs confirming
  security/              How the site is protected, and what to do when something goes wrong
  decisions/             Why things are the way they are
AGENTS.md                Rules for AI tools and anyone changing the code
START-HERE.md            Setup and everyday use, for the owner
```

## Commands

Run these in `apps/portfolio`. You need Node.js 20 or newer.

```
npm ci                   # install, once
npm run dev              # the site at http://localhost:5173/Naveen-Vaidya-Portfolio/
npm run build            # the static site in dist/
npm test                 # browser and accessibility tests
npm run check:writing    # writing rules on every public page
npm run check:rules      # secrets, content shape, migrations and safeguards
```

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md). Report security problems as described in [SECURITY.md](SECURITY.md).
