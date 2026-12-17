# Start here

This guide is for Dr. Naveen K. Vaidya, or anyone who takes over this repository. It walks you from a fresh copy to a live website that you update yourself, without writing code.

The repository holds two websites and one editor.

| What | Where people see it | What it does |
| ---- | ------------------- | ------------ |
| Personal site | `/` | Home, About, Teaching, News and Contact |
| DiMoLab site | `/dimolab/` | Lab, Research, Publications, People, News and Join the lab |
| Editor | `/admin/` | Changes every word, photo, link, list and section on both sites |

Pick the part you need.

- **Part A** shows the sites on your own computer in about 10 minutes. Nothing goes online.
- **Part B** puts the sites online at nvaidya.sdsu.edu, with the editor saving for every visitor. Plan about one hour, once.
- **Part C** covers everyday use after that.

---

## Part A. See it on your computer

### A1. Install two free tools

1. **Git** from git-scm.com. On a Mac it is usually installed already. Type `git --version` in Terminal to check.
2. **Node.js version 20** from nodejs.org. Choose the LTS installer. Type `node --version` afterwards. It should start with `v20` or higher.

### A2. Get the code

Open Terminal (Mac) or PowerShell (Windows) and run

```
git clone https://github.com/DiMoLab/Naveen-Vaidya-Portfolio.git
cd Naveen-Vaidya-Portfolio
git checkout feat/live-site
```

Before your copy exists (step B1), use Bhargav's address, `https://github.com/Bhargav-Shivbhakta/Naveen-Vaidya-Portfolio.git`, instead. Skip the last line once his work is merged into `main`.

### A3. Start the site

```
cd apps/portfolio
npm ci
npm run dev
```

`npm ci` downloads the building blocks the first time and takes a minute or two. When Terminal shows a local address, open these in your browser.

- Personal site at http://localhost:5173/Naveen-Vaidya-Portfolio/
- DiMoLab site at http://localhost:5173/Naveen-Vaidya-Portfolio/dimolab/
- Editor at http://localhost:5173/Naveen-Vaidya-Portfolio/admin/

To stop the site, press `Ctrl` and `C` together in Terminal.

### A4. Try the editor in demo mode

Without the Supabase keys from Part B the editor runs in demo mode, shown by a yellow banner.

- Sign in with the preview details Bhargav sends you. They only open the demo, and they stop working once Supabase is connected in Part B, when you sign in with Google or your SDSU email instead.
- Every change stays in that one browser on that one computer. Nobody else sees it, and contact messages or join requests are not delivered anywhere.

This is the safe place to explore. Nothing you do here can break the real site.

---

## Part B. Put it online

There are two copies of the same website, and both use the same content.

| Copy | Address | What it is for |
| --- | --- | --- |
| Working copy | `https://dimolab.github.io/Naveen-Vaidya-Portfolio/` | Built by GitHub after every change. You finish the site and edit it here first. Search engines are told to skip it |
| Official site | `https://nvaidya.sdsu.edu/` | On RohanCP, in `public_html`. You upload a ready-made folder when the site is finished, and again whenever the code changes |

Supabase keeps the content you edit, so a change you publish in either editor shows on both copies at once, with no upload.

You do each step once. Passwords stay in your own accounts. Nobody else needs them, and they never go into the code.

### B1. Your copy on GitHub

Your copy is at **github.com/DiMoLab/Naveen-Vaidya-Portfolio**. Give Bhargav access so he can keep maintaining it: **Settings**, **Collaborators**, **Add people**, `Bhargav-Shivbhakta`, **Write**.

### B2. Create the online database

Follow [apps/portfolio/supabase/README.md](apps/portfolio/supabase/README.md) from step 1 to step 6. It takes about 20 minutes and is free with no payment card. In **Authentication**, **URL Configuration**:

