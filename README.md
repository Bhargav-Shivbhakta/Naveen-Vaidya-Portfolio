# Naveen K. Vaidya: portfolio, DiMoLab site and lab app

This repository holds three connected products for Prof. Naveen K. Vaidya, Department of Mathematics and Statistics, San Diego State University:

| Product   | What it is                                                                                                                 | Folder           |
| --------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Portfolio | His personal site (nvaidya.sdsu.edu): Home, About, Research, Publications, News and Talks, Teaching, Contact               | `apps/portfolio` |
| Lab site  | The public site of the SDSU Disease Modeling Lab (DiMoLab)                                                                 | `apps/lab-site`  |
| Lab app   | The members-only app: invites, messages, schedule, handbook, and the editor where the professor updates all public content | `apps/lab-app`   |

The platform is built to be reused by other SDSU labs. Each lab's data is kept separate.

## Status

Design phase. Page designs are being finalized before any code is written. See [docs/README.md](docs/README.md).

## Stack

- Next.js on Firebase App Hosting
- Firebase Authentication (invite-only accounts)
- Cloud Firestore, Cloud Storage and Cloud Functions

Decisions are recorded in [docs/decisions](docs/decisions).

## Repository layout

```
apps/
  portfolio/     Personal site
  lab-site/      DiMoLab public site
  lab-app/       Members-only lab app
packages/
  ui/            Shared components (header, footer, buttons, type and colour tokens)
  content/       Shared content model and seed data (CV, publications, people)
firebase/        Security rules, indexes and emulator config
docs/
  design/        Design rules and links to the design canvas
  security/      Security guardrails and release checklist
  decisions/     Architecture decision records
  content/       Content sources and what still needs confirming
```

## Working on this repository

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Report security issues as described in [SECURITY.md](SECURITY.md).
