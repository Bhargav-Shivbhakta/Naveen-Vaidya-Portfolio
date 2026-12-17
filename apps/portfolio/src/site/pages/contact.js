// Contact: details, profile tiles, visiting campus, and the message form.
import '../../styles/contact.css';
import { arrange } from '../blocks.js';
import { boot, esc, url, isExternal, shown } from '../common.js';
import { HONEYPOT, isBot, linkCount, EMAIL, waitLeft, markSent, waitWords, clampNum } from '../form-guard.js';

// store.js belongs to the admin agent. Load it only if it exists so this page builds either way.
const storeModules = import.meta.glob('../../lib/store.js');

const TILE_ICONS = {
  scholar: '<path d="M2 9 L12 4 L22 9 L12 14 Z"></path><path d="M6 11 V16 C6 17.5 9 19 12 19 C15 19 18 17.5 18 16 V11"></path>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"></rect><path d="M8 10 V17 M8 7 V7.01 M12 17 V13 C12 11 16 11 16 13 V17 M12 10 V17"></path>',
  pen: '<path d="M4 20 L8 19 L19 8 L16 5 L5 16 Z"></path><path d="M14 7 L17 10"></path>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5 11 C5 15 8 17.5 12 17.5 C16 17.5 19 15 19 11 M12 17.5 V21"></path>',
  flask: '<path d="M9 3 V9 L4 19 C3.4 20.2 4.2 21 5.5 21 H18.5 C19.8 21 20.6 20.2 20 19 L15 9 V3"></path><path d="M8 3 H16 M7 15 H17"></path>',
  doc: '<path d="M6 3 H14 L19 8 V21 H6 Z"></path><path d="M14 3 V8 H19 M9 13 H16 M9 17 H14"></path>',
};

// Topic specific fields, as in the design.
const EXTRA = {
  student: { title: 'About your plans', fields: [
    { k: 'program', label: 'Program you are interested in', type: 'select', options: ['Undergraduate research', 'Master’s', 'PhD', 'Postdoctoral position'] },
    { k: 'start', label: 'When would you start?', placeholder: 'e.g. Fall 2027' },
    { k: 'interests', label: 'Research interests', placeholder: 'e.g. HIV modeling, dengue and climate, machine learning', wide: true },
    { k: 'cv', label: 'Link to your CV or website', type: 'url', placeholder: 'https://', wide: true },
  ] },
  collab: { title: 'About the collaboration', fields: [
    { k: 'area', label: 'Disease or area', placeholder: 'e.g. malaria in South Asia' },
    { k: 'bring', label: 'What you can bring', type: 'select', options: ['Data', 'Experiments or clinical work', 'Modeling or methods', 'Funding or a grant proposal'] },
  ] },
  talk: { title: 'About the event', fields: [
    { k: 'event', label: 'Event name', wide: true },
    { k: 'date', label: 'Date', type: 'date' },
    { k: 'format', label: 'Format', type: 'select', options: ['In person', 'Online', 'Hybrid'] },
    { k: 'place', label: 'City and venue', wide: true },
  ] },
  media: { title: 'About the story', fields: [
    { k: 'outlet', label: 'News outlet' },
    { k: 'deadline', label: 'Your deadline', type: 'date' },
  ] },
  current: { title: '', fields: [
    { k: 'course', label: 'Course', placeholder: 'e.g. MATH 150' },
    { k: 'redid', label: 'Red ID', placeholder: 'Optional', inputmode: 'numeric' },
  ] },
};

const REQ = '<span class="req" aria-hidden="true">*</span>';

function field(f, prefix) {
  const id = `${prefix}-${f.k}`;
  const ph = f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : '';
  const control = f.type === 'select'
    ? `<select id="${id}" name="${f.k}"><option value="">Choose one</option>${f.options.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`
    : `<input id="${id}" name="${f.k}" type="${f.type || 'text'}" maxlength="${f.type === 'url' ? 300 : 200}"${ph}${f.inputmode ? ` inputmode="${f.inputmode}"` : ''}>`;
  return `<div class="fld${f.wide ? ' wide' : ''}"><label for="${id}">${esc(f.label)}</label>${control}</div>`;
}

