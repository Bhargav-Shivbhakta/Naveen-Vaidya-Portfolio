# apps/portfolio

The personal site, the DiMoLab site under `dimolab/`, his own pages (`page.html`) and the editor under `admin/`, built as one static site.

Read [AGENTS.md](../../AGENTS.md) before changing anything. It maps every file, explains how content flows, and gives step by step recipes for common changes. To connect Supabase, follow [supabase/README.md](supabase/README.md).

```
npm ci && npm run dev    # local site
npm test                 # browser tests at 1440, 768 and 390 pixels
npm run check:writing    # writing rules
npm run check:rules      # repository rules
```
