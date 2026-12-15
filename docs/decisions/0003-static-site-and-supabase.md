# 0003. Static site on GitHub Pages with Supabase

- Status: accepted
- Date: 2026-12-14
- Replaces: 0001 for the portfolio and DiMoLab public site

## Context

The professor will maintain the site himself and wants the least effort possible. Bhargav asked for an option other than Firestore. The public pages are mostly read only; only the admin dashboard writes.

## Decision

- The public site is a static build (Vite, plain JavaScript and CSS) hosted on GitHub Pages now, with a custom domain later.
- Supabase holds content, history, contact messages and photos, with sign in by Google or an email link. Row Level Security lets the public read published content and send messages, and lets only the owner edit.
- Until Supabase keys exist, the site runs in demo mode: the admin saves to the browser only.

## Consequences

- No server to maintain. Hosting is free.
- Content is plain JSON in one table, easy to export or move.
- Supabase keys are added as GitHub Actions secrets; only the public anon key reaches the browser.
- The lab app (members only) is out of scope for now, as decided with the professor.