// The message rules, from Contact, Message rules in the editor.
function rules(c) {
  const r = c.contact?.page?.form || {};
  const max = clampNum(r.maxChars, 100, 5000, 2000);
  return { min: Math.min(clampNum(r.minChars, 1, 1000, 20), max), max, links: clampNum(r.maxLinks, 1, 50, 3), wait: clampNum(r.minutesBetween, 1, 1440, 2) * 60000 };
}

function render(c) {
  const ct = c.contact || {}, pg = ct.page || {}, l = c.links || {}, p = c.person || {};
  const R = rules(c);
  const email = (ct.emails || [])[0];
  const dl = [
    email && ['Email', `<a href="mailto:${esc(email)}">${esc(email)}</a>`],
    ct.phone && ['Phone', `<a href="tel:${esc(ct.phoneHref || ct.phone)}">${esc(ct.phone)}</a>`],
    ct.office && ['Office', `${esc(ct.office)}, ${esc(p.university)}${ct.address ? `<br><span class="m">${esc(ct.address)}</span>` : ''}`],
    shown(ct.officeHours) && ['Office hours', esc(ct.officeHours)],
  ].filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const tiles = (pg.tiles || []).map((t) => {
    const h = l[t.link] || t.href; if (!h) return '';
    const ext = isExternal(h);
    return `<a class="tile" href="${esc(ext ? h : url(h))}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="ti" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${TILE_ICONS[t.icon] || ''}</svg></span><span><span class="tl">${esc(t.label)}</span><span class="ts">${esc(t.sub)}${ext ? '<span class="sr-only"> (opens in a new tab)</span>' : ''}</span></span></a>`;
  }).join('');
  const topics = (pg.topics || []).map((t) => `<label class="topic"><input type="radio" name="topic" value="${esc(t.id)}" aria-describedby="err-topic"><span class="rd" aria-hidden="true"></span><span><span class="tl">${esc(t.label)}</span><span class="ts">${esc(t.hint)}</span></span></label>`).join('');
  const extras = Object.entries(EXTRA).map(([k, g]) => `<div class="extra fade" data-topic="${k}" hidden>${g.title ? `<div class="ex-h">${esc(g.title)}</div>` : ''}<div class="fgrid">${g.fields.map((f) => field(f, 'x')).join('')}</div></div>`).join('');

  // The left column follows the editor's order and Hide switches. Blocks go below the form.
  const leftSecs = {
    details: `<dl class="c-dl">${dl}</dl>`,
    online: tiles ? `<h2 class="c-h">${esc(pg.onlineHeading)}</h2><div class="tiles">${tiles}</div>` : '',
    visiting: pg.visiting ? `<h2 class="c-h">${esc(pg.visitingHeading)}</h2><p class="c-visit">${esc(pg.visiting)}</p>${ct.mapUrl ? `<a class="text-link dir" href="${esc(url(ct.mapUrl))}" target="_blank" rel="noopener">${esc(pg.directionsLabel || 'Get directions')}<span class="sr-only"> (opens in a new tab)</span></a>` : ''}` : '',
    university: `<div class="c-logo"><img src="${esc(url(p.logo))}" alt="${esc(p.university)}" width="176" height="44"><span>${esc(p.department)}<br>${esc(p.college)}</span></div>`,
  };
  const left = arrange({ ...pg, blocks: [] }, leftSecs, { sec: 'blk-sec', h2: 'section-title' }).html;
  const below = arrange({ ...pg, sectionOrder: (pg.sectionOrder || []).filter((id) => !(id in leftSecs)) }, {}, { sec: 'blk-sec', h2: 'section-title' }).html;
  return `<div class="wrap contact-grid">
<div class="c-head"><h1 class="page-title">${esc(pg.title)}</h1>
<p class="c-intro">${esc(pg.intro)}</p></div>
<div class="c-details">
${left}
</div>
<div class="c-form-card">
<div class="sent fade" role="status" tabindex="-1" hidden><div class="tick" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 L10 17 L19 7"></path></svg></div>
<h2>Message sent</h2><p class="sent-text"></p><button type="button" class="btn btn-outline again">Send another message</button></div>
<form class="c-form" novalidate>
<h2 class="sr-only">Send a message</h2>
<fieldset class="topics-fs"><legend>What is this about? ${REQ}<span class="sr-only"> (required)</span></legend>
<div class="topics">${topics}</div><p class="err" id="err-topic" hidden>Choose what your message is about.</p></fieldset>
<div class="fgrid">
<div class="fld"><label for="f-name">Full name ${REQ}</label><input id="f-name" name="name" type="text" autocomplete="name" maxlength="120" required aria-describedby="err-name"><span class="err" id="err-name" hidden>Enter your name.</span></div>
<div class="fld"><label for="f-email">Email ${REQ}</label><input id="f-email" name="email" type="email" autocomplete="email" maxlength="200" spellcheck="false" required aria-describedby="err-email"><span class="err" id="err-email" hidden>Enter an email address like name@university.edu.</span></div>
<div class="fld"><label for="f-org">University or organization</label><input id="f-org" name="org" type="text" autocomplete="organization" maxlength="200"></div>
<div class="fld"><label for="f-role">Your role</label><input id="f-role" name="role" type="text" maxlength="120" placeholder="e.g. Undergraduate, Professor, Reporter"></div>
</div>
${extras}
<div class="fstack">
<div class="fld"><label for="f-subject">Subject ${REQ}</label><input id="f-subject" name="subject" type="text" maxlength="200" required aria-describedby="err-subject"><span class="err" id="err-subject" hidden>Add a short subject.</span></div>
<div class="fld"><label for="f-message" class="lab-row"><span>Message ${REQ}</span><span class="count" aria-hidden="true"><span class="n">0</span> / ${R.max}</span></label><textarea id="f-message" name="message" rows="7" maxlength="${R.max}" required aria-describedby="err-message"></textarea><span class="err" id="err-message" hidden>Please write a little more so I can give you a proper reply.</span></div>
<label class="agree"><input type="checkbox" name="agree" aria-describedby="err-agree" required><span>I agree that my details are used only to reply to this message. ${REQ}</span></label>
<span class="err" id="err-agree" hidden>Please tick the box so I can keep your message.</span>
</div>
${HONEYPOT}
<p class="err send-err" role="alert" hidden></p>
<div class="f-foot"><span class="m">${REQ} Required</span><button type="submit" class="btn btn-primary send">Send message</button></div>
</form>
</div>
</div>${below ? `<div class="wrap c-blocks">${below}</div>` : ''}`;
}

