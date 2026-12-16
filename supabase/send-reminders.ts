// =====================================================================
// Supabase Edge Function "send-reminders"
// Paste this into Supabase → Edge Functions → Deploy a new function → Via Editor,
// name it exactly: send-reminders
//
// It does three jobs, picked by {"action": ...} in the request:
//   "send"  – (every 5 min, from the schedule) send any reminders that are due.
//             Needs the private x-cron-secret header that only the schedule knows.
//   "vapid" – give the app the public notification key
//   "test"  – send a test notification to the signed-in person's devices
// The notification keys are created automatically on first run and kept in
// the app_secrets table, so you never have to handle them.
// =====================================================================
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Server-side client: can read every row (needed to send everyone's reminders).
// Newer projects provide the secret key in SUPABASE_SECRET_KEYS (a JSON list); older ones in SUPABASE_SERVICE_ROLE_KEY.
function secretKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    if (keys.default) return keys.default;
    const first = Object.values(keys)[0];
    if (typeof first === "string") return first;
  } catch { /* fall through */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey());

// ---------- notification keys (VAPID) ----------
async function setupKeys(): Promise<string> {
  const read = async () => {
    const { data, error } = await db.from("app_secrets").select("name,value").in("name", ["vapid_public", "vapid_private"]);
    if (error) throw new Error("Database read failed: " + error.message);
    const get =(n: string) => data?.find((r) => r.name === n)?.value as string | undefined;
    return { pub: get("vapid_public"), priv: get("vapid_private") };
  };
  let k = await read();
  if (!k.pub || !k.priv) {
    const fresh = webpush.generateVAPIDKeys();
    const { error } = await db.from("app_secrets").upsert(
      [{ name: "vapid_public", value: fresh.publicKey }, { name: "vapid_private", value: fresh.privateKey }],
      { onConflict: "name", ignoreDuplicates: true },
    );
    if (error) throw new Error("Database write failed: " + error.message);
    k = await read(); // re-read, in case two requests raced
    if (!k.pub || !k.priv) throw new Error("Notification keys could not be saved");
  }
  webpush.setVapidDetails("mailto:reminders@example.com", k.pub!, k.priv!);
  return k.pub!;
}

// ---------- time helpers ----------
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function localNow(tz: string) {
  let parts: Record<string, string>;
  try {
    const f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short",
    });
    parts = Object.fromEntries(f.formatToParts(new Date()).map((p) => [p.type, p.value]));
  } catch {
    return localNow("UTC");
  }
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    mins: (Number(parts.hour) % 24) * 60 + Number(parts.minute),
    dow: DOW.indexOf(parts.weekday),
  };
}