- **Site URL**: `https://nvaidya.sdsu.edu/admin/`
- **Redirect URLs**: both editor addresses with two stars at the end, `https://nvaidya.sdsu.edu/admin/**` and `https://dimolab.github.io/Naveen-Vaidya-Portfolio/admin/**`

Running `schema.sql` creates everything both sites need: the live and draft copies with History, the Messages inbox, the Join requests inbox, and folders for photos and paper PDFs. The owner email is `nvaidya@sdsu.edu`. Only that address can change the site or read messages and requests.

### B3. Add the two public keys to GitHub

In GitHub, open **Settings**, **Secrets and variables**, **Actions**, **New repository secret**, and add

- `VITE_SUPABASE_URL` with the Project URL
- `VITE_SUPABASE_ANON_KEY` with the **anon public** key

Never paste the **service_role** key or the database password anywhere.

### B4. Turn on the working copy and build

1. In GitHub, open **Settings**, **Pages**, and under **Source** choose **GitHub Actions**.
2. Open **Actions**. If GitHub asks, press **I understand my workflows, go ahead and enable them**.
3. Open **Build, test and deploy**, press **Run workflow**, keep **main**, and press **Run workflow** again.
4. Wait about five minutes for the green check. It checks the rules, the writing, the database security and every page, then publishes the working copy and builds the folder for RohanCP.

The working copy is now at `https://dimolab.github.io/Naveen-Vaidya-Portfolio/`, and its editor at `/admin/`. Sign in there with your SDSU email, finish the content, and publish. When everything looks right, move on to B5.

The folder for RohanCP is always at this link, and the editor's Dashboard has a **Download website files** button for it:

**https://github.com/DiMoLab/Naveen-Vaidya-Portfolio/releases/download/website/nvaidya-website.zip**

### B5. Back up the current website

1. Sign in at **rohancp.sdsu.edu** and open **File Manager**.
2. Press **Settings** at the top right, tick **Show Hidden Files**, and press **Save**.
3. Open `public_html`, press **Select All**, then **Compress**, choose **Zip Archive**, and name it `old-site-backup.zip`.
4. Select `old-site-backup.zip`, press **Download**, and keep it safe. Then delete it from `public_html`.

### B6. Upload the new website

1. Download `nvaidya-website.zip` from the editor's Dashboard (**Download website files**) or the link in B4.
2. In File Manager, open `public_html` and press **Upload**. Choose `nvaidya-website.zip` and wait for 100 percent.
3. Back in `public_html`, select `nvaidya-website.zip`, press **Extract**, keep the folder as `/public_html`, and press **Extract Files**. Allow it to replace existing files.
4. Delete `nvaidya-website.zip` from `public_html`.

Keep `cv.pdf`, because the site links to it. The old pages (`DiMoLab.html`, `publication.html`, `research.html`, `people.html` and `join.html`) can stay. Visitors who open them are sent to the new pages, so old links and search results keep working.

### B7. Check it works

RohanCP can take up to 15 minutes to show changes. On campus you can see them at once at `https://rohancp.sdsu.edu:88`.

1. Open `https://nvaidya.sdsu.edu/admin/`. The yellow demo banner should be gone.
2. The first time, press **First time here, or forgot your password?**, enter your email, open the link that arrives in the same browser, and choose a password. After that, sign in with your email and password. The same link resets a forgotten password.
3. Change one word on the Home page and press **Publish changes**.
4. Open the site in a private window. The new word should be there.
5. Send a message from the Contact page and a test request from Join the lab. Both should show up in the editor.

If all five work, the sites are live and yours.

## Part C. Everyday use

Everything happens in the editor at `/admin/`. You never need Terminal again.