async function deliver(msg) {
  const load = storeModules['../../lib/store.js'];
  let store = null;
  if (load) { try { store = await load(); } catch { store = null; } }
  if (store && typeof store.sendMessage === 'function') { await store.sendMessage(msg); return; }
  const list = JSON.parse(localStorage.getItem('nv-messages') || '[]');
  list.push({ ...msg, at: new Date().toISOString() });
  localStorage.setItem('nv-messages', JSON.stringify(list));
}

function wire(c, root) {
  const form = root.querySelector('.c-form');
  const sent = root.querySelector('.sent');
  const topics = c.contact?.page?.topics || [];
  const R = rules(c);
  const msgErr = root.querySelector('#err-message');
  const shortMsg = msgErr.textContent;
  const show = (id, on) => { const el = root.querySelector('#' + id); el.hidden = !on; };
  const mark = (input, bad) => { input.setAttribute('aria-invalid', String(bad)); };
  const count = root.querySelector('.count .n');
  const msgEl = form.elements.message;
  msgEl.addEventListener('input', () => { count.textContent = msgEl.value.length; });

  form.addEventListener('change', (e) => {
    if (e.target.name === 'topic') {
      root.querySelectorAll('.extra').forEach((x) => { x.hidden = x.dataset.topic !== e.target.value; });
      show('err-topic', false);
    }
    if (e.target.name === 'agree') show('err-agree', false);
  });
  ['name', 'email', 'subject', 'message'].forEach((k) => form.elements[k].addEventListener('input', () => { show('err-' + k, false); mark(form.elements[k], false); }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (k) => (form.elements[k]?.value || '').trim();
    const topic = form.querySelector('input[name="topic"]:checked')?.value || '';
    const body = v('message');
    const tooManyLinks = linkCount(body + ' ' + v('subject')) > R.links;
    msgErr.textContent = body.length >= R.min && tooManyLinks ? (R.links === 1 ? 'Please keep it to one web link.' : `Please keep it to ${R.links} web links or fewer.`) : shortMsg;
    const errs = { topic: !topic, name: v('name').length < 2, email: !EMAIL.test(v('email')), subject: !v('subject'), message: body.length < R.min || tooManyLinks, agree: !form.elements.agree.checked };
    Object.entries(errs).forEach(([k, bad]) => { show('err-' + k, bad); if (k !== 'topic' && form.elements[k]) mark(form.elements[k], bad); });
    const first = Object.keys(errs).find((k) => errs[k]);
    if (first) {
      (first === 'topic' ? form.querySelector('input[name="topic"]') : form.elements[first]).focus();
      return;
    }
    const t = topics.find((x) => x.id === topic) || {};
    const fields = {};
    root.querySelectorAll(`.extra[data-topic="${topic}"] [name]`).forEach((el) => { if (el.value.trim()) fields[el.closest('.fld').querySelector('label').textContent.trim()] = el.value.trim(); });
    const btn = form.querySelector('.send');
    const sendErr = form.querySelector('.send-err'); sendErr.hidden = true;
    const firstName = v('name').split(/\s+/)[0] || 'you';
    const done = () => {
      sent.querySelector('.sent-text').textContent = `Thank you, ${firstName}. Your message about ${t.about || 'your question'} has been sent, and the reply will come to ${v('email')}.`;
      form.hidden = true; sent.hidden = false; sent.focus();
    };
    if (isBot(form)) { done(); return; } // a program filled the hidden field
    const wait = waitLeft('contact', R.wait);
    if (wait) {
      sendErr.textContent = `You sent a message a moment ago. Please wait ${waitWords(wait)} before you send another.`;
      sendErr.hidden = false; return;
    }
    btn.disabled = true;
    try {
      await deliver({ topic: t.label || topic, name: v('name'), email: v('email'), org: v('org'), role: v('role'), fields, subject: v('subject'), body: v('message') });
    } catch (err) {
      sendErr.textContent = err?.message || 'Your message could not be sent. Please email me instead.';
      sendErr.hidden = false; btn.disabled = false; return;
    }
    btn.disabled = false;
    markSent('contact');
    done();
  });

  root.querySelector('.again').addEventListener('click', () => {
    const keep = { name: form.elements.name.value, email: form.elements.email.value, org: form.elements.org.value, role: form.elements.role.value };
    form.reset(); Object.entries(keep).forEach(([k, val]) => { form.elements[k].value = val; });
    count.textContent = '0';
    root.querySelectorAll('.extra').forEach((x) => { x.hidden = true; });
    sent.hidden = true; form.hidden = false;
    form.querySelector('input[name="topic"]').focus();
  });
}

boot({ active: 'Contact', footer: false }).then((c) => {
  const main = document.getElementById('main');
  main.innerHTML = render(c);
  wire(c, main);
});
