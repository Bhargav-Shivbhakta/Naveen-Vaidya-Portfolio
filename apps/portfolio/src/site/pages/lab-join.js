// DiMoLab Join the lab: a form with its own rules. Every label, list and limit comes from
// lab.join in content, so the professor can change them in the admin.
import { bootLab, esc, txt, href, button, fill } from '../lab-common.js';

const storeModules = import.meta.glob('../../lib/store.js');

main();

async function main() {
const c = await bootLab('join');
const J = c.lab?.join || {};
const F = J.form || {};
const paths = (F.paths || []).filter((p) => p.id && p.label);
const st = { path: '', cv: null };

const req = `<span class="req" aria-hidden="true"> *</span>`;
const opts = (list, ph = 'Choose one') => `<option value="">${esc(ph)}</option>` + (list || []).map((x) => `<option>${esc(x)}</option>`).join('');
const fieldWrap = (id, label, inner, hint = '', required = true) => `<div class="fw" data-for="${id}"><label class="lab" for="${id}">${esc(label)}${required ? req : ''}${hint ? `<span class="hint" id="${id}-hint">${esc(hint)}</span>` : ''}</label>${inner}<span class="err" id="${id}-err" hidden></span></div>`;
const input = (id, type, extra = '') => `<input class="fld" id="${id}" name="${id}" type="${type}" aria-describedby="${id}-hint ${id}-err" ${extra}>`;
const select = (id, list) => `<select class="fld" id="${id}" name="${id}" aria-describedby="${id}-err">${opts(list)}</select>`;

function formHtml() {
  return `<form class="card jform" id="jform" novalidate>
<div class="jsum" id="jsum" tabindex="-1" hidden><strong id="jsum-t"></strong><ul id="jsum-l"></ul></div>
<p class="hint" style="margin:0 0 18px"><span class="req">*</span> ${esc(F.requiredNote || 'Required')}</p>
<fieldset class="fw" data-for="path"><legend id="path-legend">${esc(F.pathLabel)}${req}</legend><div class="jpaths" role="radiogroup" aria-labelledby="path-legend" id="path">${paths.map((p, i) => `<button type="button" role="radio" aria-checked="false" tabindex="${i ? -1 : 0}" data-path="${esc(p.id)}"><span class="rd" aria-hidden="true"></span><span><span class="l">${esc(p.label)}</span>${txt(p.hint) ? `<span class="s">${esc(p.hint)}</span>` : ''}</span></button>`).join('')}</div><span class="err" id="path-err" hidden></span></fieldset>
<div class="h">${esc(F.aboutHeading)}</div>
<div class="two">${fieldWrap('name', F.nameLabel, input('name', 'text', 'autocomplete="name" maxlength="120"'))}${fieldWrap('email', F.emailLabel, input('email', 'text', 'inputmode="email" autocomplete="email" maxlength="200" spellcheck="false"'), F.emailHint)}
${fieldWrap('major', F.majorLabel, input('major', 'text', 'maxlength="200"'), F.majorHint)}${fieldWrap('level', F.levelLabel || 'Where you are now', select('level', []))}
<div id="prog-wrap" hidden>${fieldWrap('program', F.msProgramLabel, select('program', F.msPrograms))}</div></div>
<div class="h">${esc(F.interestsHeading)}</div>
<div class="two">${fieldWrap('hours', F.hoursLabel, select('hours', F.hours))}${fieldWrap('start', F.startLabel, select('start', F.starts))}</div><div class="gap"></div>
<fieldset class="fw" data-for="areas"><legend>${esc(F.areasLabel)}${req}${txt(F.areasHint) ? `<span class="hint">${esc(F.areasHint)}</span>` : ''}</legend><div class="ticks c2" id="areas">${(F.areas || []).map((a, i) => `<label class="tick"><input type="checkbox" name="areas" value="${esc(a.label)}"${a.only ? ' data-only' : ''}${i === 0 ? ' id="areas-first"' : ''}><span><span class="l"><span class="dt" style="background:${esc(a.color || 'var(--line)')}"></span>${esc(a.label)}</span>${txt(a.text) ? `<span class="s">${esc(a.text)}</span>` : ''}</span></label>`).join('')}</div><span class="err" id="areas-err" hidden></span></fieldset>
<div class="gap"></div>
${(F.skills || []).length ? `<fieldset><legend>${esc(F.skillsLabel)}${txt(F.skillsHint) ? `<span class="hint">${esc(F.skillsHint)}</span>` : ''}</legend><div class="ticks c4">${F.skills.map((s) => `<label class="tick"><input type="checkbox" name="skills" value="${esc(s)}"><span class="l">${esc(s)}</span></label>`).join('')}</div></fieldset>` : ''}
<div class="h">${esc(F.yourselfHeading)}</div>
<div class="fw" data-for="why"><label class="lab" for="why" style="display:flex;gap:12px;align-items:baseline"><span>${esc(F.whyLabel)}${req}</span><span class="count" id="why-count" aria-hidden="true"></span></label><span class="hint" id="why-hint">${esc(fill(F.whyHint, { min: F.minChars, max: F.maxChars }))}</span><textarea class="fld" id="why" name="why" maxlength="${Number(F.maxChars) || 2000}" aria-describedby="why-hint why-err"></textarea><span class="err" id="why-err" hidden></span></div>
<div class="gap"></div>
<div class="fw" data-for="cv"><span class="lab" id="cv-label">${esc(F.cvLabel)}<span class="req" id="cv-req" aria-hidden="true" hidden> *</span><span class="hint" id="cv-hint"></span></span>
<label class="drop" id="cv-drop"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.8" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14" stroke-linecap="round" stroke-linejoin="round"/></svg><span><strong style="color:var(--accent)">${esc(F.cvChoose)}</strong> ${esc(F.cvChooseRest)}</span><input type="file" id="cv" accept="application/pdf,.pdf" aria-labelledby="cv-label" aria-describedby="cv-hint cv-err"></label>
<div class="file" id="cv-file" hidden><span id="cv-name"></span><button type="button" id="cv-remove">${esc(F.cvRemove)}</button></div><span class="err" id="cv-err" hidden></span></div>
<div class="gap"></div>
${fieldWrap('link', F.linkLabel, input('link', 'url', 'inputmode="url" maxlength="300" spellcheck="false" placeholder="https://"'), F.linkHint, false)}
<div class="honey" aria-hidden="true"><label>Leave this empty <input type="text" name="website" id="website" tabindex="-1" autocomplete="off"></label></div>
<div class="h" style="border:0;margin:20px 0 0;padding:0"></div>
<div class="fw" data-for="consent"><label class="consent"><input type="checkbox" id="consent" aria-describedby="consent-err"><span>${esc(F.consent)}${req}</span></label><span class="err" id="consent-err" hidden></span></div>
<p class="err" id="send-err" role="alert" hidden></p>
<button type="submit" class="lbtn lbtn-p" id="send" style="margin-top:26px;min-height:60px;border:0;cursor:pointer">${esc(F.submitLabel)}</button>
</form>`;
}

const people = J.peopleLink ? `<a${href('dimolab/people.html')}>${esc(J.peopleLink)}</a>` : '';
const mail = J.email ? `<a href="mailto:${esc(J.email)}">${esc(J.email)}</a>` : '';
document.getElementById('main').innerHTML = `<div class="jn"><div class="jn-intro"><h1 class="lab-h1">${esc(J.title)}</h1>${txt(J.text) ? `<p class="lab-lead">${esc(J.text)}</p>` : ''}
${(J.steps || []).length ? `<div class="jn-next">${esc(J.nextHeading)}</div><ol class="jn-steps">${J.steps.map((s, i) => `<li><span class="k" aria-hidden="true">${i + 1}</span><span><strong>${esc(s.title)}</strong><span>${esc(s.text)}</span></span></li>`).join('')}</ol>` : ''}
${J.emailNote && J.email ? `<p class="jn-mail">${fill(esc(J.emailNote), { email: mail, people })}</p>` : ''}</div><div id="jbox">${formHtml()}</div></div>`;

const $ = (id) => document.getElementById(id);
const form = $('jform');

/* ---------- path choice ---------- */
const radios = [...form.querySelectorAll('[role="radio"]')];
function choose(id, focus) {
  st.path = id;
  const p = paths.find((x) => x.id === id) || {};
  radios.forEach((r) => { const on = r.dataset.path === id; r.setAttribute('aria-checked', String(on)); r.tabIndex = on ? 0 : -1; if (on && focus) r.focus(); });
  const lv = $('level'); const keep = lv.value;
  lv.innerHTML = opts(p.levels); if ((p.levels || []).includes(keep)) lv.value = keep;
  form.querySelector('label[for="level"]').firstChild.textContent = p.levelLabel || F.levelLabel || 'Where you are now';
  $('prog-wrap').hidden = id !== 'ms';
  const ug = id === 'ug';
  $('email-hint').textContent = ug ? F.emailHintUg : F.emailHint;
  const needCv = (F.cvRequiredFor || []).includes(id);
  $('cv-req').hidden = !needCv;
  $('cv-hint').textContent = fill(F.cvHint, { mb: F.cvMaxMB }) + ' ' + (needCv ? F.cvHintRequired : F.cvHintOptional);
  clearErr('path');
}
radios.forEach((r, i) => {
  r.addEventListener('click', () => choose(r.dataset.path));
  r.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return; e.preventDefault();
    choose(radios[(i + d + radios.length) % radios.length].dataset.path, true);
  });
});
$('cv-hint').textContent = fill(F.cvHint, { mb: F.cvMaxMB });
$('level').innerHTML = opts([]);