| To do this | Go here in the editor |
| ---------- | --------------------- |
| Change any text, photo or link | Pick the page in the side menu, edit, then **Publish changes** |
| Hide a section or change the order | The same page. Press **Hide** next to a section (**Show** brings it back), or use the ↑ and ↓ arrows |
| Add a lab member | DiMoLab, People. Set the start and end dates of their program. After the end date they move to Alumni by themselves |
| Show where an alumnus went | Open the person, switch on **Show in Where our alumni went** and fill **Where they are now** |
| Post a story or award | DiMoLab, News |
| Add a paper or attach its PDF | DiMoLab, Publications. **Check for new papers** looks up your ORCID record |
| Read join requests | Join requests. Set a status and reply from there |
| Read contact messages | Messages |
| Undo a mistake | History, then **Undo** next to the change |

**Preview** shows the draft before anyone else sees it. Nothing goes public until you press **Publish changes**.

### When the code changes

Words, photos, people, papers, pages and themes change in the editor and show at once, with no upload. Only changes to the code (by Bhargav, by you through an AI tool, or by anyone else) need an upload.

1. The change is merged into `main` on GitHub, and **Actions** shows a green check. The working copy updates by itself.
2. The editor's Dashboard says **A newer version is ready**. Press **Download website files**.
3. Upload and extract it in `public_html` as in B6. The Dashboard then says your site is up to date.

Uploading once a month also refreshes `llms.txt` and the sitemap, which describe your work to search engines and AI tools.

### Keeping the free database awake

Supabase pauses a free project after a week with no visits. Normal visits keep it running. If it ever pauses, your data stays safe. Sign in at supabase.com and press **Restore project**.

### Backups

History keeps every published change. For an extra copy, open Supabase, **Table Editor**, `site_content` and use **Export to CSV** every few months.

---

## Using an AI tool to change the code

If you or a helper ask an AI tool (Claude, ChatGPT, Copilot or another) to change the website's code, tell it to read `AGENTS.md` first. Many tools do this by themselves. That file holds the rules that keep the site safe and editable, and GitHub checks them again on every change. A change that breaks a rule gets a red cross under **Actions** and cannot go live until it is fixed.

For everyday changes to words, photos, people, papers and pages, you never need an AI tool or code. Use the editor.

## If something goes wrong

| What you see | What to do |
| ------------ | ---------- |
| `node: command not found` | Install Node.js 20 (step A1), then open a new Terminal window |
| `npm ci` fails | Make sure you ran `cd apps/portfolio` first |
| The editor still shows the yellow demo banner online | The keys in B3 are missing or misspelled. Fix them, then open **Actions**, the build workflow, **Run workflow** |
| The password or sign in link brings you back to Sign in | Use the code in the email instead ("I have a code from a password email"). To stop it happening, replace the Reset Password and Magic Link email templates in Supabase as `apps/portfolio/supabase/README.md` step 4 shows. Supabase's own links only work in the browser that asked for them, and SDSU's email scanner can use them up before you click |
| Sign in sends you to a blank page | In Supabase, **Authentication**, **URL Configuration**, the Site URL must match your `/admin/` address exactly |
| "…which is not the owner of this website" | You signed in with an address other than the owner email. See step 3 of the Supabase guide |
| The site still shows the old pages | Wait 15 minutes for RohanCP, then refresh. Check that you extracted into `public_html` itself, not into a new folder inside it |
| The link in B4 says Not Found | The first build has not finished. Check **Actions** for the green check |
| A build shows a red cross | Open it under **Actions** and read the first red line. Send that line to Bhargav |

## For whoever maintains the code

- Rules for changes are in [CONTRIBUTING.md](CONTRIBUTING.md). Security reporting is in [SECURITY.md](SECURITY.md).
- `npm test` runs the browser tests. Run `npx playwright install chromium` once before the first time.
- `npm run check:writing` checks the site text against the writing rules in [docs/content/writing-rules.md](docs/content/writing-rules.md).
- `npm run check:rules` checks for secrets, broken content and missing safeguards. The rules themselves are in [AGENTS.md](AGENTS.md).
- Facts that still need the professor's confirmation are listed in [docs/content](docs/content).
