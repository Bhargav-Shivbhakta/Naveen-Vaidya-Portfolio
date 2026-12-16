// Messages from the contact form: list and read view.
import * as store from '../../lib/store.js';
import { h, when, toast, tabs } from '../ui.js';
import { app, loadMessages } from '../app.js';

export default {
  async render(view, { params }) {
    let current = params.id || null;
    let filter = 'all';
    await loadMessages();

    const draw = () => {
      const list = app.messages.filter((m) => filter === 'all' || (filter === 'unread' && !m.read));
      const unread = app.messages.filter((m) => !m.read).length;
      const msg = app.messages.find((m) => m.id === current);
      const listEl = h('ul', { class: 'rows', 'aria-label': 'Messages' },
        list.map((m) => h('li', null, h('button', {
          type: 'button', class: 'row-btn', 'aria-current': m.id === current ? 'true' : null,
          onclick: async () => { current = m.id; if (!m.read) await store.markMessageRead(m.id, true).catch(() => {}); m.read = true; draw(); document.getElementById('msg-subject')?.focus(); },
        }, h('span', { class: 'msg-item' + (m.read ? '' : ' unread') },
          h('span', { class: 'dot ' + (m.read ? '' : 'dot-red'), 'aria-hidden': 'true', style: { marginTop: '8px' } }),
          h('span', null, h('span', { class: 'topic' }, m.topic || 'Message'), h('span', { class: 'subj' }, m.subject || '(no subject)'),
            h('span', { class: 'meta' }, [m.name, m.org].filter(Boolean).join(', ') || m.email), m.read ? null : h('span', { class: 'sr-only' }, ', unread')),
          h('span', { class: 'meta' }, when(m.at)))))));

      let reader;
      if (msg) {
        const subject = 'Re: ' + (msg.subject || 'your message');
        const mailto = 'mailto:' + encodeURIComponent(msg.email || '') + '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent('\n\n' + (msg.name ? msg.name + ' wrote:\n' : '') + '> ' + String(msg.body || '').split('\n').join('\n> '));
        const fields = Object.entries(msg.fields || {}).filter(([, v]) => v);
        reader = h('section', { class: 'a-card a-pad', 'aria-labelledby': 'msg-subject' },
          h('div', { class: 'a-eyebrow', style: { color: 'var(--a-red)', fontWeight: 600 } }, msg.topic || 'Message'),
          h('h2', { id: 'msg-subject', class: 'a-h2-serif', tabindex: '-1' }, msg.subject || '(no subject)'),
          h('dl', { class: 'meta-list' },
            h('dt', null, 'From'), h('dd', null, msg.name || 'No name given'),
            msg.email ? [h('dt', null, 'Email'), h('dd', null, msg.email)] : null,
            msg.role ? [h('dt', null, 'Role'), h('dd', null, msg.role)] : null,
            msg.org ? [h('dt', null, 'Organization'), h('dd', null, msg.org)] : null,
            fields.map(([k, v]) => [h('dt', null, k), h('dd', null, String(v))]),
            h('dt', null, 'Sent'), h('dd', null, when(msg.at, true))),
          h('div', { class: 'msg-body' }, msg.body || ''),
          msg.sample ? h('p', { class: 'note note-warn' }, 'This is sample data, so you can see how a message looks. Real messages from your Contact page show here.') : null,
          h('div', { class: 'form-actions' },
            msg.email ? h('a', { class: 'btn btn-primary', href: mailto }, 'Reply by email') : null,
            h('button', { type: 'button', class: 'btn', onclick: async () => { await store.markMessageRead(msg.id, !msg.read); msg.read = !msg.read; draw(); } }, msg.read ? 'Mark as unread' : 'Mark as read'),
            h('button', { type: 'button', class: 'btn btn-danger', onclick: async () => {
              const copy = { ...msg };
              await store.deleteMessage(msg.id);
              app.messages = app.messages.filter((m) => m.id !== msg.id);
              current = null;
              draw();
              toast('Message deleted.', { action: 'Undo', onAction: async () => { await store.restoreMessage(copy); await loadMessages(); current = copy.id; draw(); } });
            } }, 'Delete')));
      } else {
        reader = h('section', { class: 'a-card a-pad' }, h('p', { class: 'a-muted', style: { margin: 0 } }, app.messages.length ? 'Pick a message to read it.' : 'No messages yet. When someone writes to you from your Contact page, it shows here.'));
      }

      view.replaceChildren(
        h('div', { class: 'a-head' }, h('div', null,
          h('h1', { class: 'a-h1' }, 'Messages'),
          h('p', { class: 'a-lede' }, 'From your contact form. ' + (unread ? (unread === 1 ? '1 message is' : unread + ' messages are') + ' unread.' : 'You have read them all.')))),
        tabs({ label: 'Show', value: filter, items: [{ value: 'all', label: 'All', id: 'mt-all', controls: 'msg-list' }, { value: 'unread', label: 'Unread', id: 'mt-unread', controls: 'msg-list' }], onchange: (v) => { filter = v; draw(); } }),
        h('div', { class: 'msg-layout' },
          h('div', { class: 'a-card', id: 'msg-list', role: 'tabpanel', 'aria-labelledby': 'mt-' + filter }, list.length ? listEl : h('p', { class: 'empty' }, 'Nothing here.')),
          reader));
    };
    if (current) {
      const m = app.messages.find((x) => x.id === current);
      if (m && !m.read) { await store.markMessageRead(m.id, true).catch(() => {}); m.read = true; }
    }
    draw();
  },
};
