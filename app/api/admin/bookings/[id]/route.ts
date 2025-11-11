import { NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase";

export async function DELETE(req: Request, { params }: { params: { id?: string } }) {
  // 1) จาก path: /api/admin/bookings/:id
  let id = params?.id?.trim();

  // 2) ถ้า path ไม่มี ลอง query: /api/admin/bookings?id=...
  if (!id) {
    const u = new URL(req.url);
    id = u.searchParams.get("id")?.trim() || "";
  }

  // 3) ถ้ายังไม่มี ลองอ่านจาก JSON body: { "id": "..." }
  if (!id) {
    try {
      const body = await req.json();
      if (body?.id) id = String(body.id).trim();
    } catch { /* ไม่มี body ก็ข้าม */ }
  }

  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  // ตรวจรูปแบบ UUID แบบเบื้องต้น
  const uuidRe = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
  if (!uuidRe.test(id)) {
    return NextResponse.json({ error: "invalid id format" }, { status: 400 });
  }

  const supa = supabaseService();
  const { error } = await supa.from("bookings").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
