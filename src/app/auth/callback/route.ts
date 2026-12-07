import { NextResponse } from "next/server";
import { authClient } from "@/lib/supabase/server";

const target = (url: URL) => (url.hostname.startsWith("admin.") ? "/" : "/admin");

/**
 * Login-Link aus der Mail.
 * – PKCE (?code=…): Session direkt hier anlegen (nur im selben Browser möglich).
 * – Impliziter Ablauf (#access_token=…): Der #-Teil erreicht den Server nicht – eine kleine Seite liest ihn
 *   im Browser aus und schickt die Tokens per POST zurück; dann werden die Session-Cookies gesetzt.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supa = await authClient();
    await supa.auth.exchangeCodeForSession(code);
    return NextResponse.redirect(new URL(target(url), url.origin));
  }
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Anmelden – FOI</title>
<style>body{margin:0;background:#000;color:#ddd;font:17px system-ui,sans-serif}main{max-width:480px;margin:0 auto;padding:96px 24px}a{color:#e6941a}</style></head>
<body><main><p id="m">Einen Moment, Sie werden angemeldet …</p></main>
<script>
(function(){
  var p = new URLSearchParams(location.hash.slice(1));
  var m = document.getElementById("m");
  var fail = function(){ m.innerHTML = 'Der Anmeldelink ist abgelaufen oder wurde schon benutzt. <a href="/admin/login">Neuen Link anfordern</a>'; };
  if (!p.get("access_token") || !p.get("refresh_token")) return fail();
  fetch(location.pathname, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin",
    body: JSON.stringify({ access_token: p.get("access_token"), refresh_token: p.get("refresh_token") }) })
    .then(function(r){ return r.ok ? r.json() : Promise.reject(); })
    .then(function(j){ location.replace(j.to); })
    .catch(fail);
})();
</script></body></html>`;
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const body = (await request.json().catch(() => null)) as { access_token?: string; refresh_token?: string } | null;
  if (!body?.access_token || !body.refresh_token) return NextResponse.json({ ok: false }, { status: 400 });
  const supa = await authClient();
  const { error } = await supa.auth.setSession({ access_token: body.access_token, refresh_token: body.refresh_token });
  if (error) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, to: target(url) });
}
