# How I built my Life Dashboard with Claude Code

This is the full workflow, step by step, from "I have an idea" to "an app on my iPhone that sends me reminders". I'm writing it to look back on, and to use as the script for a YouTube video.

**What I ended up with:**
- **The app:** a personal dashboard with a weekly habit tracker, a budget planner, a daily to-do list, a gym schedule and an AI chat assistant.
- **Where it lives:** a real website at `https://mukilmm29.github.io/dashboard/`.
- **On my iPhone:** it's installed like an app and sends **3 reminders a day**.
- **Sync:** my laptop and iPhone stay in sync automatically.
- **Cost:** ₹0. GitHub Pages and Supabase are both free at this size.

---

## The big picture (good opening slide for the video)

```
   ┌────────────┐   edits code   ┌────────────┐   hosts website   ┌───────────────┐
   │ Claude Code│ ─────────────► │   GitHub   │ ────────────────► │ GitHub Pages  │
   │ (the AI)   │   git push     │ (the code) │                   │ (the website) │
   └────────────┘                └────────────┘                   └───────┬───────┘
          │                                                               │ open in browser
          │ connector (SQL, deploy)                                       ▼
          ▼                                                    ┌────────────────────┐
   ┌──────────────────────────────┐   sync data / login        │ Laptop + iPhone    │
   │ Supabase                     │ ◄────────────────────────► │ (same app, synced) │
   │ • database (my data)         │                            └────────────────────┘
   │ • login (email + password)   │   push notifications ▲
   │ • reminder sender (function) │ ─────────────────────┘ (via Apple)
   │ • timer: every 5 min         │
   └──────────────────────────────┘
```

**Three free services, each with one job:**
1. **GitHub** stores the code. **GitHub Pages** turns it into a website.
2. **Supabase** is the "backend": login, the database where my data is saved, and a small server program that sends reminders.
3. **Claude Code** is the AI that wrote the code, ran the commands, and connected everything.

---

## Phase 1: Describe the idea (no code yet)

**What I did:** I told Claude Code in plain English what I wanted:
- A **weekly tracker**: gym, AI course study, job applications, outreach, networking, new project.
- A **budget planner**: fixed bills (rent), variable spending (groceries), limits, money left, and a pie chart.
- A **daily to-do list** with ticks, plus a desktop widget if possible.
- "Let me edit everything inside the app, and explain things as we go."

I also attached **2 reference screenshots** (a pink/orange habit tracker and a Notion-style tracker with a smooth "Consistency" graph and % rings) so it could copy the *style*.

**What Claude did:**
- Built everything as **one file, `index.html`**. HTML is the structure, CSS is the look, JavaScript is the behaviour.
- Used **no frameworks** (no React etc.). Just open the file in a browser and it works.
- Saved data in the browser's **localStorage**, a small storage box inside the browser.
- Drew the charts by hand in **SVG**: donut, rings, the smooth line graph and bar charts.
- Made pages switch with the address bar: `#week`, `#budget`, `#today`, `#gym`, `#settings`. Adding `#widget` gives a tiny to-do window for the desktop.

**Lesson for the video:** You don't need to know how to code. Be specific about **what** you want, and **show pictures** of the style you like.

---

## Phase 2: Iterate, adding features one message at a time

Each of these was **one chat message** from me:

| My message (simplified) | What Claude added |
|---|---|
| "Add graphs like this example, make it interactive" | Consistency line chart (14/30/90/365-day switch) and Day/Week/Month/Year % rings |
| "Add a Gym tab with my Push/Pull/Legs plan" (2 photos of my plan) | Gym page with a weekly tracker starting next Monday, a daily exercise list with sets/reps/weight, and a **YouTube "how to" link for every exercise** |
| "Add a chat box where an AI can edit or add things" | 💬 AI assistant inside the app (details below) |

**How the in-app AI works:**
- It uses the **Claude API** with my own API key. The key is saved only on my device and never goes into backups.
- The AI gets **"tools"**: functions like `add_todos`, `log_expense`, `tick_habit` and `gym_exercise`. When I type "add 3 job applications to today", Claude calls `add_todos` and the app updates.
- It also has **web search**, so it can look up new exercises, ideas and so on.