// ---------- what each reminder says ----------
// Today's tasks plus anything unfinished from earlier days (the app moves those to today
// when it next opens, so count them now). Read-only: the server never changes your data.
// deno-lint-ignore no-explicit-any
function tasksFor(d: any, date: string): any[] {
  const all = d.todos || {};
  // deno-lint-ignore no-explicit-any
  const old = Object.keys(all).filter((k) => k < date).flatMap((k) => (all[k] || []).filter((t: any) => !t.done));
  return [...(all[date] || []), ...old];
}
type Msg = { title: string; body: string; url?: string } | null;
// deno-lint-ignore no-explicit-any
async function buildMessage(r: any, L: ReturnType<typeof localNow>): Promise<Msg> {
  if (r.kind === "custom") return { title: "⏰ Reminder", body: r.message || "Reminder", url: "./index.html#today" };
  const { data: row } = await db.from("dashboard").select("data").eq("user_id", r.user_id).maybeSingle();
  // deno-lint-ignore no-explicit-any
  const d: any = row?.data || {};
  if (r.kind === "gym") {
    const g = d.gym;
    if (!g || L.date < g.start) return null;              // plan hasn't started yet
    const day = g.days?.[L.dow];
    if (!day || /rest/i.test(day.title)) return null;      // no reminder on rest days
    // deno-lint-ignore no-explicit-any
    const n = (day.ex || []).filter((e: any) => e.name).length;
    return { title: `🏋️ ${day.title}`, body: r.message || `${n} exercises today. Let's go!`, url: "./index.html#gym" };
  }
  if (r.kind === "todos") {
    const list = tasksFor(d, L.date);
    // deno-lint-ignore no-explicit-any
    const left = list.filter((t: any) => !t.done);
    if (!list.length) return { title: "✅ Plan your day", body: "No tasks yet. Add today's to-dos.", url: "./index.html#today" };
    if (!left.length) return null;                         // all done, nothing to nag about
    return {
      title: `✅ ${left.length} task${left.length > 1 ? "s" : ""} left today`,
      // deno-lint-ignore no-explicit-any
      body: left.slice(0, 3).map((t: any) => t.text).join(" · "),
      url: "./index.html#today",
    };
  }
  // Combined check-in: tasks + habits (+ today's workout for "daily_gym")
  if (r.kind === "daily" || r.kind === "daily_gym") {
    const lines: string[] = [];
    // deno-lint-ignore no-explicit-any
    const list: any[] = tasksFor(d, L.date);
    const left = list.filter((t) => !t.done);
    if (!list.length) lines.push("✅ No tasks yet. Plan your day");
    else if (left.length) lines.push(`✅ ${left.length} task${left.length > 1 ? "s" : ""} left: ${left.slice(0, 3).map((t) => t.text).join(" · ")}${left.length > 3 ? " …" : ""}`);
    else lines.push("✅ All tasks done 🎉");
    const ticked = (d.checks || {})[L.date] || {};
    // deno-lint-ignore no-explicit-any
    const habitsLeft = (d.habits || []).filter((h: any) => !ticked[h.id]);
    // deno-lint-ignore no-explicit-any
    lines.push(habitsLeft.length ? `📅 Habits to tick: ${habitsLeft.map((h: any) => h.name).join(", ")}` : "📅 All habits ticked 🎉");
    if (r.kind === "daily_gym") {
      const g = d.gym, day = g?.days?.[L.dow];
      if (g && L.date >= g.start && day && !/rest/i.test(day.title)) {
        // deno-lint-ignore no-explicit-any
        const ex = (day.ex || []).filter((e: any) => e.name);
        const log = (g.log || {})[L.date] || {};
        // deno-lint-ignore no-explicit-any
        const exLeft = ex.filter((e: any) => !(log[e.id] && log[e.id].done)).length;
        lines.push(exLeft ? `🏋️ ${day.title}: ${exLeft} of ${ex.length} exercises left` : `🏋️ ${day.title}: done 💪`);
      }
    }
    const h = Math.floor(L.mins / 60);
    const title = h < 12 ? "🌅 Morning check-in" : h < 17 ? "🍱 Lunch check-in" : "🌙 Night check-in";
    return { title, body: lines.join("\n"), url: "./index.html#today" };
  }
  if (r.kind === "habits") {
    const habits = d.habits || [];
    const ticked = (d.checks || {})[L.date] || {};
    // deno-lint-ignore no-explicit-any
    const left = habits.filter((h: any) => !ticked[h.id]);
    if (!left.length) return null;
    return {
      title: "📅 Habit check-in",
      // deno-lint-ignore no-explicit-any
      body: `Not ticked yet: ${left.map((h: any) => h.name).join(", ")}`,
      url: "./index.html#week",
    };
  }
  return null;
}

// ---------- send to all of a person's devices ----------
async function pushTo(userId: string, msg: NonNullable<Msg>): Promise<number> {
  const { data: subs } = await db.from("push_subscriptions").select("endpoint,subscription").eq("user_id", userId);
  let sent = 0;
  for (const s of subs || []) {
    try {
      await webpush.sendNotification(s.subscription, JSON.stringify(msg));
      sent++;
    } catch (e) {
      // deno-lint-ignore no-explicit-any
      const code = (e as any)?.statusCode;
      if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint); // device gone
      // deno-lint-ignore no-explicit-any
      else console.error("push failed", code, (e as any)?.body);
    }
  }
  return sent;
}

function timingSafeEqual(a: string, b: string): boolean {   // compares without leaking timing
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action || "send";
    const publicKey = await setupKeys();

    if (action === "vapid") return json({ publicKey });

    if (action === "test") {
      const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      if (!token) return json({ error: "Not signed in" }, 401);
      const { data } = await db.auth.getUser(token);
      if (!data?.user) return json({ error: "Not signed in" }, 401);
      const sent = await pushTo(data.user.id, { title: "✅ Notifications work!", body: "Your dashboard reminders are ready.", url: "./index.html#today" });
      return json({ sent });
    }

    if (action !== "send") return json({ error: "Unknown action" }, 400);

    // action "send": only the 5-minute schedule may run it (it sends a private password)
    const { data: sec } = await db.from("app_secrets").select("value").eq("name", "cron_secret").maybeSingle();
    const given = req.headers.get("x-cron-secret") || "";
    if (!sec?.value || given.length !== sec.value.length || !timingSafeEqual(given, sec.value)) return json({ error: "Not allowed" }, 403);

    // every due reminder, at most once per day each
    const { data: rems } = await db.from("reminders").select("*").eq("enabled", true);
    let sent = 0;
    for (const r of rems || []) {
      const L = localNow(r.tz || "UTC");
      const [h, m] = String(r.time).split(":").map(Number);
      const target = h * 60 + m;
      const due = r.days.includes(L.dow) && L.mins >= target && L.mins < target + 30 && r.last_sent !== L.date;
      if (!due) continue;
      await db.from("reminders").update({ last_sent: L.date }).eq("id", r.id);
      const msg = await buildMessage(r, L);
      if (msg) sent += await pushTo(r.user_id, msg);
    }
    return json({ sent });
  } catch (e) {
    console.error(e);
    return json({ error: "Server error (details are in the Supabase logs)" }, 500);   // don't reveal internals
  }
});
