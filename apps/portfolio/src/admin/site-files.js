// The Dashboard card for the website files: a ready-made folder for public_html on RohanCP.
// GitHub builds it after every change to the code (.github/workflows/deploy.yml, job website-download)
// and keeps it at one fixed link. This card offers that link and says whether nvaidya.sdsu.edu
// already has the newest version, by comparing version.json there with the newest download.
import { h } from './ui.js';

/* global __NV_BUILD__ */
const BUILD = typeof __NV_BUILD__ !== 'undefined' ? __NV_BUILD__ : { repo: 'DiMoLab/Naveen-Vaidya-Portfolio', official: 'https://nvaidya.sdsu.edu/' };
const REPO = /^[\w.-]+\/[\w.-]+$/.test(BUILD.repo || '') ? BUILD.repo : 'DiMoLab/Naveen-Vaidya-Portfolio';
const OFFICIAL = /^https:\/\/[\w.-]+\/$/.test(BUILD.official || '') ? BUILD.official : 'https://nvaidya.sdsu.edu/';

export const ZIP_URL = `https://github.com/${REPO}/releases/download/website/nvaidya-website.zip`;
const RELEASE_PAGE = `https://github.com/${REPO}/releases/tag/website`;
const RELEASE_API = `https://api.github.com/repos/${REPO}/releases/tags/website`;
const HOST = new URL(OFFICIAL).host;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function day(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

async function getJson(href) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(href, { cache: 'no-store', signal: ctrl.signal, credentials: 'omit' });
    if (r.status === 404) return { missing: true };
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let last = { at: 0, p: null };
/** What to say: { text, kind, ready }. kind is 'ok', 'new' or ''. Checked at most once a minute. */
export function siteFilesStatus() {
  if (!last.p || Date.now() - last.at > 60000) last = { at: Date.now(), p: check() };
  return last.p;
}

async function check() {
  const [release, live] = await Promise.all([getJson(RELEASE_API), getJson(OFFICIAL + 'version.json')]);
  if (!release) return { text: 'Could not check for a newer version just now. The download still works.', kind: '', ready: true };
  const asset = (release.assets || []).find((a) => a?.name === 'nvaidya-website.zip');
  if (release.missing || !asset) return { text: 'The first download is still being made. Check again in a few minutes.', kind: '', ready: false };
  const commit = (String(release.body || '').match(/commit ([0-9a-f]{7,40})/i) || [])[1] || '';
  const made = day(asset.updated_at || release.published_at);
  const liveCommit = live && !live.missing && /^[0-9a-f]{7,40}$/i.test(live.commit || '') ? live.commit : '';
  if (commit && liveCommit && commit.slice(0, 7) === liveCommit.slice(0, 7)) {
    return { text: `Your site at ${HOST} is up to date.`, kind: 'ok', ready: true };
  }
  if (commit && liveCommit) return { text: `A newer version is ready${made ? `, made on ${made}` : ''}. Upload it when you have a few minutes.`, kind: 'new', ready: true };
  return { text: made ? `The newest version was made on ${made}.` : 'The newest version is ready.', kind: '', ready: true };
}

export function siteFilesCard() {
  const status = h('p', { class: 'note', role: 'status', 'data-testid': 'site-files-status', style: { margin: '0 0 16px', background: 'var(--a-bg)', color: 'var(--a-ink)' } }, 'Checking for a newer version.');
  const btn = h('a', { class: 'btn btn-primary', href: ZIP_URL, download: 'nvaidya-website.zip', rel: 'noopener', style: { minHeight: '48px' } }, 'Download website files');
  const card = h('section', { class: 'a-card a-pad a-span', 'aria-labelledby': 'dash-files' },
    h('h2', { id: 'dash-files', style: { margin: '0 0 6px', fontSize: '20px', fontWeight: 600 } }, `Website files for ${HOST}`),
    h('p', { class: 'a-muted', style: { margin: '0 0 16px', maxWidth: '68ch' } },
      'Your words, photos and lists go live as soon as you press Publish. You only need this folder when the website itself changes, for example a new design or a fix.'),
    status,
    h('div', { class: 'form-actions', style: { margin: '0 0 18px' } }, btn,
      h('a', { class: 'btn-link', href: RELEASE_PAGE, target: '_blank', rel: 'noopener noreferrer', style: { display: 'inline-flex', alignItems: 'center' } }, 'Every version on GitHub')),
    h('ol', { class: 'site-steps', style: { margin: 0, paddingLeft: '22px', maxWidth: '68ch', lineHeight: 1.6 } },
      h('li', null, 'Press Download website files. You get one file, nvaidya-website.zip.'),
      h('li', null, 'In RohanCP, open File Manager, then the public_html folder, and press Upload. Choose that file.'),
      h('li', null, 'Back in public_html, select the file, press Extract and agree to replace the old files. Then delete the zip.')),
    h('p', { class: 'a-small a-muted', style: { margin: '14px 0 0' } }, 'The new version can take up to 15 minutes to show, because SDSU keeps a short copy of each page.'));

  siteFilesStatus().then((s) => {
    status.textContent = s.text;
    status.className = 'note' + (s.kind === 'new' ? ' note-warn' : '');
    if (s.kind) { status.style.background = ''; status.style.color = ''; }
    if (!s.ready) { btn.setAttribute('aria-disabled', 'true'); btn.removeAttribute('href'); }
  });
  return card;
}
