# Connecting the website to Supabase

Until these steps are done, the website editor runs in demo mode: your changes are kept in one browser only. After them, your changes are saved online, show for every visitor and can be made from any computer or phone.

It takes about 20 minutes. You need a Google account and access to the GitHub repository settings.

## 1. Create a Supabase project

1. Go to supabase.com and sign in (Continue with GitHub or with Google is fine).
2. Press **New project**.
3. Name: `naveen-vaidya-website`. Pick a strong database password and keep it in your password manager. You will not need it for the website.
4. Region: **West US (North California)** is closest to San Diego.
5. Press **Create new project** and wait about two minutes.

## 2. Create the tables and rules

1. In the left menu, open **SQL Editor**.
2. Press **New query**.
3. Open the file `apps/portfolio/supabase/schema.sql` from this repository, copy all of it and paste it into the editor.
4. Press **Run**. You should see “Success. No rows returned”.

This creates the draft and live copies of the site, the History list, the Messages inbox and a `photos` folder for pictures. The rules in the file mean:

- Anyone can read the live site and send a message through the contact form.
- Only the owner email can read messages, change the site, see History or add photos.

## 3. Set the owner email

The file sets the owner to `nvaidya@sdsu.edu`. To use another address, run this in the SQL Editor, with your address in place of the example:

```sql
update public.settings set value = 'your.address@example.edu' where key = 'owner_email';
```

Only that address can make changes. Anyone else who signs in sees nothing and can change nothing.

To let one more person edit with the same rights (for example the person who looks after the site), run this with their address. Their email stays in Supabase, never in the code:

```sql
insert into public.settings (key, value) values ('editor_email_1', 'their.address@example.edu');
```

Use `editor_email_2` and so on for more people, and `delete from public.settings where key = 'editor_email_1';` to take access away. They can read messages and join requests too, so add only people the professor trusts.

## 4. Turn on sign in by email link

1. Open **Authentication**, then **Sign In / Providers**.
2. Make sure **Email** is turned on. Turn off **Allow new users to sign up**, so strangers cannot make accounts.
3. Open **Authentication**, then **Users**, press **Add user**, choose **Send invitation** and enter the owner email. Accept the invitation from your inbox.
4. Open **Authentication**, then **URL Configuration**:
   - **Site URL**: `https://nvaidya.sdsu.edu/admin/`
   - **Redirect URLs**: add both editor addresses with two stars at the end, `https://nvaidya.sdsu.edu/admin/**` and `https://dimolab.github.io/Naveen-Vaidya-Portfolio/admin/**`. The stars matter, because the sign in link comes back with a code added, like `admin/?code=…`. Also add `http://localhost:5173/**` if someone works on the site on their computer. The sign in link then brings you back to whichever copy of the editor you started from.

5. Email links and codes are off at first, and the sign in screen offers only email and password. To set a password, use **SQL Editor** (see START-HERE.md). Supabase lets you edit email templates only after you add your own mail sender under **Authentication**, **Emails**, **Set up SMTP**. After that, and after the templates below, turn the email options on: in GitHub, **Settings**, **Secrets and variables**, **Actions**, **Variables**, add `EMAIL_SIGN_IN` with the value `on`, then run the deploy again.
6. Open **Authentication**, then **Emails** (or **Email Templates**). Replace two templates so their links work in any browser and are not used up by email safety scanners, and so each email also carries a code that can be typed in instead:
   - **Reset Password**. Subject `Choose your website password`. Message:
     ```html
     <h2>Choose your website password</h2>
     <p>Open this link to choose your password for the website editor:</p>
     <p><a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery">Choose my password</a></p>
     <p>If the link does not open the editor, type this code on the sign in screen: <strong>{{ .Token }}</strong></p>
     <p>If you did not ask for this, you can ignore this email.</p>
     ```
   - **Magic Link**. Subject `Your sign in link`. Message:
     ```html
     <h2>Sign in to your website editor</h2>
     <p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=magiclink">Sign in</a></p>
     <p>Or type this code on the sign in screen: <strong>{{ .Token }}</strong></p>
     ```
   The Reset Password link uses `&` and the Magic Link uses `?`, because the editor's password address already has `?reset=1` in it. With Supabase's own templates the links still work, but only in the browser that asked for them.

