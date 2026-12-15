import { defineConfig } from 'vite';
import { resolve } from 'node:path';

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
  admin: 'admin/index.html',
  notFound: '404.html',
};

export default defineConfig({
  base,
  // Multi page site: unknown paths are 404s, as on GitHub Pages, instead of falling back to index.html.
  appType: 'mpa',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, resolve(__dirname, v)])),
    },
  },
});
