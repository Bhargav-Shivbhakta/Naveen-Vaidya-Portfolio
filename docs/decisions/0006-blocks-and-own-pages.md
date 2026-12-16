# 0006. Blocks on every page, and pages of his own

- Status: accepted
- Date: 2026-12-16

## Context

The professor wants a flexible site where he can add pages and parts of pages himself, without code.

## Decision

- Nine kinds of block (text, photo and text, cards, list, numbers, quote, photo gallery, buttons, highlight panel), defined once in `src/lib/blocks-def.js`.
- Blocks are stored in each page's `blocks` list and placed through the page's `sectionOrder`, so they move and hide like built-in sections.
- His own pages are stored in `content.pages` and drawn by `page.html` or `dimolab/page.html`, with the page id in the address. They join the menu of their site.
- Publications and Join the lab do not take blocks, because their layout is a tool.

## Consequences

- No new HTML file is needed for a new page, so he can add pages from the editor on a static host.
- Every block kind must work in every theme and on phones, which `tests/blocks.spec.js` checks.