/* ---------- areas: "Not sure yet" stands alone ---------- */
form.querySelectorAll('input[name="areas"]').forEach((b) => b.addEventListener('change', () => {
  if (!b.checked) return;
  form.querySelectorAll('input[name="areas"]').forEach((x) => { if (x !== b && (b.hasAttribute('data-only') || x.hasAttribute('data-only'))) x.checked = false; });
  clearErr('areas');
}));

/* ---------- character count ---------- */
const min = Number(F.minChars) || 0, max = Number(F.maxChars) || 2000;
function count() {
  const n = $('why').value.trim().length; const el = $('why-count');
  el.textContent = `${n} / ${max}`;
  el.className = 'count' + (n >= min && n <= max ? ' ok' : n > max ? ' over' : '');
}
$('why').addEventListener('input', count); count();

/* ---------- CV ---------- */
function setCv(file) {
  st.cv = file;
  $('cv-drop').hidden = !!file; $('cv-file').hidden = !file;
  $('cv-name').textContent = file ? `${file.name}, ${(file.size / 1048576).toFixed(1)} MB` : '';
  if (file) cvCheck(true);
}
$('cv').addEventListener('change', (e) => setCv(e.target.files[0] || null));
$('cv-remove').addEventListener('click', () => { $('cv').value = ''; setCv(null); $('cv').focus(); });
const drop = $('cv-drop');
drop.addEventListener('dragover', (e) => { e.preventDefault(); });
drop.addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setCv(f); });
function cvCheck(show) {
  const f = st.cv; let msg = '';
  if (f && !(f.type === 'application/pdf' || /\.pdf$/i.test(f.name))) msg = 'Please choose a PDF file.';
  else if (f && f.size > (Number(F.cvMaxMB) || 5) * 1048576) msg = `This file is larger than ${F.cvMaxMB} MB. Please choose a smaller PDF.`;
  else if (!f && (F.cvRequiredFor || []).includes(st.path)) msg = 'Please add your CV as a PDF.';
  if (show) { if (msg) setErr('cv', msg); else clearErr('cv'); }
  return msg;
}

