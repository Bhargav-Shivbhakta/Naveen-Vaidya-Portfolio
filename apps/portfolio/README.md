# portfolio

The personal site of Prof. Naveen K. Vaidya (Home, About, Teaching, News, Contact), the DiMoLab research page and the website editor at `/admin/`.

- Build: Vite, plain JavaScript and CSS. `npm run build` writes a static site to `dist/`, served from GitHub Pages at `/Naveen-Vaidya-Portfolio/`.
- Data: `src/data/content.json` is the starting content. Supabase holds the live copy, drafts, History, messages and photos once it is connected. Until then the editor runs in demo mode and saves in the browser.
- Tests: `npm test` builds the site and runs Playwright with axe at 1440, 768 and 390 pixels wide.
- Writing: `npm run check:writing` checks every page against `docs/content/writing-rules.md`.

Read `CONTRACT.md` before you change anything, and `supabase/README.md` to connect Supabase.
