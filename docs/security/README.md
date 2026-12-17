# Security

How the websites and the editor are protected, what each safeguard does, and what to do when something goes wrong. Everything here describes the code as it is. The database rules are checked by machine on every pull request (`apps/portfolio/supabase/tests/security-test.sql`), and so are the repository rules (`npm run check:rules`).

To report a problem, see [SECURITY.md](../../SECURITY.md).

## What we protect

| What | Where it lives | Who may see it |
| --- | --- | --- |
| The published website | Supabase table `site_content`, row `published` | Everyone |
| Drafts and History | `site_content` row `draft`, table `history` | The owner only |
| Contact messages | Table `messages` | The owner only |
| Join requests | Table `join_requests` | The owner only |
| CVs sent with join requests before December 2026 | Private storage bucket `cvs` | The owner only. Visitors now share a CV as a link |
| Photos and paper PDFs | Public buckets `photos` and `papers` | Everyone, as on the site |
| The owner's sign in | Supabase Auth | The owner |

## Who can do what

There is one owner. His address is stored in the table `settings` under `owner_email`, set to `nvaidya@sdsu.edu` by `schema.sql`. The database function `is_owner()` compares the signed in email with it, ignoring capital letters.

| Person | Can | Cannot |
| --- | --- | --- |
| Visitor | Read the published site. Send a contact message. Send a join request | Read drafts, messages, requests, CVs or settings. Change anything |
| Someone signed in who is not the owner | The same as a visitor | Anything more. Signing up is turned off in Supabase |
| The owner | Everything: edit and publish, read and answer messages and requests, upload and remove files | Nothing is blocked |

## Database rules (schema.sql)

- The owner is the email in `settings`, `owner_email`. He can add editors with the same rights as rows named `editor_email_1`, `editor_email_2` and so on, and remove them again. Their emails live only in Supabase.
- Row Level Security is on for every table. `npm run check:rules` fails if a new table lacks it.
- Visitors may only insert into `messages` and `join_requests`. They cannot read them back.
- Field limits are enforced by the database, not only by the form. Names up to 120 characters, emails up to 200, message bodies 1 to 5,000, and the reason for joining up to 2,000.
- Rate limits: at most 20 contact messages and 10 join requests a minute across the whole site, and at most 5 contact messages an hour from one email.
- Join requests:
  - One request per email within the number of days the professor sets in the editor (Join the lab, Rules). The database reads that number from the published site, keeps it between 1 and 365, and uses 30 if it is missing.
  - The work link must start with `https://`.
  - The path must be undergraduate, master's or PhD.
  - The database sets the date, status and notes itself, so a sender cannot fake them.
- Visitors cannot add any file. Join the lab asks for a link to a CV instead of a file, and the database clears any file name a request names. The private `cvs` bucket keeps older CVs for the owner only.
- Photos: JPEG, PNG or WebP up to 10 MB. Paper PDFs: up to 20 MB. Only the owner can add or remove either.
- `schema.sql` can be run again at any time. It updates rules without losing data.

## In the browser

- **Form rules on the website.** Contact and Join the lab check required fields, lengths, the email format and the number of web links before sending, and carry a hidden field that only programs fill in. A browser can send one contact message every few minutes and one join request within the days the professor sets. He changes these numbers in the editor (Contact, Message rules, and Join the lab, Rules). The shared code is `src/site/form-guard.js`. These rules stop casual spam. The database rules above are the ones that cannot be skipped.

- **Escaping.** Every value from the content is passed through `esc()` before it goes into a page, so text can never become code. `npm run check:rules` fails if a link or image in page code skips it.
- **Safe links.** Every link and image path passes through `url()`, `linkAttrs()` or the DiMoLab `href()`. They allow only `https:`, `http:`, `mailto:`, `tel:`, image data and site paths. A `javascript:` link becomes harmless.
- **Content Security Policy**, added to every page at build time in `vite.config.js`:
  - Scripts come only from the site itself. No inline scripts and no `eval`.
  - Styles come from the site and Google Fonts, and fonts from Google Fonts.
  - Connections go only to Supabase, Crossref (Check for new papers), Google Fonts, `api.github.com` (the Dashboard checks for the newest website folder) and `nvaidya.sdsu.edu` (the Dashboard reads `version.json` there). `.htaccess` lets any site read `version.json`, which holds only a commit number and a date.
  - No plugins, and forms post only to the site. Frames show only the site's own pages, for the editor's live preview (`frame-src 'self'`). Outside sites can never be framed, and `npm run check:rules` fails if one is added.
  - To allow a new outside service, add its exact host there, explain why in the pull request, and add it to this list.
