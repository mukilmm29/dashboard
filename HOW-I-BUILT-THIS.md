# How I built my Life Dashboard with Claude Code
### (explained for someone who knows nothing about coding)

This is the full story of how I went from "I have an idea" to "a real app on my iPhone that sends me reminders". I'd never built anything like this before. Every tech word is explained the first time it shows up, so you can read it top to bottom and follow along.

---

## 0. What I ended up with

- **The app:** a personal **dashboard**, a screen that shows my whole life in one place:
  - 📅 **Weekly tracker:** tick off gym, study, job applications and more, with progress charts.
  - 💰 **Budget planner:** rent, bills, groceries, how much money is left, and a pie chart.
  - ✅ **Daily to-do list.**
  - 🏋️ **Gym schedule:** my workout plan, with a YouTube "how to" video for each exercise.
  - 💬 **AI assistant:** I type "add 3 tasks for today" and it does it.
- **Where it lives:** a real website, `https://mukilmm29.github.io/dashboard/`.
- **On my iPhone:** it sits on the Home Screen like a normal app.
- **Sync:** a change on my laptop shows up on my phone, and the other way round.
- **Reminders:** 3 notifications a day (morning, lunch, night).
- **Cost:** ₹0.

---

## 1. The words you need to know first

Read this section once and the rest will make sense.

### Claude Code
**Claude** is an AI made by a company called Anthropic. You chat with it like a person.
**Claude Code** is a version of Claude that can **actually do things on your computer**: create files, write code, install programs and run commands. Normal chat AIs can only *tell* you what to do. Claude Code *does it*, and shows you each step.

> 🧠 Think of it as a skilled friend sitting at your laptop. You say what you want; they build it while explaining.

### Code, HTML, CSS, JavaScript
**Code** is a set of written instructions a computer follows. Websites are made from three kinds:
- **HTML:** the *structure* (the headings, buttons, boxes).
- **CSS:** the *look* (colours, fonts, spacing).
- **JavaScript:** the *behaviour* (what happens when you click, charts, saving).

My whole app is one file called `index.html` that contains all three.

### Browser
The program you use to see websites: Chrome, Edge, Safari.

### Website vs. a file on my laptop
A file on my laptop can only be opened **on my laptop**.
A **website** lives on a computer on the internet (a **server**), so **any device** can open it with a link.

### Hosting
**Hosting** means putting your website on a server so anyone with the link can open it. **GitHub Pages** does this for us, for free.

### GitHub
**GitHub** is a website that **stores code online**, like Google Drive but made for code.
- It keeps **every version** of your files, so you can always go back.
- It's where programmers share and back up projects.
- It has a free feature called **GitHub Pages** that turns your code into a live website.

### Repository (repo)
A **repository**, or "repo", is **one project folder on GitHub**. Mine is called `dashboard`, at `github.com/mukilmm29/dashboard`. It holds all my app's files.

### Git, commit, push
**Git** is the program on your laptop that sends files to GitHub and tracks changes.
- **Commit** = "save a snapshot of my files, with a note of what changed". It's like a save point in a game.
- **Push** = "upload my snapshots to GitHub".

### Supabase
**Supabase** is a free online service that gives an app a **backend**.

**Backend** means the hidden part of an app that runs on the internet, not on your device. Every real app has one: Instagram stores your photos on its backend, not just on your phone.

I needed Supabase for 3 things my website alone could **not** do:
1. **Login:** an account (email + password), so the app knows the data is *mine*.
2. **A database:** an online place to **store my data**, so my laptop and phone see the same thing. Without it, the data stays stuck inside one browser on one device.
3. **Sending reminders:** a notification has to be sent **by a computer that is always on**, even when my phone app is closed. Supabase runs a small program for me every 5 minutes that checks "is it time for a reminder?" and sends it.

> 🧠 **GitHub = where the app lives. Supabase = where my data lives, plus the "alarm clock" that sends reminders.**

### Database, table, SQL
- A **database** is an organised storage place for data, like an Excel file in the cloud.
- A **table** is one sheet in it, with rows and columns.
- **SQL** is the language used to talk to a database ("create this table", "show me these rows").

### Edge Function
A small program that runs **on Supabase's computers**, not on my phone. Mine is called `send-reminders`.

### Cron / timer
**Cron** is a timer that runs something on a schedule. Mine says: "every 5 minutes, run `send-reminders`".

