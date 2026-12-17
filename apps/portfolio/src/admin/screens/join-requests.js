// Join requests from the DiMoLab Join page: list, read view, CV download, status and reply.
import * as store from '../../lib/store.js';
import { h, when, toast, tabs } from '../ui.js';
import { app } from '../app.js';

const STATUS = [['new', 'New'], ['replied', 'Replied'], ['accepted', 'Accepted'], ['declined', 'Declined']];

export default {
  async render(view, { params }) {
    let current = params.id || null;
    let filter = 'all';
    let list = [];
    try { list = await store.listJoinRequests(); } catch (e) { toast(e.message || 'Could not load join requests.', { kind: 'err' }); }
    const paths = {}; (app.draft?.lab?.join?.form?.paths || []).forEach((p) => { paths[p.id] = p.label; });

    const draw = () => {
      const shown = list.filter((m) => filter === 'all' || (filter === 'unread' && !m.read) || m.path === filter);
      const unread = list.filter((m) => !m.read).length;
      const req = list.find((m) => m.id === current);
      const listEl = h('ul', { class: 'rows', 'aria-label': 'Join requests' },
        shown.map((m) => h('li', null, h('button', {
          type: 'button', class: 'row-btn', 'aria-current': m.id === current ? 'true' : null,
          onclick: async () => { current = m.id; if (!m.read) { await store.updateJoinRequest(m.id, { read: true }).catch(() => {}); m.read = true; } draw(); document.getElementById('jr-name')?.focus(); },
        }, h('span', { class: 'msg-item' + (m.read ? '' : ' unread') },
          h('span', { class: 'dot ' + (m.read ? '' : 'dot-red'), 'aria-hidden': 'true', style: { marginTop: '8px' } }),
          h('span', null, h('span', { class: 'topic' }, paths[m.path] || m.path), h('span', { class: 'subj' }, m.name),
            h('span', { class: 'meta' }, [m.major, (m.areas || []).join(', ')].filter(Boolean).join('. ')), m.read ? null : h('span', { class: 'sr-only' }, ', unread')),
          h('span', { class: 'meta' }, when(m.at)))))));

      let reader;
      if (req) {
        const first = String(req.name || '').split(/\s+/)[0];
        const mailto = 'mailto:' + encodeURIComponent(req.email) + '?subject=' + encodeURIComponent('Your request to join DiMoLab') + '&body=' + encodeURIComponent('Dear ' + first + ',\n\n');
        const cvBtn = req.cv_path ? h('button', { type: 'button', class: 'btn', onclick: async () => {
          try {
            const link = await store.getCvUrl(req);
            if (!link) throw new Error('The CV could not be found.');
            const a = h('a', { href: link, download: (req.name || 'cv').replace(/[^\w]+/g, '-') + '-cv.pdf', target: '_blank', rel: 'noopener' });
            document.body.append(a); a.click(); a.remove();
          } catch (e) { toast(e.message || 'Could not open the CV.', { kind: 'err' }); }
        } }, 'Download CV') : null;
        const row = (k, v) => (v ? [h('dt', null, k), h('dd', null, v)] : null);
        reader = h('section', { class: 'a-card a-pad', 'aria-labelledby': 'jr-name' },
          h('div', { class: 'a-eyebrow', style: { color: 'var(--a-red)', fontWeight: 600 } }, paths[req.path] || req.path),
          h('h2', { id: 'jr-name', class: 'a-h2-serif', tabindex: '-1' }, req.name),
          h('dl', { class: 'meta-list' },
            row('Email', req.email), row('Major or program', req.major), row('Where they are now', req.level), row('Master’s program', req.program),
            row('Hours each week', req.hours), row('Start', req.start), row('Research areas', (req.areas || []).join(', ')), row('Skills', (req.skills || []).join(', ')),
            row('Link', /^https:\/\//i.test(req.link || '') ? h('a', { href: req.link, target: '_blank', rel: 'noopener noreferrer' }, req.link) : req.link), row('CV', req.cv_path ? 'Attached' : ''), row('Sent', when(req.at, true))),
          h('div', { class: 'msg-body' }, req.why || ''),
          h('div', { class: 'f', style: { maxWidth: '320px', marginTop: '18px' } },
            h('label', { class: 'f-label', for: 'jr-status' }, 'Status'),
            (() => { const sel = h('select', { id: 'jr-status', class: 'input' }, STATUS.map(([v, l]) => h('option', { value: v }, l))); sel.value = req.status || 'new'; sel.addEventListener('change', async () => { await store.updateJoinRequest(req.id, { status: sel.value }); req.status = sel.value; toast('Status saved.'); draw(); }); return sel; })()),
          h('div', { class: 'form-actions' },
            h('a', { class: 'btn btn-primary', href: mailto }, 'Reply by email'), cvBtn,
            h('button', { type: 'button', class: 'btn', onclick: async () => { await store.updateJoinRequest(req.id, { read: !req.read }); req.read = !req.read; draw(); } }, req.read ? 'Mark as unread' : 'Mark as read'),
            h('button', { type: 'button', class: 'btn btn-danger', onclick: async () => {
              if (!confirmDelete(req)) return;
              await store.deleteJoinRequest(req.id);
              list = list.filter((m) => m.id !== req.id); current = null; draw();
              toast('Request and CV deleted.');
            } }, 'Delete')));
      } else {
        reader = h('section', { class: 'a-card a-pad' }, h('p', { class: 'a-muted', style: { margin: 0 } }, list.length ? 'Pick a request to read it.' : 'No requests yet. When a student sends the Join the lab form, it shows here with their CV.'));
      }

      view.replaceChildren(
        h('div', { class: 'a-head' }, h('div', null,
          h('div', { class: 'a-eyebrow' }, 'DiMoLab'),
          h('h1', { class: 'a-h1' }, 'Join requests'),
          h('p', { class: 'a-lede' }, 'From the Join the lab form. ' + (unread ? (unread === 1 ? '1 request is' : unread + ' requests are') + ' unread.' : 'You have read them all.'))),
          h('div', { class: 'a-head-actions' }, h('a', { class: 'btn', href: '#/page/lab-join' }, 'Edit the form'))),
        tabs({ label: 'Show', value: filter, items: [['all', 'All'], ['unread', 'Unread'], ...Object.entries(paths)].map(([v, l]) => ({ value: v, label: l, id: 'jt-' + v, controls: 'jr-list' })), onchange: (v) => { filter = v; draw(); } }),
        h('div', { class: 'msg-layout' },
          h('div', { class: 'a-card', id: 'jr-list', role: 'tabpanel', 'aria-labelledby': 'jt-' + filter }, shown.length ? listEl : h('p', { class: 'empty' }, 'Nothing here.')),
          reader));
    };
    draw();
  },
};

// Deleting also removes the CV for good, so ask first. Uses a native dialog so it works with the keyboard and screen readers.
function confirmDelete(req) {
  return window.confirm('Delete the request from ' + req.name + ' and their CV? This cannot be undone.');
}