**Lesson:** Build in **small steps**. Test after each one, then ask for the next thing.

---

## Phase 3: "How do I get this on my iPhone with notifications?"

This was the biggest step. Claude explained the options:

- **Option A:** publish it as a Claude artifact. That's simpler, but limited.
- **Option B:** my own website plus a small free backend. I chose this. 

**Why a backend is needed:**
- localStorage lives in *one* browser, so the phone and laptop wouldn't share data. We need a **cloud database**.
- A notification must be sent **from a server**, even when the app is closed. We need a **server and a timer**.
- iPhone only allows web notifications for websites **added to the Home Screen** (iOS 16.4+).

**What Claude added to the app:**
- **PWA files** make the website installable like an app:
  - `manifest.webmanifest`: app name, icon, and full-screen mode.
  - `sw.js`: the "service worker", which runs in the background and receives notifications.
  - `icons/`: app icons that Claude generated with a script.
- **A phone layout:** a bottom tab bar on small screens.
- **Sync code:** login, upload on every change, and download when the app opens or every 30s. The newest change wins.
- **A Settings page:** account, notifications, reminders, AI key and backup.

---

## Phase 4: Set up Supabase (the backend)

1. **Create an account** at supabase.com, then **New project** (I picked a region near India).
2. **Create the database tables:** SQL Editor, then **+ New**, paste `supabase/setup.sql`, then **Run**. That creates 4 tables:
   - `dashboard`: all my data as one JSON blob, one row per user.
   - `push_subscriptions`: which devices get notifications.
   - `reminders`: what to remind and when.
   - `app_secrets`: the notification keys. The server makes these itself.
   - **RLS (Row Level Security)** is ON for all of them, so each user can only see **their own** rows.
3. **The reminder sender ("Edge Function"):** Edge Functions, then **Deploy new function**, paste `supabase/send-reminders.ts`, and name it `send-reminders`.
   - It has 3 jobs: give the app the public notification key, send a test notification, and send the due reminders.
   - **Verify JWT: OFF** (the function checks who you are itself).
4. **The timer:** run `supabase/schedule.sql`. It uses **pg_cron**, which calls the function **every 5 minutes**.
5. **Connect the app to Supabase:** I gave Claude the **Project ID** and the **publishable key**. The publishable key is safe to be public. Claude put both into `config.js`.

**Errors we hit (good "real life" moment for the video):**
- `Too small: expected string…`: I clicked Run with an empty editor. Paste the code first!
- A "destructive operation" warning: harmless here (it only says `drop policy if exists`).
- `No key set vapidDetails.publicKey`: new Supabase projects name the secret key differently (`SUPABASE_SECRET_KEYS`). Claude **fixed the function code** to handle both names.
- `permission denied for table app_secrets`: new projects don't auto-grant table access. Fixed with 3 `grant` lines, now also in `setup.sql`.

**Lesson:** Errors are normal. Copy the **exact error text** to Claude, and it finds the cause.

---

## Phase 5: Put it online with GitHub (Claude did this for me)

1. Claude **installed Git and GitHub CLI** using `winget`, Windows' built-in installer.
2. I signed in **once**: `gh auth login` in the terminal, which opened GitHub in my browser and asked me to click Authorize.
3. Claude then ran:
   ```powershell
   gh repo create dashboard --public --description "My Life Dashboard"
   git init; git add -A; git commit -m "My Life Dashboard..."
   git remote add origin https://github.com/mukilmm29/dashboard.git
   git push -u origin main
   ```
4. **Turning on GitHub Pages:**
   ```powershell
   gh api -X POST repos/mukilmm29/dashboard/pages -f "source[branch]=main" -f "source[path]=/"
   ```
   About a minute later, the site was live at **https://mukilmm29.github.io/dashboard/**.
5. Claude showed each step **live** in the browser panel: the empty repo, then the files, then the build, then the live site.

**Every later change works the same way:**
```powershell
git add -A
git commit -m "what changed"
git push
```
About a minute later, the website updates on all devices.

---