### Push notification
The pop-up message on your phone's lock screen. "Push" means the server *pushes* it to you; your app doesn't need to be open.

### PWA (Progressive Web App)
A **website that can be installed like an app**: it gets an icon on your Home Screen, opens full-screen, and can get notifications. On iPhone you install one with **Safari → Share → Add to Home Screen**.

### API and API key
An **API** is a way for one program to talk to another. My app talks to the **Claude API** so the AI chat works.
An **API key** is a secret password that lets your app use an API. **Never share it or show it on video.**

### Connector
A **connector** links Claude to another service (GitHub, Supabase, Gmail…) so Claude can work **inside** it directly, instead of telling you where to click.

### Terminal / PowerShell
A window where you type commands instead of clicking. Claude Code uses it to install things and run Git.

---

## 2. The big picture: how it all connects

```
 ME ──talks to──► CLAUDE CODE ──writes──► the app's files (index.html etc.)
                       │
                       ├──git push──► GITHUB repo "dashboard"  (stores the code)
                       │                     │
                       │                     └─► GITHUB PAGES  (turns it into a website)
                       │                                  │
                       │                                  ▼
                       │                   my LAPTOP and my IPHONE open the website
                       │                                  │
                       │                                  │ login + save/load my data
                       │                                  ▼
                       └──connector──► SUPABASE  (login, database, reminder program,
                                                  5-minute timer) ──► notifications ──► 📱
```

---

## 3. Step by step: everything we did

### Step 1: I described what I wanted, in plain English
I typed into Claude Code something like:
> "Make me an app with a weekly tracker (gym, AI course, job applications, outreach, networking, new project), a budget planner with a pie chart, and a daily to-do list. I want to edit everything inside the app."

I also **attached 2 screenshots** of designs I liked, so Claude could copy the style (dark theme, pink/orange colours, smooth graph, % circles).

**What Claude did:**
- Created **`index.html`**, the whole app in one file.
- Saved my data in the browser's **local storage**, a small storage box inside the browser on that one device.
- Opened it in a **preview panel** next to the chat, so I could see it immediately.

✅ **Lesson:** you don't need to code. Say *what* you want, and show pictures.

---

### Step 2: I added features one message at a time
| What I asked | What Claude added |
|---|---|
| "Add graphs like this example" | A smooth "consistency" graph and Day/Week/Month/Year progress circles |
| "Add a Gym tab with my plan" (2 photos of my workout plan) | A gym page: weekly tracker, every exercise with sets/reps/weight, and a YouTube link for each |
| "Add a chat box where an AI can edit or add things" | 💬 AI assistant inside the app |

**How the AI assistant works:** the app sends my message to the **Claude API**. Claude can use "**tools**", small actions Claude Code wrote, like "add a to-do", "log an expense" and "tick a habit". So when I type "I spent ₹300 on groceries", the AI calls the "log expense" tool and the budget page updates. It can also **search the web**.

✅ **Lesson:** build in small steps. Look at the result, then ask for the next thing.

---

### Step 3: "How can I use this on my phone with reminders?"
Claude explained the problem:
- The app was **just a file on my laptop**. My phone can't open it.
- The data was stuck in **one browser**, so there was no syncing.
- Reminders need **a computer that's always on** to send them.

**The solution (I picked "Option B, my own website"):**
- **GitHub Pages** puts the app online as a website.
- **Supabase** provides login, the online database and the reminder sender.
- **PWA** makes the website installable on the iPhone with notifications.

**Claude added these files:**
- `manifest.webmanifest`: tells the phone the app's name and icon, and to open full-screen.
- `sw.js`: a **service worker**, a little helper that runs in the background on the phone and shows notifications when they arrive.
- `icons/`: the app icon (Claude drew it with a small script).
- `config.js`: the address of *my* Supabase project, so the app knows where to save data.
- Code in `index.html` for login, saving to Supabase and loading from Supabase.

---

### Step 4: I created accounts (the only things only I can do)
1. **Supabase:** signed up at supabase.com, clicked **New project**, gave it a name and picked a region near India.
2. **GitHub:** signed up at github.com.

Claude never asked for my passwords. I always signed in myself.

---

