# 0008. Host the live site on RohanCP at nvaidya.sdsu.edu

- Status: accepted
- Date: 2026-12-16
- Replaces: the GitHub Pages hosting part of 0003

## Context

Dr. Vaidya's current site lives in `public_html` on RohanCP, SDSU's web hosting (cPanel with Apache). He wants the code on GitHub, where he or an AI tool can change it, and the live site on SDSU's own address.

## Decision

- GitHub keeps the code, the rules and the checks. After every change to `main`, and every Monday, GitHub Actions builds the site for `https://nvaidya.sdsu.edu/` and puts it at one fixed link: Releases, tag `website`, file `nvaidya-website.zip`.
- He downloads that file and extracts it into `public_html` with cPanel File Manager.
- Supabase stays the place for content, messages and join requests, so editing in `/admin/` never needs an upload.
- `public/.htaccess` gives Apache the security headers, the 404 page, and redirects from the old site's pages.
- GitHub Pages stays available as a preview, off unless the repository variable `PUBLISH_TO_GITHUB_PAGES` is `true`.

## Consequences

- Code changes reach the live site only when he uploads, which keeps him in control of what goes live.
- `llms.txt`, `llms-full.txt` and the sitemap sit at the root of the address, where search engines and AI tools look for them. They refresh with each upload.
- RohanCP caches pages for up to 15 minutes.
