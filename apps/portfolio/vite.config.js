import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { discovery, OFFICIAL_URL } from './tools/discovery.js';

// GitHub Pages serves the repo at /Naveen-Vaidya-Portfolio/. Set BASE=/ for a custom domain.
const base = process.env.BASE ?? '/Naveen-Vaidya-Portfolio/';

const pages = {
  home: 'index.html',
  about: 'about.html',
  teaching: 'teaching.html',
  news: 'news.html',
  contact: 'contact.html',
  labHome: 'dimolab/index.html',
  labResearch: 'dimolab/research.html',
  labPublications: 'dimolab/publications.html',
  labPeople: 'dimolab/people.html',
  labNews: 'dimolab/news.html',
  labJoin: 'dimolab/join.html',
  labCustom: 'dimolab/page.html',
  custom: 'page.html',
  admin: 'admin/index.html',
  notFound: '404.html',
};

// Content Security Policy for every page, added at build time. Scripts only from this site.
// To allow a new outside service, add its exact host here and say why in the pull request.
// See docs/security/README.md before changing this.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.crossref.org https://fonts.googleapis.com https://fonts.gstatic.com https://api.github.com https://nvaidya.sdsu.edu",
  "media-src 'self' https:",
  // Only the site's own pages may be framed: the editor's live preview. Outside embeds stay off.
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const securityHeaders = {
  name: 'security-meta',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
  ],
};

// Which version of the code this is. The editor compares it with the newest download on GitHub
// and with the version on nvaidya.sdsu.edu, so the professor knows when to upload a new folder.
const BUILD = {
  commit: (process.env.GITHUB_SHA || 'local').slice(0, 7),
  built: new Date().toISOString(),
  repo: process.env.GITHUB_REPOSITORY || 'DiMoLab/Naveen-Vaidya-Portfolio',
  official: OFFICIAL_URL,
};
const versionFile = {
  name: 'version-file',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ commit: BUILD.commit, built: BUILD.built }) + '\n' });
  },
};

export default defineConfig({
  base,
  plugins: [securityHeaders, discovery({ base }), versionFile],
  define: { __NV_BUILD__: JSON.stringify(BUILD) },
  // Multi page site: unknown paths are 404s, as on GitHub Pages, instead of falling back to index.html.
  appType: 'mpa',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, resolve(__dirname, v)])),
    },
  },
});
