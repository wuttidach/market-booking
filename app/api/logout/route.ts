// app/api/logout/route.ts
import { NextResponse } from "next/server";
import { SESSION_COOKIE, isProd } from "@/lib/admin-auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; ${isProd() ? "Secure;" : ""}`
  );
  return res;
}