/* ---------- errors ---------- */
function setErr(id, msg) {
  const e = $(id + '-err'); e.textContent = msg; e.hidden = false;
  const f = $(id); if (f && f.matches('input, select, textarea')) f.setAttribute('aria-invalid', 'true');
}
function clearErr(id) {
  const e = $(id + '-err'); if (e) { e.hidden = true; e.textContent = ''; }
  const f = $(id); if (f) f.removeAttribute('aria-invalid');
}
['name', 'email', 'major', 'level', 'program', 'hours', 'start', 'why', 'link'].forEach((id) => $(id).addEventListener('input', () => clearErr(id)));
$('consent').addEventListener('change', () => clearErr('consent'));

function values() {
  const v = (id) => $(id).value.trim();
  return {
    path: st.path, name: v('name'), email: v('email'), major: v('major'), level: v('level'), program: st.path === 'ms' ? v('program') : '',
    hours: v('hours'), start: v('start'), why: v('why'), link: v('link'),
    areas: [...form.querySelectorAll('input[name="areas"]:checked')].map((x) => x.value),
    skills: [...form.querySelectorAll('input[name="skills"]:checked')].map((x) => x.value),
  };
}

function validate(d) {
  const errs = [];
  const add = (id, msg, focus = id) => { errs.push({ id, msg, focus }); setErr(id, msg); };
  ['path', 'name', 'email', 'major', 'level', 'program', 'hours', 'start', 'areas', 'why', 'cv', 'link', 'consent'].forEach(clearErr);
  if (!d.path) add('path', 'Choose how you want to join.', radios[0]?.id || 'path');
  if (!d.name) add('name', 'Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) add('email', 'Please enter an email address like name@example.com.');
  else if (d.path === 'ug' && F.undergradEmailDomain && !new RegExp('[@.]' + F.undergradEmailDomain.replace(/\./g, '\\.') + '$', 'i').test(d.email)) add('email', `Undergraduates, please use your ${F.undergradEmailDomain} email.`);
  if (!d.major) add('major', 'Please enter your major or program.');
  if (!d.level) add('level', 'Please choose where you are now.');
  if (d.path === 'ms' && !d.program) add('program', 'Please choose a master’s program.');
  if (!d.hours) add('hours', 'Please choose how many hours you can give.');
  if (!d.start) add('start', 'Please choose when you would like to start.');
  if (!d.areas.length) add('areas', 'Pick at least one research area, or Not sure yet.', 'areas-first');
  if (d.why.length < min) add('why', `Please write at least ${min} characters. You have ${d.why.length}.`);
  else if (d.why.length > max) add('why', `Please keep it under ${max} characters.`);
  const cvMsg = cvCheck(false); if (cvMsg) add('cv', cvMsg, st.cv ? 'cv-remove' : 'cv');
  if (d.link && !/^https:\/\/\S+\.\S+/i.test(d.link)) add('link', 'The link must start with https://');
  if (!$('consent').checked) add('consent', 'Please agree so we can review your request.');
  return errs;
}

function summary(errs) {
  const box = $('jsum');
  if (!errs.length) { box.hidden = true; return; }
  $('jsum-t').textContent = errs.length === 1 ? F.errorsOne : fill(F.errorsMany, { n: errs.length });
  $('jsum-l').innerHTML = errs.map((e) => `<li><a href="#${esc(e.focus)}" data-focus="${esc(e.focus)}">${esc(e.msg)}</a></li>`).join('');
  box.hidden = false; box.focus();
}
$('jsum').addEventListener('click', (e) => { const a = e.target.closest('[data-focus]'); if (!a) return; e.preventDefault(); const el = $(a.dataset.focus) || radios[0]; el?.focus(); el?.scrollIntoView({ block: 'center' }); });

function thanks(d) {
  const p = paths.find((x) => x.id === d.path) || {};
  const first = d.name.split(/\s+/)[0];
  $('jbox').innerHTML = `<div class="card jdone" tabindex="-1" id="jdone"><svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="var(--accent)"/><path d="M17 29l7 7 15-16" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
<h2>${esc(fill(F.thanksTitle, { first }))}</h2><p>${esc(fill(F.thanksText, { path: p.thanks || p.label || '', email: d.email }))}</p>${d.path === 'phd' && txt(F.thanksPhd) ? `<p class="phd">${esc(F.thanksPhd)}</p>` : ''}
<div class="lab-btns">${(F.thanksButtons || []).map((b) => button({ ...b, primary: true })).join('')}<button type="button" class="lbtn lbtn-o" id="again" style="cursor:pointer">${esc(F.againLabel)}</button></div></div>`;
  $('jdone').focus();
  $('again').addEventListener('click', () => location.reload());
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  $('send-err').hidden = true;
  const d = values();
  const errs = validate(d);
  summary(errs);
  if (errs.length) return;
  if ($('website').value) { thanks(d); return; } // a bot filled the hidden field
  const btn = $('send'); btn.disabled = true; btn.textContent = F.sendingLabel || 'Sending';
  try {
    const load = storeModules['../../lib/store.js'];
    const store = load ? await load() : null;
    if (!store?.sendJoinRequest) throw new Error('Sending is not available right now. Please email ' + (J.email || 'the lab') + '.');
    await store.sendJoinRequest(d, st.cv, { cvMaxMB: F.cvMaxMB, daysBetween: F.daysBetween });
    thanks(d);
  } catch (err) {
    const m = $('send-err'); m.textContent = err.message || 'Something went wrong. Please try again.'; m.hidden = false;
    btn.disabled = false; btn.textContent = F.submitLabel;
  }
});

// A link like join.html#phd picks the path.
const h = location.hash.slice(1);
if (paths.some((p) => p.id === h)) choose(h);
}
