// Sign in (AdminLogin).
import * as store from '../../lib/store.js';
import { h, asset, textField, toast } from '../ui.js';
import { app } from '../app.js';

const googleIcon = () => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', '20'); s.setAttribute('height', '20'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<circle cx="12" cy="12" r="9" fill="none" stroke="#16181D" stroke-width="1.8"/><path d="M12 12 H20" stroke="#16181D" stroke-width="1.8" stroke-linecap="round"/>';
  return s;
};
const lockIcon = () => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', '20'); s.setAttribute('height', '20'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<rect x="4" y="10" width="16" height="11" rx="2" fill="none" stroke="#FFFFFF" stroke-width="1.8"/><path d="M8 10 V7 a4 4 0 0 1 8 0 V10" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>';
  return s;
};
const tickIcon = () => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', '24'); s.setAttribute('height', '24'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  return s;
};

export default {
  async render(view, { navigate, owner }) {
    const box = h('div', { class: 'a-login-box' });
    const page = h('div', { class: 'a-login' },
      h('div', { class: 'a-login-side' },
        h('img', { src: asset('images/sdsu-logo-reversed.png'), alt: 'San Diego State University' }),
        h('div', null,
          h('div', { class: 'a-login-big' }, 'Your website, in your hands.'),
          h('p', null, 'Change any text, add news, talks and papers, and answer messages. Nothing goes live until you press Publish, and every change can be undone.')),
        h('div', { class: 'a-login-foot' }, 'nvaidya.sdsu.edu and the SDSU Disease Modeling Lab')),
      h('div', { class: 'a-login-form' }, box));
    view.append(page);

    const user = await store.currentUser();

    const showDone = (u) => {
      const first = (u?.name || 'Naveen Vaidya').split(' ')[0];
      box.replaceChildren(
        h('div', { class: 'done-mark' }, tickIcon()),
        h('h1', { style: { marginTop: '24px' } }, 'Welcome back, ' + first),
        h('p', { role: 'status' }, 'Signed in as ' + (u?.email || store.OWNER_EMAIL_DEFAULT) + '. Opening your dashboard.'),
        h('a', { class: 'btn btn-primary', href: '#/dashboard' }, 'Go to dashboard'));
      box.querySelector('h1').tabIndex = -1;
      box.querySelector('h1').focus();
      setTimeout(() => { if (location.hash === '#/login' || location.hash === '') navigate('#/dashboard'); }, 1200);
    };

    if (user && owner) {
      showDone(user);
      return;
    }

    const signedOutForm = () => {
      box.replaceChildren(
        h('h1', null, 'Sign in'),
        h('p', null, 'Use the account the website already knows. Only the owner and the editors he has added can sign in here.'));
      if (user && !owner) {
        box.append(h('p', { class: 'note note-warn', role: 'alert' }, 'You are signed in as ' + user.email + ', which is not the owner or an editor of this website. Sign out and use the owner account.'),
          h('button', { type: 'button', class: 'login-btn', onclick: async () => { await store.signOut(); app.user = null; navigate('#/login'); } }, 'Sign out'));
        return;
      }
      if (store.mode === 'demo') { passwordForm(); return; }
      const google = h('button', { type: 'button', class: 'login-btn' }, googleIcon(), 'Continue with Google');
      const sdsu = h('button', { type: 'button', class: 'login-btn red' }, lockIcon(), 'Continue with email');
      google.addEventListener('click', async () => {
        try {
          google.disabled = true;
          const u = await store.signIn('google');
          if (u) { app.user = u; showDone(u); }
        } catch (e) {
          google.disabled = false;
          toast(e.message || 'Google sign in did not start.', { kind: 'err' });
        }
      });
      sdsu.addEventListener('click', async () => {
        if (store.mode === 'demo') {
          const u = await store.signIn('sdsu');
          app.user = u;
          showDone(u);
          return;
        }
        emailForm();
      });
      google.hidden = true; // shown once Supabase says Google is turned on
      store.googleEnabled().then((on) => { google.hidden = !on; });
      box.append(google, sdsu,
        h('div', { class: 'login-note' }, 'On a new device you will get a one time code by email. You stay signed in for 30 days on your own computer and phone.'));
    };

    const passwordForm = () => {
      const email = textField({ label: 'Email', value: '', type: 'email', autocomplete: 'username' });
      const pass = textField({ label: 'Password', value: '', type: 'password', autocomplete: 'current-password' });
      const err = h('p', { class: 'note note-warn', role: 'alert', hidden: true });
      const send = h('button', { type: 'submit', class: 'login-btn red' }, lockIcon(), 'Sign in');
      const form = h('form', { class: 'fields', novalidate: true }, email, pass, err, send);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        err.hidden = true;
        try {
          const u = await store.signIn('password', email.control.value, pass.control.value);
          app.user = u;
          showDone(u);
        } catch (x) {
          err.textContent = x.message;
          err.hidden = false;
          pass.control.select();
        }
      });
      box.append(form, h('p', { class: 'f-hint', style: { marginTop: '16px' } }, 'Preview version. Changes you make here stay in this browser and are not shown to visitors.'));
      email.control.focus();
    };

    const emailForm = () => {
      const email = textField({ label: 'Your email', value: '', type: 'email', autocomplete: 'email' });
      const send = h('button', { type: 'submit', class: 'login-btn red' }, 'Email me a sign in link');
      const form = h('form', { class: 'fields' }, email, send,
        h('button', { type: 'button', class: 'btn-link', onclick: signedOutForm }, 'Back'));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        send.disabled = true;
        try {
          await store.signIn('email', email.control.value.trim());
          box.replaceChildren(h('h1', null, 'Check your email'),
            h('p', { role: 'status' }, 'We sent a sign in link to ' + email.control.value.trim() + '. Open it on this device to continue.'));
        } catch (err) {
          send.disabled = false;
          toast(err.message || 'Could not send the link.', { kind: 'err' });
        }
      });
      box.replaceChildren(h('h1', null, 'Sign in'), h('p', null, 'We will email you a link. Use the owner email or an editor email added in Supabase.'), form);
      email.control.focus();
    };

    signedOutForm();
  },
};
