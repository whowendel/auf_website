// QXV0aG9yczogTWFyayBKZXJvbWUgU2FudG9zIGFuZCBNYXJjdXMgSmVyZW15IENhcmnDsW8

import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/server/auth/auth.config";

// Auth.js v5 edge middleware. Uses the edge-safe config (no Prisma/bcrypt).
const { auth: middleware } = NextAuth(authConfig);

// TEMPORARY launch lock: remove LAUNCH_AT, OPEN_PREFIXES and the check below, plus public/countdown, after launch.
const LAUNCH_AT = Date.parse("2026-12-04T08:00:00+08:00");
const OPEN_PREFIXES = ["/admin", "/login", "/api"];

export default middleware((req) => {
  const { pathname } = req.nextUrl;
  if (process.env.NODE_ENV === "production" && Date.now() < LAUNCH_AT && !OPEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const url = req.nextUrl.clone();
    url.pathname = "/countdown/index.html";
    const res = NextResponse.rewrite(url);
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  // TEMPORARY: block all access to CBA college microsite and redirect to main menu.
  if (pathname === "/c/cba" || pathname.startsWith("/c/cba/")) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // The `authorized` callback in authConfig already gates /admin.
  // This middleware also serves as the tenant-resolution hook: when we
  // later switch from path-based (/c/<slug>) to subdomain-based microsites,
  // we'll read req.nextUrl.host here and rewrite to /c/<slug>.
  void req;
});

export const config = {
  matcher: [
    // Skip Next.js internals + static assets.
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
