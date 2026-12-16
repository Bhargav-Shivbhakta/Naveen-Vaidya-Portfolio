# 0005. Saved content carries a version, and old copies are upgraded when read

- Status: accepted
- Date: 2026-12-16

## Context

After go-live, the professor's content lives in Supabase, while code keeps changing. A code change that renamed a field or added a section could blank part of a page, or lose his words, because his saved copy is older than the code.

## Decision

- `content.json` has a `version`. Every saved copy passes through `prepareContent()` in `src/lib/content.js` before use.
- First, `MIGRATIONS` turn an old version into the next, one step at a time. Then any field the saved copy lacks is filled from `content.json`. Saved values always win, and lists are never merged.
- Version 2 replaced the Research area blocks with one list and removed How we work and How we model. Version 3 replaced "diseases modeled" with papers submitted.

## Consequences

- Adding a field needs no migration. Renaming, moving or removing one always does.
- `npm run check:rules` fails if `version` is raised without a matching migration, and `tests/upgrade.spec.js` checks that old copies still draw complete pages.
