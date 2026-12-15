# Naveen K. Vaidya: portfolio, DiMoLab site and lab app

This repository holds three connected products for Prof. Naveen K. Vaidya, Department of Mathematics and Statistics, San Diego State University:

| Product   | What it is                                                                                         | Folder           |
| --------- | -------------------------------------------------------------------------------------------------- | ---------------- |
| Portfolio | His personal site: Home, About, Teaching, News, Contact, and the editor where he updates it all | `apps/portfolio` |
| Lab site  | The public site of the SDSU Disease Modeling Lab (DiMoLab). Its research page lives in the portfolio app for now | `apps/lab-site`  |
| Lab app   | The members only app: invites, messages, schedule and handbook                                      | `apps/lab-app`   |

The platform is built to be reused by other SDSU labs. Each lab’s data is kept separate.

New here? Read [START-HERE.md](START-HERE.md) first. It takes you from a fresh copy to a live site, step by step.

## Status

The portfolio and the website editor are built in `apps/portfolio` and run in demo mode until Supabase is connected. The DiMoLab research page is in the same app. The lab app is out of scope for now. See [docs/README.md](docs/README.md).

## Stack

- Vite, plain JavaScript and CSS: a static multi page site, hosted on GitHub Pages
- Supabase: database, sign in (Google or an email link), contact messages and photo storage, protected by Row Level Security
- Demo mode: until the Supabase keys exist, the editor saves everything in the browser
- Playwright and axe for tests, run by GitHub Actions on every pull request

Decisions are recorded in [docs/decisions](docs/decisions). [0003](docs/decisions/0003-static-site-and-supabase.md) replaces the earlier Next.js and Firebase plan.

## Repository layout

```
apps/
  portfolio/     Personal site, DiMoLab research page and the website editor (/admin/)
    supabase/    Database schema, security rules and the setup guide
    tests/       Playwright tests
  lab-site/      DiMoLab public site (later)
  lab-app/       Members only lab app (later)
packages/        Shared code for later apps
docs/
  design/        Design rules and links to the design canvas
  security/      Security guardrails and release checklist
  decisions/     Architecture decision records
  content/       Writing rules, content sources and the long term plan
```

## Run it on your computer

```
cd apps/portfolio
npm ci
npm run dev        # http://localhost:5173/Naveen-Vaidya-Portfolio/
npm run build      # static site in dist/
npm test           # Playwright tests against a production build
npm run check:writing
```

To connect Supabase, follow [apps/portfolio/supabase/README.md](apps/portfolio/supabase/README.md).

## Working on this repository

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Report security issues as described in [SECURITY.md](SECURITY.md).
