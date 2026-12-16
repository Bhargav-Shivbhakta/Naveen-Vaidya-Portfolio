# 0004. DiMoLab lives in the same site as the personal pages

- Status: accepted
- Date: 2026-12-15

## Context

The professor decided that DiMoLab is a section of his own website, with no content repeated between the two. He maintains both himself.

## Decision

- The DiMoLab pages live under `/dimolab/` in the same app (`apps/portfolio`), share one content file, one editor and one deploy.
- DiMoLab has its own header, footer and menu: Lab, Research, Publications, People, News and Join the lab.
- The separate `apps/lab-site` and the members only `apps/lab-app` are dropped, with no student logins.

## Consequences

- One place to edit, one place to sign in, one bill.
- Papers, grants and people are stored once and shown on both sites.
