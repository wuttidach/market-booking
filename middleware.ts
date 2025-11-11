// middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, sessionSignature } from "./lib/admin-auth";

const PROTECTED = [/^\/admin(?:\/.*)?$/, /^\/api\/admin(?:\/.*)?$/];

function needAuth(pathname: string) {
  return PROTECTED.some((re) => re.test(pathname));
}

function isAuthed(req: NextRequest) {
  const cookie = req.cookies.get(SESSION_COOKIE)?.value || "";
  return cookie === sessionSignature();
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!needAuth(pathname)) return NextResponse.next();
  if (pathname.startsWith("/login")) return NextResponse.next();
  if (isAuthed(req)) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return new NextResponse(JSON.stringify({ error: "unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
