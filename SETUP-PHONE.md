# Put your dashboard on your iPhone (sync + reminders)

About 20–30 minutes, all free. You do the clicking; nothing here needs coding.
If anything on a website looks different from what's written here, ask Claude Code, and paste or describe what you see.

**What you're setting up**

```
 iPhone app  ─┐                                  ┌─ sends reminders every 5 min
              ├──>  Supabase (your cloud data) ──┤
 Laptop      ─┘                                  └─ to your iPhone
        both open the same website on GitHub Pages
```

---

## Step 1: Create the Supabase project (the cloud database)

1. Go to **supabase.com**, then **Start your project**, and sign up (signing in with GitHub is easiest, so do Step 4's GitHub account first if you like).
2. Click **New project**.
   - Name: `dashboard`
   - Database password: let it **generate one** and save it in your password manager (you won't need it in this guide).
   - Region: the one closest to you.
   - Click **Create new project**, then wait about 2 minutes.
3. Left menu, **SQL Editor**, then **New query**. Open the file `supabase/setup.sql`, copy **everything**, paste, and click **Run**. You should see "Success".
4. Left menu, **Authentication**, then **Sign In / Providers**, then **Email**. It's on by default.
   - *Optional, simpler:* turn **off** "Confirm email" so you can sign in straight away without clicking an email link.

## Step 2: Add the reminder sender

1. Left menu, **Edge Functions**, then **Deploy a new function**, then **Via Editor**.
2. Name it exactly: `send-reminders`
3. Delete the example code. Open `supabase/send-reminders.ts`, copy everything, paste it in, and click **Deploy**.
4. Open the function's **Details / Settings** and turn **OFF** "Verify JWT" (sometimes called "Enforce JWT verification"), then save.
   *(Why: the 5-minute timer calls it without signing in. The function only sends reminders that are due, so this is safe.)*

## Step 3: Turn on the 5-minute timer

1. Go to **Project Settings**, then **General**, and copy your **Project ID / Reference ID** (something like `abcdefghijklmno`).
2. Open `supabase/schedule.sql` and replace `YOUR-PROJECT-REF` with it.
3. **SQL Editor**, then **New query**, then paste it and click **Run**.

## Step 4: Connect the app to Supabase

1. In Supabase go to **Project Settings**, then **API** (or **API Keys**), and copy:
   - **Project URL** (`https://….supabase.co`)
   - the **anon / publishable** key (**not** the `service_role` / secret one)
2. Open `config.js` in Notepad and paste them in between the quotes:
   ```js
   supabaseUrl: 'https://abcdefghijklmno.supabase.co',
   supabaseKey: 'eyJhbGciOi…',
   ```
   Save the file. (Or paste both values to Claude Code and it'll fill them in for you. Both are public values, safe to share.)

## Step 5: Put the website online (GitHub Pages)

1. Create a free account at **github.com**.
2. Click **+** (top right), then **New repository**.
   - Name: `dashboard`. It must be **Public** for free Pages. Your *data* stays private in Supabase; only the app code is public.
   - Click **Create repository**.
3. On the new page click **uploading an existing file**. Drag in these files and folders:
   - `index.html`, `config.js`, `manifest.webmanifest`, `sw.js`, and the `icons` folder
   - (the `supabase` folder and this guide are optional; nothing in them is secret)
4. Click **Commit changes**.
5. **Settings**, then **Pages**: Source = **Deploy from a branch**, Branch = **main**, folder **/ (root)**, then **Save**.
6. Wait 1–2 minutes. Your app is at: **`https://YOUR-GITHUB-NAME.github.io/dashboard/`**

> **To update the app later:** upload the changed file again in GitHub (Add file, then Upload files). It replaces the old one, and your phone gets it next time you open the app.

## Step 6: Upload your laptop data first

Your current data lives in your laptop browser, so sign in **from the laptop first** so it goes to the cloud:

1. On the laptop, open your website link (or the `index.html` file), then **⚙️ Settings**, then type your email and a new password, then **Create account**.
   - If you kept "Confirm email" on, click the link in the email first, then **Sign in**.
2. It shows **✓ Synced**. Your data is now in the cloud.
   - If the website version looks empty: open the old `index.html` file on the laptop, **⚙️ Settings**, **⬇️ Download backup**, then on the website **⬆️ Restore backup**.

## Step 7: Install on your iPhone + turn on reminders

1. On the iPhone open **Safari** and go to `https://YOUR-GITHUB-NAME.github.io/dashboard/`
2. Tap **Share** (square with arrow), then **Add to Home Screen**, then **Add**.
3. Open **Dashboard from the Home Screen** (not Safari). Notifications only work this way. Needs iOS 16.4 or newer.
4. **⚙️ Settings**, then **Sign in** with the same email and password. Your data appears.
5. **🔔 Turn on notifications**, then tap **Allow**. Then **Send test notification**: one should pop up.
6. Add reminders, e.g. **🏋️ Gym 7:00**, **✅ Morning to-dos 8:30**, **📅 Evening habits 21:00**. Change times and days by tapping them.

**Done!** Changes on the phone show on the laptop and the other way round, within about 30 seconds (or instantly when you switch back to the app).

---

### If something doesn't work

| Problem | Fix |
|---|---|
| Settings says "Cloud sync isn't connected" | `config.js` isn't filled in, or wasn't uploaded to GitHub |
| "Invalid login credentials" | Wrong password, or the email isn't confirmed yet (Step 1.4) |
| No "Turn on notifications" button on iPhone | Open the app from the **Home Screen icon**, not Safari |
| Test says "No device connected" | Tap **Re-connect this device** |
| Test notification never arrives | Supabase, then Edge Functions, then send-reminders, then **Logs**: copy the error to Claude Code |
| Reminders don't arrive but the test works | Check Step 3 ran without error (the timer) |
| Blocked notifications | iPhone **Settings**, then **Notifications**, then **Dashboard**, then Allow |
