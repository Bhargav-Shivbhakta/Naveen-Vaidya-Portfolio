# 0009. A working copy on GitHub Pages, and the official site on RohanCP

- Status: accepted
- Date: 2026-12-16
- Updates: the GitHub Pages part of 0008

## Context

Dr. Vaidya is unsure about working in GitHub. He wants to finish and edit the site somewhere he can see it, then put it on `nvaidya.sdsu.edu` himself, without touching code. CVs sent as files also added risk and work for little gain.

## Decision

- GitHub Pages publishes the site and the editor after every change to `main`, at `https://dimolab.github.io/Naveen-Vaidya-Portfolio/`. It can be turned off with the repository variable `PUBLISH_TO_GITHUB_PAGES` set to `false`.
- Both copies read and write the same Supabase project, so a published edit shows on both at once.
- Every copy names `https://nvaidya.sdsu.edu/` as the official address in its canonical links, sitemap and `llms.txt`. The GitHub copy also carries `noindex`, so search engines and AI tools send people to SDSU. The build for RohanCP is checked to carry no `noindex`.
- Each build writes `version.json` with its commit. The editor's Dashboard compares the newest download on GitHub with `version.json` on nvaidya.sdsu.edu, offers **Download website files**, and gives the three cPanel steps.
- Join the lab asks for a link to a CV instead of a file. Visitors cannot store any file.
- Both forms have rules in the browser (required fields, lengths, email format, number of links, a hidden field, one send per browser within a set time) on top of the database rules.

## Consequences

- Supabase needs both editor addresses in its Redirect URLs.
- The Content Security Policy allows `api.github.com` and `nvaidya.sdsu.edu` for the Dashboard check.
- Code changes still reach nvaidya.sdsu.edu only when he uploads, and the Dashboard tells him when that is due.
