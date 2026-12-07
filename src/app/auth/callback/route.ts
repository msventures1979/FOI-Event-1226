import { NextResponse } from "next/server";
import { authClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supa = await authClient();
    await supa.auth.exchangeCodeForSession(code);
  }
  // Auf admin.… zurück zur Gästeliste (Startseite), sonst wie bisher in den Admin
  const target = url.hostname.startsWith("admin.") ? "/" : "/admin";
  return NextResponse.redirect(new URL(target, url.origin));
}
