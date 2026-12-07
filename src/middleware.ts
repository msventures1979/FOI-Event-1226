import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Hält die Admin-Session (Supabase Auth) frisch. Läuft nur auf /, /admin und /auth.
 * Auf admin.frontlineofinnovation.de zeigt die Startseite die vereinfachte Gästeliste (/admin/liste).
 */
export async function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").toLowerCase();
  const isAdminHost = host.startsWith("admin.");
  // racing.…/ (öffentliche Startseite) bleibt völlig unberührt
  if (request.nextUrl.pathname === "/" && !isAdminHost) return NextResponse.next();

  const rewriteTo = request.nextUrl.pathname === "/" ? "/admin/liste" : null;
  const pass = () => {
    if (!rewriteTo) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = rewriteTo;
    return NextResponse.rewrite(url, { request });
  };
  const path = rewriteTo ?? request.nextUrl.pathname;

  let response = pass();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    // ohne Konfiguration kein Admin-Bereich
    if (path.startsWith("/admin") && !path.startsWith("/admin/login"))
      return NextResponse.redirect(new URL("/admin/login", request.url));
    return response;
  }

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = pass();
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  // Zusätzliche Sperre: ohne Session gar nicht erst in den Admin-Bereich (Seiten prüfen zusätzlich selbst)
  if (path.startsWith("/admin") && !path.startsWith("/admin/login") && !data.user) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return response;
}

export const config = { matcher: ["/", "/admin/:path*", "/auth/:path*"] };
