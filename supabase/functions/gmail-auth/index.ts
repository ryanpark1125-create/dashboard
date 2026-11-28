// gmail-auth: keeps a long-lived, read-only Gmail authorisation on the server so the dashboard
// doesn't have to ask you to sign in every hour. The page sends a one-time code from Google's sign-in
// window; this exchanges it (using GOOGLE_CLIENT_SECRET, which never leaves the server) for a refresh
// token, stores that against the sync code, and afterwards hands out short-lived access tokens.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/gmail.readonly";
const CLIENT_RE = /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i;
// pages allowed to start the sign-in (used only as a fallback redirect value for the exchange)
const ORIGINS = ["https://ryanpark1125-create.github.io", "http://localhost:3002", "http://localhost:8791"];

async function google(params: Record<string, string>) {
  const r = await fetch(TOKEN_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params), signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, j };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  // deno-lint-ignore no-explicit-any
  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad request" }, 400); }
  const code = String(b.code || ""), action = String(b.action || "");
  if (code.length < 12 || code.length > 80 || code.includes(":")) return json({ error: "code" }, 401);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const known = await db.from("dashboard_sync").select("code").eq("code", code).maybeSingle();
  if (known.error) return json({ error: "server" }, 500);
  if (!known.data) return json({ error: "code" }, 401);

  const secret = Deno.env.get("GOOGLE_CLIENT_SECRET") || "";
  const row = (await db.from("dashboard_gmail").select("refresh_token,client_id").eq("code", code).maybeSingle()).data;

  try {
    if (action === "status") return json({ ready: !!secret, connected: !!row });
    if (!secret) return json({ error: "The Google client secret hasn't been added to the server yet.", setup: true }, 503);

    if (action === "exchange") {
      const clientId = String(b.clientId || ""), authCode = String(b.authCode || ""), origin = String(b.origin || "");
      if (!CLIENT_RE.test(clientId) || !authCode) return json({ error: "bad request" }, 400);
      // Google's pop-up sign-in uses the special value "postmessage"; some setups expect the page's own address instead
      let res = await google({ grant_type: "authorization_code", code: authCode, client_id: clientId, client_secret: secret, redirect_uri: "postmessage" });
      if (!res.ok && res.j.error === "redirect_uri_mismatch" && ORIGINS.includes(origin)) {
        res = await google({ grant_type: "authorization_code", code: authCode, client_id: clientId, client_secret: secret, redirect_uri: origin });
      }
      if (!res.ok) {
        const e = String(res.j.error || "");
        if (e === "invalid_client") return json({ error: "Google rejected the client secret on the server. Check it matches this client ID.", setup: true }, 503);
        return json({ error: "Google wouldn't complete the sign-in (" + (res.j.error_description || e || "unknown") + ")." }, 400);
      }
      if (!String(res.j.scope || "").includes("gmail.readonly")) return json({ error: "Gmail access wasn't granted. Tick the Gmail box on Google's screen and try again." }, 400);
      const refresh = String(res.j.refresh_token || "");
      if (refresh) {
        const up = await db.from("dashboard_gmail").upsert({ code, refresh_token: refresh, client_id: clientId, updated_at: new Date().toISOString() });
        if (up.error) return json({ error: "server" }, 500);
      } else if (!row) {
        return json({ error: "Google didn't grant long-term access this time. Remove the dashboard at myaccount.google.com/permissions, then connect again." }, 400);
      }
      return json({ access_token: res.j.access_token, expires_in: res.j.expires_in || 3600, longLived: true });
    }

    if (action === "token") {
      if (!row) return json({ error: "reconnect" }, 401);
      const res = await google({ grant_type: "refresh_token", refresh_token: row.refresh_token, client_id: row.client_id, client_secret: secret });
      if (!res.ok) {
        if (res.j.error === "invalid_grant") { await db.from("dashboard_gmail").delete().eq("code", code); return json({ error: "reconnect" }, 401); } // expired or revoked
        if (res.j.error === "invalid_client") return json({ error: "Google rejected the client secret on the server.", setup: true }, 503);
        return json({ error: "Google token service error (" + String(res.j.error || "unknown") + ")." }, 502);
      }
      return json({ access_token: res.j.access_token, expires_in: res.j.expires_in || 3600 });
    }

    if (action === "disconnect") {
      if (row) {
        try { await fetch("https://oauth2.googleapis.com/revoke", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token: row.refresh_token }), signal: AbortSignal.timeout(10000) }); } catch (_) { /* best effort */ }
        await db.from("dashboard_gmail").delete().eq("code", code);
      }
      return json({ ok: true });
    }
    return json({ error: "action" }, 400);
  } catch (e) {
    return json({ error: "server: " + String((e as Error)?.message ?? e).slice(0, 200) }, 500);
  }
});
