// quick-add: lets something outside the dashboard (an iPhone Shortcut, Siri) add a to-do.
// The to-do waits in dashboard_inbox until any device on that sync code collects it into its tasks,
// so it can never clash with normal syncing. Auth = the dashboard sync code.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
// the add action answers in plain text so a Shortcut can show the reply as it is
const text = (body: string, status = 200) =>
  new Response(body, { status, headers: { ...cors, "Content-Type": "text/plain; charset=utf-8" } });

const MAX_WAITING = 200;

function localDate(tz: string, addDays = 0): string {
  const p: Record<string, string> = {};
  for (const x of new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(Date.now() + addDays * 864e5))) p[x.type] = x.value;
  return `${p.year}-${p.month}-${p.day}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return text("Use POST.", 405);
  // deno-lint-ignore no-explicit-any
  let b: any;
  try { b = await req.json(); } catch { return text("That request wasn't valid JSON.", 400); }
  const code = String(b.code || "").trim(), action = String(b.action || "add");
  const bad = (m: string, s: number) => (action === "add" ? text(m, s) : json({ error: m }, s));
  if (code.length < 12 || code.length > 80 || code.includes(":")) return bad("Sync code missing or not recognised.", 401);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const known = await db.from("dashboard_sync").select("code").eq("code", code).maybeSingle();
  if (known.error) return bad("Server error. Try again.", 500);
  if (!known.data) return bad("Sync code missing or not recognised.", 401);

  if (action === "add") {
    const title = String(b.title ?? b.text ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
    if (!title) return text("Nothing to add.", 400);
    let tz = String(b.tz || "Australia/Sydney");
    try { localDate(tz); } catch { tz = "Australia/Sydney"; }
    const d = String(b.due || "").trim().toLowerCase();
    const due = d === "today" ? localDate(tz) : d === "tomorrow" ? localDate(tz, 1) : /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : "";
    const c = String(b.cat || "").trim().toLowerCase();
    const cat = ["uni", "cube", "personal"].includes(c) ? c : "personal";
    const waiting = await db.from("dashboard_inbox").select("id", { count: "exact", head: true }).eq("code", code);
    if ((waiting.count ?? 0) >= MAX_WAITING) return text("Too many to-dos are waiting. Open the dashboard to collect them first.", 429);
    const ins = await db.from("dashboard_inbox").insert({ code, title, due, cat });
    if (ins.error) return text("Couldn't save that. Try again.", 500);
    return text(`Added: ${title}${due ? ` (due ${d === "today" || d === "tomorrow" ? d : due})` : ""}`);
  }

  if (action === "collect") {
    const r = await db.from("dashboard_inbox").select("id,title,due,cat,created_at").eq("code", code).order("created_at").limit(100);
    return r.error ? json({ error: "server" }, 500) : json({ items: r.data });
  }

  if (action === "ack") {
    const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).filter((x: string) => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 100);
    if (!ids.length) return json({ ok: true });
    const r = await db.from("dashboard_inbox").delete().eq("code", code).in("id", ids);
    return r.error ? json({ error: "server" }, 500) : json({ ok: true });
  }
  return json({ error: "action" }, 400);
});
