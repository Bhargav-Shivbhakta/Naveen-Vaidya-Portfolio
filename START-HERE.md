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
- **Part B** puts the sites online, with the editor saving for every visitor. Plan about one hour, once.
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

You do each step once. Steps B1 to B4 happen in your own accounts, so only you hold the passwords. Nobody else needs them, and they never go into the code.

### B1. Put a copy of the repository in your GitHub account

The site address comes from the GitHub account that owns the repository. For the DiMoLab account it is `https://dimolab.github.io/Naveen-Vaidya-Portfolio/`.

1. Sign in to GitHub as **DiMoLab** and open **github.com/new/import**.
2. Paste the address of Bhargav's repository, `https://github.com/Bhargav-Shivbhakta/Naveen-Vaidya-Portfolio`.
3. Set **Owner** to DiMoLab and **Repository name** to `Naveen-Vaidya-Portfolio`, with the same capital letters, and choose **Public**.
4. Press **Begin import** and wait until it says it is done.
5. Open **Settings**, **Collaborators**, **Add people**, and add Bhargav with **Write** access so he can keep maintaining the code.

Keep the name `Naveen-Vaidya-Portfolio`. If it ever changes, the line `const base = process.env.BASE ?? '/Naveen-Vaidya-Portfolio/';` in `apps/portfolio/vite.config.js` must change to match.

A custom address such as a university domain is possible later. Ask SDSU IT for the DNS record and add it under **Settings**, **Pages**, **Custom domain**.

### B2. Create the online database

Follow [apps/portfolio/supabase/README.md](apps/portfolio/supabase/README.md) from step 1 to step 6. It takes about 20 minutes and is free with no payment card.

Running `schema.sql` in step 2 of that guide creates everything both sites need.

- The live and draft copies of every page, with History and Undo
- The Messages inbox for the Contact page
- The Join requests inbox, with private CV storage and a limit of one request per email every 30 days
- Public folders for photos and paper PDFs

The owner email is set to `nvaidya@sdsu.edu`. Only that address can change the site or read messages, requests and CVs.

### B3. Add the two public keys to GitHub

This is step 6 of the Supabase guide. In GitHub, open **Settings**, **Secrets and variables**, **Actions** and add

- `VITE_SUPABASE_URL` with the Project URL
- `VITE_SUPABASE_ANON_KEY` with the **anon public** key

Never paste the **service_role** key or the database password anywhere, in GitHub, in a file or in an email. They open every lock.

### B4. Turn on GitHub Pages

1. In GitHub, open **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.

### B5. Build and publish the site

Bhargav merges his latest work into `main` before you import, so your copy starts complete.

1. Open **Actions** in your repository. If GitHub asks, press **I understand my workflows, go ahead and enable them**.
2. Open **Build, test and deploy**, press **Run workflow**, keep the branch on **main**, and press **Run workflow** again.
3. Wait for the green check, about five minutes. It checks the rules, the writing, the database security and every page before it publishes.

After this, every change to `main` builds and publishes by itself.

### B6. Check it works

1. Open `https://<owner>.github.io/Naveen-Vaidya-Portfolio/admin/`. The yellow demo banner should be gone.
2. Sign in with Google or with your SDSU email.
3. Change one word on the Home page and press **Publish changes**.
4. Open the public site in a private window. The new word should be there.
5. Send a message from the Contact page and a test request from Join the lab. Both should show up in the editor.

If all five work, the sites are live and yours.

---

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
| Read join requests and CVs | Join requests. Set a status and reply from there |
| Read contact messages | Messages |
| Undo a mistake | History, then **Undo** next to the change |

**Preview** shows the draft before anyone else sees it. Nothing goes public until you press **Publish changes**.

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
| Sign in sends you to a blank page | In Supabase, **Authentication**, **URL Configuration**, the Site URL must match your `/admin/` address exactly |
| "…which is not the owner of this website" | You signed in with an address other than the owner email. See step 3 of the Supabase guide |
| The site shows a 404 page | Pages is not set to GitHub Actions (B4), or the first build is still running under **Actions** |
| A build shows a red cross | Open it under **Actions** and read the first red line. Send that line to Bhargav |

## For whoever maintains the code

- Rules for changes are in [CONTRIBUTING.md](CONTRIBUTING.md). Security reporting is in [SECURITY.md](SECURITY.md).
- `npm test` runs the browser tests. Run `npx playwright install chromium` once before the first time.
- `npm run check:writing` checks the site text against the writing rules in [docs/content/writing-rules.md](docs/content/writing-rules.md).
- `npm run check:rules` checks for secrets, broken content and missing safeguards. The rules themselves are in [AGENTS.md](AGENTS.md).
- Facts that still need the professor's confirmation are listed in [docs/content](docs/content).