The editor signs in with email and password. The first time, each person presses **First time here, or forgot your password?** on the sign in screen, opens the emailed link and chooses a password of at least 10 characters. In **Authentication**, **Sign In / Providers**, **Email**, you can set **Minimum password length** to 10 to match.

## 5. Turn on Continue with Google (optional)

1. Go to console.cloud.google.com and create a project (any name).
2. Open **APIs and Services**, then **OAuth consent screen**. Choose **External**, fill in the app name and your email, and save.
3. Open **Credentials**, press **Create credentials**, then **OAuth client ID**. Type: **Web application**.
4. Under **Authorized redirect URIs**, add the callback address that Supabase shows on its Google provider page. It looks like `https://<project>.supabase.co/auth/v1/callback`.
5. Copy the **Client ID** and **Client secret**.
6. Back in Supabase, open **Authentication**, **Sign In / Providers**, **Google**. Turn it on, paste the Client ID and secret, and save.

The Google client secret stays inside Supabase. Never put it in the repository.

## 6. Give the website its two public keys

1. In Supabase, open **Project Settings**, then **API** (or **Data API**).
2. Copy the **Project URL** and the **anon public** key. The anon key is meant to be public: the rules from step 2 protect your data.
   Never copy the **service_role** key anywhere. It can bypass every rule.
3. In GitHub, open the repository, then **Settings**, **Secrets and variables**, **Actions**, **New repository secret**. Add two secrets:
   - Name `VITE_SUPABASE_URL`, value: the Project URL
   - Name `VITE_SUPABASE_ANON_KEY`, value: the anon public key
4. The build workflow passes them to `npm run build` as environment variables. Run the workflow again (Actions, the deploy workflow, **Run workflow**) so the site is rebuilt with them.

For work on a computer, put the same two lines in `apps/portfolio/.env.local` (this file is ignored by git):

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon public key>
```

## 7. Check it works

1. Open the website editor at `/admin/`. The yellow demo banner should be gone.
2. Sign in with Google, or with your email (you get a sign in link).
3. Change one word on the Home page and press **Publish changes**.
4. Open the public site in a private window. The change should be there.
5. Send yourself a message from the Contact page and check it shows under **Messages**.

## 8. Email alerts for new messages and join requests

The site can email you when someone writes through the Contact page or asks to join the lab. It uses Resend (resend.com, free for up to 3,000 emails a month) and a small Supabase function in `supabase/functions/notify`. Every secret below is typed into Supabase or Resend only, never into this repository.

1. **Make a Resend account** with the address that should get the alerts (for example `nvaidya@sdsu.edu`). Until you verify a domain you own, Resend only delivers to the address the account was made with. To send to more people, add a domain you own in Resend, Domains, then set the secret `ALERT_FROM` to an address at that domain.
2. In Resend, **API Keys, Create API key**, permission **Sending access**. Copy it.
3. In Supabase, **Edge Functions, Deploy a new function, Via Editor**. Name it `notify`, paste all of `supabase/functions/notify/index.ts`, and press Deploy.
4. In Supabase, **Edge Functions, Secrets**, add:
   - `RESEND_API_KEY`: the Resend key.
   - `WEBHOOK_SECRET`: a long random text you make up (at least 30 letters and digits).
   - `ADMIN_URL` (optional): the editor address, such as `https://nvaidya.sdsu.edu/admin/`, so the email has a link.
5. In Supabase, **Database, Webhooks, Create a new hook**. Name `new-message`, table `messages`, event **Insert**, type **Supabase Edge Functions**, function `notify`, method POST. Under HTTP Headers add `x-webhook-secret` with the same text as `WEBHOOK_SECRET`. Make a second hook the same way, named `new-join-request`, for table `join_requests`.
6. Choose who gets the alerts in SQL Editor (when there are none, the owner email gets them):
   ```sql
   insert into public.settings (key, value) values ('alert_email_1', 'nvaidya@sdsu.edu')
   on conflict (key) do update set value = excluded.value;
   ```
   Up to five, `alert_email_1` to `alert_email_5`.
7. Send yourself a test message from the Contact page. If no email arrives, open Edge Functions, notify, Logs.

The function refuses any call without the webhook secret, only reacts to new rows, reads the recipients from `settings` (a visitor cannot change who gets the email), and escapes everything the visitor typed.

## Backups

Supabase keeps daily backups on paid plans. On the free plan, open **Table Editor**, pick `site_content`, and use **Export to CSV** now and then. History in the editor also keeps every published change with Undo.
