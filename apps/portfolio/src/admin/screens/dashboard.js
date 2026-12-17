// Dashboard (AdminHome).
import * as store from '../../lib/store.js';
import { h, when } from '../ui.js';
import { app, publishParts, undoEntry } from '../app.js';
import { siteNumbers } from '../auto.js';
import { siteFilesCard } from '../site-files.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function changeRow(e, { onDone, showBefore = false } = {}) {
  const d = store.describeEntry(e);
  const pill = e.state === 'Live' ? 'pill-live' : e.state === 'Draft' ? 'pill-draft' : 'pill-undone';
  const action = e.state === 'Draft'
    ? h('button', { type: 'button', class: 'btn btn-sm', onclick: async () => { await publishParts(Object.keys(e.after || {}), e.what); onDone?.(); } }, 'Publish')
    : e.state === 'Live'
      ? h('button', { type: 'button', class: 'btn btn-sm', 'aria-label': 'Undo: ' + e.what, onclick: async () => { await undoEntry(e.id); onDone?.(); } }, 'Undo')
      : h('button', { type: 'button', class: 'btn btn-sm btn-undone', 'aria-label': 'Undone. Press to put back: ' + e.what, onclick: async () => { await undoEntry(e.id); onDone?.(); } }, 'Undone');
  return h('li', { class: 'change-row' },
    h('span', { class: 'when' }, when(e.at)),
    h('span', { class: 'what' }, e.what, showBefore && d.afterText ? h('span', { class: 'a-muted a-small', style: { display: 'block' } }, d.afterText) : null),
    h('span', null, h('span', { class: 'pill ' + pill }, e.state)),
    action);
}

// Three steps, always on the Dashboard, so the way of working is never more than one glance away.
function howItWorks() {
  let closed = false;
  try { closed = localStorage.getItem('nv-how-closed') === '1'; } catch { /* show it */ }
  const steps = [
    ['Pick a page', 'Choose it in the menu (on a phone, tap Menu at the top), then the part you want to change.'],
    ['Change it', 'Type, add a photo or move things. The live preview shows the result as you go, and your work is saved by itself.'],
    ['Publish', 'Press Publish changes when it looks right. Until then, visitors see the website as it was.'],
  ];
  const box = h('section', { class: 'a-card a-pad how', 'aria-labelledby': 'how-h' });
  const draw = () => {
    box.replaceChildren(
      h('div', { class: 'sec-head' }, h('h2', { id: 'how-h' }, 'How it works'),
        h('button', { type: 'button', class: 'btn-link', 'aria-expanded': String(!closed), onclick: () => { closed = !closed; try { localStorage.setItem('nv-how-closed', closed ? '1' : '0'); } catch { /* fine */ } draw(); } }, closed ? 'Show' : 'Hide')),
      closed ? null : h('ol', { class: 'how-steps' }, steps.map(([t, d], i) => h('li', null, h('span', { class: 'k', 'aria-hidden': 'true' }, String(i + 1)), h('span', null, h('strong', null, t), h('span', null, d))))),
      closed ? null : h('p', { class: 'a-small a-muted', style: { margin: '14px 0 0' } }, 'Made a mistake? Open ', h('a', { href: '#/history' }, 'History and undo'), ' and press Undo next to the change. Nothing is ever lost.'));
  };
  draw();
  return box;
}