## Phase 6: Connect Supabase to Claude (the "connector")

- I clicked **Connect** on the Supabase connector card in Claude and authorized it. No passwords were shared.
- **Claude could now work on Supabase directly:**
  - **Run SQL:** it fixed the permissions.
  - **Check security:** all 4 tables were protected.
  - **Check the timer:** it was running every 5 minutes and succeeding.
  - **Deploy the reminder function** itself, with no copy-pasting from me.
  - **Read the database** to confirm my data synced and my iPhone registered.

**Lesson:** **Connectors** let Claude act inside other services (GitHub, Supabase, Gmail, Notion…) instead of telling you what to click.

---

## Phase 7: Laptop and iPhone setup

**On the laptop:**
1. Open `https://mukilmm29.github.io/dashboard/`, then **⚙️ Settings**, then **Create account**.
2. A confirmation email arrived. The link opened "site can't be reached", because Supabase's **Site URL** was still `localhost`. The account **was** confirmed anyway, so I just clicked **Sign in**.
   - *Fix for later:* in Supabase, set **Authentication → URL Configuration → Site URL** to the website address.
3. It showed **✓ Synced**. Claude checked the database: 6 habits and a 7-day gym plan were saved.

**On the iPhone:**
1. Open **Safari** at the same link, then **Share → Add to Home Screen**.
2. Open the app **from the Home Screen icon**. That's required for notifications.
3. **Settings → Sign in**, using the same account. All my data appeared.
4. **🔔 Turn on notifications → Allow**, then **Send test notification**. It arrived.

---

## Phase 8: Customise the reminders

I asked for: **"tasks + habits in all 3 reminders, workout at lunch and night"**. Claude:
1. Added 2 new reminder types to the function:
   - **Check-in:** tasks + habits.
   - **Check-in + workout:** also shows today's gym exercises left. It's skipped on rest days and before the plan starts.
2. **Deployed** the function through the Supabase connector.
3. Updated the app's buttons and **pushed** to GitHub.
4. **Created my 3 reminders** straight in the database (India time):

| Time | Notification |
|---|---|
| 🌅 08:00 | ✅ tasks left · 📅 habits to tick |
| 🍱 13:00 | ✅ tasks left · 📅 habits to tick · 🏋️ workout: X of Y exercises left |
| 🌙 21:00 | same as lunch |

---

## Files in the project (what each one does)

| File | Job |
|---|---|
| `index.html` | The whole app: pages, design, charts, sync, AI chat |
| `config.js` | The Supabase address and public key |
| `manifest.webmanifest` | Makes it installable: name, icon, full screen |
| `sw.js` | Background worker: offline cache and receiving notifications |
| `icons/` | App icons |
| `supabase/setup.sql` | Creates tables, security rules and permissions |
| `supabase/send-reminders.ts` | The server program that sends reminders |
| `supabase/schedule.sql` | The every-5-minutes timer |
| `SETUP-PHONE.md` | The setup guide |

---

## Tips I learned (good ending for the video)

1. **Talk normally.** Typos are fine; Claude understands what you mean.
2. **Show screenshots** of styles you like, and of errors you get.
3. **One feature per message.** Test it, then ask for the next.
4. **Paste the exact error text.** That's the fastest way to a fix.
5. **Let Claude do the setup:** installing tools, GitHub and connectors. Sign in yourself, and Claude never needs your passwords.
6. **Ask "why"** whenever something is confusing. It explains.
7. **Keep secrets secret.** The *publishable* key is safe to share; your **API key and passwords are not**. Blur them in the video!

---

## Does the app need my Claude subscription to keep running?

**No.** The app runs on GitHub Pages and Supabase, both free, independent of Claude:
- The website, sync and reminders keep working without Claude.
- The **in-app AI chat** uses a separate **Claude API key**, which is billed separately on console.anthropic.com. It's not part of the Claude subscription.
- I only need Claude Code to **make new changes**. Without it, I can still edit the files by hand and `git push`.
- One thing to watch: free Supabase projects can be **paused after a period of inactivity**. If the app ever stops syncing, open the Supabase dashboard and click **Restore project**.
