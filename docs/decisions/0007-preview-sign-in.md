# 0007. A simple sign in for the preview before Supabase

- Status: accepted
- Date: 2026-12-15

## Context

Bhargav wanted to show the professor the editor on GitHub Pages before Supabase exists.

## Decision

In demo mode only, the editor shows an email and password form with fixed preview details. With Supabase connected, it is replaced by sign in with an email link or Google, checked by the database.

## Consequences

- The preview details are public in the code and protect nothing. That is acceptable because demo edits stay in each visitor's own browser.
- They must never be reused for a real account.
