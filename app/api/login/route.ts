// app/api/login/route.ts
import { NextResponse } from "next/server";
import { SESSION_COOKIE, validPassword, sessionSignature, isProd } from "@/lib/admin-auth";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  if (!password) {
    return NextResponse.json({ error: "password is required" }, { status: 400 });
  }
  if (!validPassword(password)) {
    return NextResponse.json({ error: "invalid password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(sessionSignature())}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 8}; ${isProd() ? "Secure;" : ""}`
  );
  return res;
}