export default {
  async render(view) {
    const draw = async () => {
      const now = new Date();
      const hr = now.getHours();
      const greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
      // Greet whoever signed in: by name when the account has one, by the professor's first name when it is his email, else no name.
      const u = app.user || {};
      const mine = (app.draft.contact?.emails || []).some((e) => String(e).toLowerCase() === String(u.email || '').toLowerCase());
      const named = u.name && !String(u.name).includes('@') ? String(u.name).split(' ')[0] : '';
      const first = named || (mine ? String(app.draft.person?.name || '').replace(/^(Dr|Prof)\.?\s+/i, '').split(' ')[0] : '');
      const hist = await store.listHistory();
      const msgs = app.messages.slice(0, 3);
      const sample = app.messages.some((m) => m.sample);

      view.replaceChildren(
        h('div', { class: 'a-head', style: { marginBottom: '36px' } },
          h('div', null,
            h('div', { class: 'a-eyebrow', style: { fontSize: '17px' } }, DAYS[now.getDay()] + ', ' + MONTHS[now.getMonth()] + ' ' + now.getDate()),
            h('h1', { class: 'a-h1', style: { fontSize: 'clamp(36px, 5vw, 52px)', margin: '6px 0 0' } }, greet + (first ? ', ' + first : ''))),
          h('a', { class: 'btn', href: '../index.html', target: '_blank', rel: 'noopener', style: { minHeight: '48px' } }, 'View your website', h('span', { class: 'sr-only' }, ' (opens in a new tab)'))),

        howItWorks(),

        h('h2', { style: { margin: '0 0 14px', fontSize: '18px', fontWeight: 600 } }, 'Add something new'),
        h('div', { class: 'quick' },
          [['News item', 'An award, visit or story', '#/news?new=1'],
            ['Talk', 'Date, kind of talk and venue', '#/page/news?section=talks&add=1'],
            ['Paper', 'Paste a DOI and it fills in', '#/publications?doi=1'],
            ['Photo', 'Resized for you', '#/photos?upload=1']].map(([t, d, href]) =>
            h('a', { href }, h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), h('span', { class: 't' }, h('span', { class: 'sr-only' }, 'Add a '), t), h('span', { class: 'd' }, d)))),

        h('div', { class: 'a-grid-2' },
          h('section', { class: 'a-card a-pad', 'aria-labelledby': 'dash-msgs' },
            h('div', { class: 'sec-head' }, h('h2', { id: 'dash-msgs' }, 'New messages'),
              h('span', { class: 'a-small a-muted' }, 'From your contact form.' + (sample ? ' Sample data' : ''))),
            msgs.length
              ? h('ul', { class: 'rows' }, msgs.map((m) => h('li', { style: { borderTop: 0 } },
                h('a', { class: 'msg-row', href: '#/messages?id=' + encodeURIComponent(m.id) },
                  h('span', { class: 'topic' }, m.topic || 'Message'),
                  h('span', null, h('span', { class: 'subj' }, (m.read ? '' : '• ') + (m.subject || '(no subject)')),
                    h('span', { class: 'from' }, [m.name, m.org].filter(Boolean).join(', '))),
                  h('span', { class: 'when' }, when(m.at))))))
              : h('p', { class: 'empty' }, 'No messages yet.'),
            h('a', { class: 'btn-link', href: '#/messages', style: { display: 'inline-flex', alignItems: 'center', marginTop: '8px' } }, 'All messages')),

          h('section', { class: 'a-card a-pad', 'aria-labelledby': 'dash-nums' },
            h('h2', { id: 'dash-nums', style: { margin: '0 0 6px', fontSize: '20px', fontWeight: 600 } }, 'Your site in numbers'),
            h('p', { class: 'a-small a-muted', style: { margin: '0 0 18px' } }, 'Counted from what is in this editor. A number you typed on a page, such as your talks total, stays as you typed it.'),
            h('div', { class: 'nums' }, siteNumbers(app.draft).map((n) => h('div', null, h('div', { class: 'v' }, n.v), h('div', { class: 'l' }, n.l))))),

          h('section', { class: 'a-card a-pad a-span', 'aria-labelledby': 'dash-changes' },
            h('div', { class: 'sec-head' }, h('h2', { id: 'dash-changes' }, 'Recent changes'),
              h('a', { href: '#/history', class: 'btn-link', style: { display: 'inline-flex', alignItems: 'center' } }, 'See full history')),
            hist.length
              ? h('ul', { class: 'rows' }, hist.slice(0, 5).map((e) => changeRow(e, { onDone: draw })))
              : h('p', { class: 'empty' }, 'No changes yet. Edit a page and it shows here, ready to publish or undo.')),

          siteFilesCard()));
    };
    view.refresh = draw;
    await draw();
  },
};
