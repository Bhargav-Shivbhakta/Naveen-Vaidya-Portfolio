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

    const newPasswordForm = () => {
      const pass = textField({ label: 'New password', value: '', type: 'password', autocomplete: 'new-password', hint: 'At least 10 characters. A short sentence is easy to remember.' });
      const again = textField({ label: 'The same password again', value: '', type: 'password', autocomplete: 'new-password' });
      const err = h('p', { class: 'note note-warn', role: 'alert', hidden: true });
      const save = h('button', { type: 'submit', class: 'login-btn red' }, lockIcon(), 'Save my password');
      const form = h('form', { class: 'fields', novalidate: true }, pass, again, err, save);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        err.hidden = true;
        const pw = pass.control.value;
        const msg = pw.length < 10 ? 'Please use at least 10 characters.' : pw !== again.control.value ? 'The two passwords are not the same.' : '';
        if (msg) { err.textContent = msg; err.hidden = false; pass.control.focus(); return; }
        save.disabled = true;
        try {
          await store.setPassword(pw);
          toast('Password saved. Next time, sign in with your email and this password.');
          if (owner) showDone(user); else signedOutForm();
        } catch (x) {
          save.disabled = false;
          err.textContent = x.message || 'The password could not be saved. Ask for a new link and try again.';
          err.hidden = false;
        }
      });
      box.replaceChildren(h('h1', null, 'Choose a password'), h('p', null, 'Signed in as ' + user.email + '. Choose the password you will use from now on.'), form);
      pass.control.focus();
    };

    if (user && store.mode === 'supabase' && store.wantsNewPassword()) {
      newPasswordForm();
      return;
    }
    if (user && owner) {
      showDone(user);
      return;
    }

    const signedOutForm = () => {
      box.replaceChildren(
        h('h1', null, 'Sign in'),
        h('p', null, 'Use the account the website already knows. Only the owner and the editors he has added can sign in here.'));
      if (store.mode === 'supabase' && store.linkProblem?.()) box.append(h('p', { class: 'note note-warn', role: 'alert' }, store.linkProblem()));
      if (user && !owner) {
        box.append(h('p', { class: 'note note-warn', role: 'alert' }, 'You are signed in as ' + user.email + ', which is not the owner or an editor of this website. Sign out and use the owner account.'),
          h('button', { type: 'button', class: 'login-btn', onclick: async () => { await store.signOut(); app.user = null; navigate('#/login'); } }, 'Sign out'));
        return;
      }
      if (store.mode === 'demo') { passwordForm(); return; }
      livePasswordForm();
    };

    const livePasswordForm = () => {
      const email = textField({ label: 'Email', value: '', type: 'email', autocomplete: 'username' });
      const pass = textField({ label: 'Password', value: '', type: 'password', autocomplete: 'current-password' });
      const err = h('p', { class: 'note note-warn', role: 'alert', hidden: true });
      const send = h('button', { type: 'submit', class: 'login-btn red' }, lockIcon(), 'Sign in');
      const form = h('form', { class: 'fields', novalidate: true }, email, pass, err, send);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        err.hidden = true;
        send.disabled = true;
        try {
          const u = await store.signIn('password', email.control.value, pass.control.value);
          app.user = u;
          if (await store.isOwner()) showDone(u);
          else location.reload(); // shows that this account is not an owner or editor
        } catch (x) {
          send.disabled = false;
          err.textContent = x.message;
          err.hidden = false;
          pass.control.select();
        }
      });
      const google = h('button', { type: 'button', class: 'login-btn', hidden: true }, googleIcon(), 'Continue with Google');
      google.addEventListener('click', async () => {
        try { google.disabled = true; await store.signIn('google'); } catch (x) { google.disabled = false; toast(x.message || 'Google sign in did not start.', { kind: 'err' }); }
      });
      store.googleEnabled().then((on) => { google.hidden = !on; });
      // Email links and codes need the website's own mail sender in Supabase (custom SMTP).
      // Until the owner sets that up and turns on VITE_EMAIL_SIGN_IN, the screen offers only the
      // email and password, which always works.
      box.append(form,
        ...(store.emailSignIn ? [
          h('p', { style: { margin: '18px 0 0' } }, h('button', { type: 'button', class: 'btn-link', onclick: resetForm }, 'First time here, or forgot your password?')),
          h('p', { style: { margin: '8px 0 0' } }, h('button', { type: 'button', class: 'btn-link', onclick: emailForm }, 'Email me a sign in link instead')),
          h('p', { style: { margin: '8px 0 18px' } }, h('button', { type: 'button', class: 'btn-link', onclick: () => { const a = email.control.value.trim(); if (!a) { toast('Type your email first, then press this again.', { kind: 'err' }); email.control.focus(); return; } codeForm(a, 'recovery'); } }, 'I have a code from a password email')),
        ] : [h('p', { class: 'f-hint', style: { margin: '18px 0' } }, 'Forgot your password? Ask the person who set up your account to reset it.')]),
        google);
      email.control.focus();
    };

    const resetForm = () => {
      const email = textField({ label: 'Your email', value: '', type: 'email', autocomplete: 'email' });
      const send = h('button', { type: 'submit', class: 'login-btn red' }, 'Email me a password link');
      const form = h('form', { class: 'fields' }, email, send,
        h('button', { type: 'button', class: 'btn-link', onclick: signedOutForm }, 'Back'));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        send.disabled = true;
        try {
          await store.sendPasswordReset(email.control.value);
          codeForm(email.control.value.trim(), 'recovery');
        } catch (x) {
          send.disabled = false;
          toast(x.message || 'Could not send the link.', { kind: 'err' });
        }
      });
      box.replaceChildren(h('h1', null, 'Set your password'), h('p', null, 'We will email you a link. Open it, then choose your password.'), form);
      email.control.focus();
    };

    // After an email is sent: open its link, or type the code it holds. The code works in any browser.
    const codeForm = (address, kind) => {
      const code = textField({ label: 'Code from the email', value: '', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', hint: 'The email has a short code under the link. Type it here if the link does not open the editor.' });
      const err = h('p', { class: 'note note-warn', role: 'alert', hidden: true });
      const go = h('button', { type: 'submit', class: 'login-btn red' }, lockIcon(), kind === 'recovery' ? 'Continue to choose a password' : 'Sign in');
      const form = h('form', { class: 'fields', novalidate: true }, code, err, go);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        err.hidden = true;
        if (!/^\d{6,10}$/.test(code.control.value.replace(/\s+/g, ''))) { err.textContent = 'Type the code from the email. It is made of numbers only.'; err.hidden = false; code.control.focus(); return; }
        go.disabled = true;
        try {
          await store.verifyCode(address, code.control.value, kind);
          app.user = await store.currentUser();
          if (kind === 'recovery') { navigate('#/login'); location.reload(); return; }
          if (await store.isOwner()) showDone(app.user); else location.reload();
        } catch (x) {
          go.disabled = false;
          err.textContent = x.message;
          err.hidden = false;
          code.control.select();
        }
      });
      box.replaceChildren(h('h1', null, 'Check your email'),
        h('p', { role: 'status' }, kind === 'recovery'
          ? 'If ' + address + ' can sign in here, an email to choose a password is on its way. Open its link, or type its code below.'
          : 'We sent a sign in email to ' + address + '. Open its link, or type its code below.'),
        form,
        h('p', { class: 'f-hint', style: { marginTop: '16px' } }, 'No email after a few minutes? Look in junk mail, then ask again.'),
        h('button', { type: 'button', class: 'btn-link', onclick: signedOutForm }, 'Back to sign in'));
      code.control.focus();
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
          codeForm(email.control.value.trim(), 'email');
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