- **Embeds are off.** No YouTube or map frames. Videos are links that open in a new tab.
- **The editor cannot be framed** by another site, which blocks tricks that hide the editor under a fake page.
- **Referrer policy** `strict-origin-when-cross-origin`, so full addresses are not sent to other sites.
- **Server settings on RohanCP** in `public/.htaccess`: no folder listings, hidden files such as `.git` or `.env` are never served, `X-Content-Type-Options`, `X-Frame-Options` and `frame-ancestors` so no other site can frame the pages, and a `Permissions-Policy` that turns off the camera, microphone and location.
- **Uploads in the editor** check type and size before sending, and photos are resized in the browser.

## Keys and accounts

- The browser only ever gets the **Project URL** and the public **anon** (publishable) key, from the GitHub Actions secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Without the rules above that key can do nothing harmful.
- Never put the **service_role** or **secret** key, or the database password, in the repository, a GitHub secret, an email or a chat. `npm run check:rules` fails if a key or token appears in any file.
- The professor owns the GitHub, Supabase and Google accounts. Turn on two step sign in for all three.
- In Supabase, keep sign ups turned off and invite only the owner.
- **Demo sign in.** Before Supabase is connected, the editor shows an email and password form whose details are in `src/lib/store.js`. It is a gate for previews only. It protects nothing, because demo edits stay in the visitor's own browser. It stops working as soon as Supabase is connected, and the owner then signs in with an email link or Google.

## Privacy

- Messages, join requests and CVs are visible only to the owner in the editor.
- Student emails are not shown on the public People page.
- Keep contact messages, join requests and CVs no longer than needed. The plan agreed in December 2026 is 12 months after the last reply or decision. Deleting is done by the owner in the editor. It does not happen by itself yet.
- Do not copy messages, requests or CVs into the repository, tests, issues or chats with AI tools.

## Backups

- History keeps every published change, with Undo.
- For a copy outside Supabase, export `site_content` from the Supabase Table Editor as CSV every few months, and download the `photos` and `papers` buckets.
- The free Supabase plan has no point in time restore. A paused project keeps its data.

## When something goes wrong

**A key or password may have leaked**

1. In Supabase, open Settings, API Keys, and create new keys (or roll the JWT secret for legacy keys). Change the database password if it was exposed.
2. Update the two GitHub secrets, then run the workflow again so the site uses the new key.
3. Remove the key from the repository, and from its history if it was committed.
4. Check Supabase, Authentication, Users for anyone unexpected, and remove them.

**The owner account may be taken over**

1. Reset the password on the Google or SDSU account, and sign out everywhere.
2. In Supabase, Authentication, Users, sign the user out of all sessions.
3. Check History in the editor and undo anything he did not do.

**The site shows something wrong**

Undo the change in History. If the editor cannot be reached, revert the last pull request on GitHub.

## Checklists

**Every pull request**

- [ ] `npm run check:rules`, `npm run check:writing` and `npm test` pass, as does the database job in CI
- [ ] Every new value in markup goes through `esc()`, and every link through `url()` or `linkAttrs()`
- [ ] No new outside host without a Content Security Policy change and a line here
- [ ] Database changes keep Row Level Security, and the owner knows to run `schema.sql` again
- [ ] No real personal data in tests or fixtures

**Going live (once)**

- [ ] Supabase project created in the professor's account, with two step sign in on
- [ ] `schema.sql` run, and `owner_email` correct
- [ ] Sign ups off, owner invited, Site URL and Redirect URLs set to the live `/admin/` address
- [ ] Two GitHub secrets added, the folder built and uploaded to `public_html`, and the yellow demo banner gone on the live editor
- [ ] A backup of the old `public_html` downloaded and kept
- [ ] A test message and a test join request reach the editor
- [ ] From a private window, the draft, messages and CVs cannot be reached

## History of this document

An earlier, much longer draft was written for a planned Firebase and Next.js version with a members only lab app. That plan was replaced (see [decision 0003](../decisions/0003-static-site-and-supabase.md)). The draft and its review log are kept in [archive](archive) for reference. Their threat model still applies in spirit, but their rules are written for a different system.

## Email alerts (`apps/portfolio/supabase/functions/notify`)

- Runs only when called with the `x-webhook-secret` header that matches the `WEBHOOK_SECRET` Supabase secret, compared in constant time.
- Reacts only to new rows in `messages` and `join_requests`.
- Recipients come from `settings` (`alert_email_1` to `alert_email_5`, else `owner_email`), never from the visitor's text. At most five.
- Visitor text is escaped in the email body, newlines are removed from the subject, and reply-to is set only to a valid single address.
- `RESEND_API_KEY`, `WEBHOOK_SECRET` and the service role key live only in Supabase secrets. `npm run check:notify` tests these rules without sending mail.
