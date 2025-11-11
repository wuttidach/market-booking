// app/(auth)/login/page.tsx
"use client";
import { useState } from "react";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErr(null);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ password })
    });
    setLoading(false);
    if (res.ok) {
      location.href = "/admin";
    } else {
      const j = await res.json().catch(()=> ({}));
      setErr(j?.error || "เข้าสู่ระบบไม่สำเร็จ");
    }
  }

  return (
    <main className="container max-w-md mx-auto py-16">
      <h1 className="text-2xl font-bold mb-6">เข้าสู่ระบบแอดมิน</h1>
      <form onSubmit={onSubmit} className="rounded-2xl border bg-white p-4 space-y-3">
        <div>
          <label className="text-sm">รหัสผ่านแอดมิน</label>
          <input
            type="password"
            className="mt-1 w-full rounded-xl border px-3 py-2"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            placeholder="ใส่รหัสที่ตั้งไว้ใน .env"
          />
        </div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button
          disabled={loading || !password}
          className="rounded-xl bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {loading ? "กำลังเข้าระบบ..." : "เข้าสู่ระบบ"}
        </button>
      </form>
      <p className="text-xs text-neutral-500 mt-3">
        * หน้า /admin และ /api/admin/* ต้องล็อกอินก่อนถึงเข้าได้
      </p>
    </main>
  );
}