### Step 5: Set up Supabase (the backend)
**5a. Create the tables.** In Supabase I opened **SQL Editor**, clicked **+ New**, pasted the code from `supabase/setup.sql` and clicked **Run**. It made 4 tables:

| Table | What it stores |
|---|---|
| `dashboard` | All my app data (habits, budget, to-dos, gym) |
| `push_subscriptions` | Which of my devices should get notifications |
| `reminders` | What to remind me about, and when |
| `app_secrets` | Secret keys the reminder program uses to send notifications |

It also switched on **Row Level Security (RLS)**, a lock that makes sure **each person can only see their own rows**.

**5b. Create the reminder program.** In Supabase, **Edge Functions → Deploy new function**, I pasted the code from `supabase/send-reminders.ts`, named it `send-reminders`, and turned **Verify JWT** OFF (the program checks who's calling by itself).

**5c. Create the 5-minute timer.** I ran `supabase/schedule.sql` in the SQL Editor. Now Supabase runs the reminder program every 5 minutes.

**5d. Tell the app where my Supabase is.** I gave Claude my **Project ID** and **publishable key**. This key is *meant* to be public; it only lets the app talk to Supabase, and the RLS lock still protects my data. Claude put them into `config.js`.

> **📄 Code used in Step 5, where it went, and why**
>
> | Code (file → part) | Where it went | Why |
> |---|---|---|
> | `supabase/setup.sql` → `create table … dashboard` | Supabase **SQL Editor** → Run | One row per person holding **all** my app data as one bundle, so laptop and phone read the same thing |
> | `supabase/setup.sql` → `create table … push_subscriptions` | SQL Editor | Remembers each device's "notification address", so the server knows where to send |
> | `supabase/setup.sql` → `create table … reminders` | SQL Editor | Stores *what* to remind me about, *what time*, *which days* and *my time zone* |
> | `supabase/setup.sql` → `create table … app_secrets` | SQL Editor | Holds the secret notification keys and the timer's password. Nobody using the app can read it |
> | `supabase/setup.sql` → `enable row level security` + `create policy "own …"` | SQL Editor | The **RLS lock**: a logged-in user can only see rows where `user_id` is their own |
> | `supabase/setup.sql` → `grant …` / `revoke …` | SQL Editor | Gives the app the normal powers (read, add, change, delete) and takes away dangerous ones, like wiping a whole table |
> | `supabase/send-reminders.ts` | **Edge Functions** → Deploy → named `send-reminders` | The reminder program. Every 5 minutes it checks "is a reminder due?", builds the message (tasks left, habits, workout) and sends it to my phone |
> | `supabase/send-reminders.ts` → `setupKeys()` | inside the Edge Function | Creates the notification keys (called **VAPID keys**) the first time, and saves them in `app_secrets` |
> | `supabase/send-reminders.ts` → `buildMessage()` | inside the Edge Function | Writes the text, e.g. "✅ 2 tasks left · 📅 Habits to tick: Gym" |
> | `supabase/send-reminders.ts` → the `x-cron-secret` check | inside the Edge Function | Only my timer can trigger reminders; anyone else gets "Not allowed" |
> | `supabase/schedule.sql` → `cron.schedule('send-reminders', '*/5 * * * *', …)` | SQL Editor | The **5-minute alarm clock**. `*/5 * * * *` means "every 5 minutes, every hour, every day" |
> | `config.js` → `supabaseUrl`, `supabaseKey` | GitHub repo, loaded by the website | Tells the app *which* Supabase project is mine |
> | `index.html` → `initCloud()` | the app | Connects to Supabase and checks if I'm logged in |
> | `index.html` → `pullCloud()` / `pushCloud()` | the app | **Sync.** Download my data when the app opens; upload it a moment after every change |
> | `index.html` → `enablePush()` | the app | The "Turn on notifications" button. It asks the phone for permission and saves the device in `push_subscriptions` |
> | `index.html` → `loadReminders()` | the app | Shows my reminders in Settings and moves them to my phone's current time zone (India → Australia) |
> | `sw.js` → `push` event | the website (service worker) | Wakes up in the background on my phone and shows the notification, even when the app is closed |

---

### Step 6: Put the app on GitHub and make it a website
I asked: *"Can you connect to my GitHub and do this?"* Claude:
1. **Installed Git and GitHub CLI** (a tool for controlling GitHub from the terminal).
2. Asked me to **sign in once**. A browser page opened and I clicked **Authorize**.
3. **Created the repo** `dashboard` on my GitHub account.
4. **Committed** all the files (a save point named "My Life Dashboard…") and **pushed** them up.
5. **Turned on GitHub Pages.** About a minute later the website was live.
6. Showed every step **live** in the browser panel: an empty repo, then files appearing, then the site building, then the live site.

> **📄 Code and commands used in Step 6, where they went, and why**
>
> | Code / command | Where it ran | Why |
> |---|---|---|
> | `winget install Git.Git` and `winget install GitHub.cli` | My laptop's terminal (PowerShell) | Installs **Git** (makes save points and uploads) and **GitHub CLI** (`gh`, controls GitHub from the terminal) |
> | `gh auth login` | Terminal → opened a browser page | I clicked **Authorize** once, so Claude could create the repo *without ever seeing my password* |
> | `git init` | Terminal, in the app's folder | Turns the folder into a Git project, so it can track changes |
> | `gh repo create dashboard --public --source . --remote origin --push` | Terminal → GitHub | Creates the `dashboard` repo on my account and uploads the files. It's **public** because free GitHub Pages needs that |
> | `git add …` + `git commit -m "…"` | Terminal | Makes a **save point** with a note, e.g. *"Security: site allow-list…"* |
> | `git push` | Terminal → GitHub | Uploads the save point. **This is what updates the live website** |
> | `gh api -X POST repos/mukilmm29/dashboard/pages` (branch `main`, folder `/`) | Terminal → GitHub (same as repo → Settings → Pages) | Switches on **GitHub Pages**: "show these files as a website" at `mukilmm29.github.io/dashboard` |
> | `sw.js` → `const CACHE = 'dashboard-v5'` | In the repo | The phone keeps a copy of the app for speed. Changing this name on every update tells phones "throw the old copy away and fetch the new one" |
> | `manifest.webmanifest` | In the repo | Name, icon and black colour for "Add to Home Screen" on the iPhone |
> | `index.html` → `<meta http-equiv="Content-Security-Policy" …>` | In the repo | The **allow-list**: the app may only talk to my Supabase, the Claude AI, the exchange-rate site and the code library site. If anything ever tried to send my data elsewhere, the browser blocks it |
> | `.claude/launch.json` | **Only on my laptop, never pushed** | Starts a local preview server so I can see changes *before* they go online |
>
> 🔁 **My update routine since then:** Claude edits `index.html` → shows me in the preview → I say "upload" → `git commit` + `git push` → about 1 minute later the website (and my phone) has the new version.

---

### Step 7: Connected Supabase to Claude (a connector)
Instead of me copy-pasting into Supabase, I clicked **Connect** on the Supabase connector in Claude and approved it. Now Claude could, by itself:
- **Run SQL:** it fixed a permissions problem.
- **Check security:** all tables were locked properly.
- **Check the timer:** it was running every 5 minutes.
- **Update the reminder program.**
- **Look in the database** to confirm my data and phone were connected.

> **📄 What Claude ran through the Supabase connector, and why**
>
> | Connector action | Code it ran | Why |
> |---|---|---|
> | `execute_sql` | `grant select, insert, update, delete on … to authenticated, service_role;` | Fixed "permission denied". New projects don't give tables these permissions automatically |
> | `execute_sql` | `insert into reminders (…) values ('daily', '08:00', …), ('daily_gym', '13:00', …), ('daily_gym', '21:00', …)` | Created my 3 daily reminders |
> | `deploy_edge_function` | the whole `supabase/send-reminders.ts` | Uploaded new versions of the reminder program (v3: combined messages; v4: password check) |
> | `apply_migration` → `harden_grants_and_cron_secret` | `revoke truncate …` + create `cron_secret` + re-create the timer with the `x-cron-secret` header | The **security fix**: no table wiping, and only my timer can trigger reminders |
> | `get_advisors` | Supabase's built-in security scan | Checked for unlocked tables and other risks |
> | `execute_sql` | `select … from pg_policies` / `cron.job` | Checked that the RLS locks and the 5-minute timer exist |

---

### Step 8: Errors we hit, and how we fixed them
Errors are normal. Every time, I **copied the exact error** to Claude and it fixed it.

| Error | What it meant | Fix |
|---|---|---|
| `Too small: expected string…` | I clicked Run with an empty SQL editor | Paste the code first |
| "Destructive operation" warning | Supabase warns about any "delete"-type command | Safe here; it only removed an old rule if it existed |
| `No key set vapidDetails.publicKey` | New Supabase projects name their secret key differently | Claude updated the reminder program |
| `permission denied for table app_secrets` | New projects don't give table access automatically | Claude ran 3 "grant permission" lines |
| Confirmation email → "site can't be reached" | Supabase's sign-up link pointed to a test address | Account was confirmed anyway; I just clicked Sign in |

---

### Step 9: Set up my laptop
1. Opened `https://mukilmm29.github.io/dashboard/` (and bookmarked it).
2. **⚙️ Settings → Create account** with my email and a new password.
3. Clicked the confirmation email, came back and clicked **Sign in**.
4. Saw **✓ Synced**. Claude checked the database and my data was there.

### Step 10: Set up my iPhone
1. Opened the **same link in Safari**.
2. **Share button → Add to Home Screen → Add.**
3. Opened the app **from the Home Screen icon**. Notifications only work this way.
4. **⚙️ Settings → Sign in** with the same account. All my data appeared.
5. **🔔 Turn on notifications → Allow.**
6. **Send test notification.** "✅ Notifications work!" popped up. 🎉

### Step 11: Customised my reminders
I said: *"tasks + habits in all 3 reminders, workout at lunch and night"*. Claude changed the reminder program, uploaded it, and created them:

| Time | Notification shows |
|---|---|
| 🌅 08:00 | Tasks left + habits to tick |
| 🍱 13:00 | Tasks left + habits + workout progress |
| 🌙 21:00 | Same as lunch |

---

## 4. What's in my GitHub repo, and why

There is **one repo**: `github.com/mukilmm29/dashboard`. It does **two jobs at once**:
1. **It stores the code**, the master copy, with history and a backup.
2. **It is the website.** GitHub Pages reads these exact files and shows them at `mukilmm29.github.io/dashboard`.

So whenever Claude changes a file and **pushes** it, the website updates by itself about a minute later, on the laptop *and* the phone.

| File / folder | What it is | Why it's needed |
|---|---|---|
| `index.html` | The whole app | Everything you see and click |
| `config.js` | My Supabase address + public key | So the app knows where to log in and save data |
| `manifest.webmanifest` | App info card | Lets iPhone install it with a name and icon |
| `sw.js` | Background helper (service worker) | Receives and shows notifications; helps it load fast |
| `icons/` | App icons | The picture on my Home Screen |
| `supabase/setup.sql` | Database setup code | Creates the tables and security locks (a copy, in case I ever rebuild) |
| `supabase/send-reminders.ts` | Reminder program code | A copy of what runs on Supabase |
| `supabase/schedule.sql` | Timer setup code | A copy of the every-5-minutes timer |
| `SETUP-PHONE.md` | Setup instructions | A guide to redo the setup |
| `HOW-I-BUILT-THIS.md` | This document | To remember the workflow and make my video |

**Why the `supabase/` files are on GitHub too:** the real versions live in Supabase, but keeping copies on GitHub means they're **backed up** and I could rebuild everything from scratch.

**Is it safe that the repo is public?** Yes. There are no passwords or secret keys in it. The Supabase "publishable" key is designed to be public, and my data is protected by the login and the RLS lock.

---

## 5. Do I need Claude to keep using the app?

**No.** The app runs on **GitHub + Supabase**, both free, independent of Claude.
- Website, sync and reminders keep working without Claude.
- The **AI chat inside the app** uses its own API key, paid separately. It's not my Claude subscription.
- I only need Claude Code to **make changes** to the app.
- Free Supabase projects can be **paused** if unused for a long time. If syncing stops, open supabase.com and click **Restore project**.

---

## 6. Tips I learned (for the end of the video)

1. **Talk normally.** Typos are fine.
2. **Show screenshots** of styles you like, and of errors.
3. **One feature per message.** Check it, then ask for more.
4. **Paste the exact error.** That's the fastest fix.
5. **Let Claude do the boring setup:** installing tools, GitHub, connectors.
6. **You sign in yourself.** Never type passwords into the chat.
7. **Ask "what does this mean?"** whenever you're lost.
8. **Blur secrets in videos:** your email, API keys, passwords.
