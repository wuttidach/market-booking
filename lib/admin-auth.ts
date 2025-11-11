// lib/admin-auth.ts
export const SESSION_COOKIE = "admin_session";

export function isProd() {
  return process.env.NODE_ENV === "production";
}

export function sessionSignature() {
  const secret = process.env.ADMIN_SECRET || "";
  return `sig:${secret}`;
}

export function validPassword(pw: string) {
  const expected = process.env.ADMIN_PASSWORD || "";
  return pw === expected;
}
