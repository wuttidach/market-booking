// app/api/admin/bookings/route.ts
import { NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase";

/** GET /api/admin/bookings?date=YYYY-MM-DD */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  if (!date) {
    return NextResponse.json({ error: "date is required" }, { status: 400 });
  }

  const supa = supabaseService();
  const { data, error } = await supa
    .from("bookings")
    .select("*")
    .eq("date", date)
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}

/** POST /api/admin/bookings
 * body: { date, stall_id, name, phone, price:number }
 */
export async function POST(req: Request) {
  const { date, stall_id, name, phone, price } = await req.json();
  if (!date || !stall_id || !name || !phone || typeof price !== "number") {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const supa = supabaseService();

  // กันจองซ้ำ (วันเดียวกัน ช่องเดียวกัน)
  const { data: exists } = await supa
    .from("bookings")
    .select("id")
    .eq("date", date)
    .eq("stall_id", stall_id)
    .maybeSingle();
  if (exists) {
    return NextResponse.json({ error: "already booked" }, { status: 409 });
  }

  const { data, error } = await supa
    .from("bookings")
    .insert([{ date, stall_id, name, phone, price }])
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ item: data }, { status: 201 });
}

/** DELETE /api/admin/bookings (วิธีลัด ไม่ใช้ [id] โฟลเดอร์)
 * รับ id ได้ 2 ทาง: ?id=... หรือ body: { "id": "..." }
 */
export async function DELETE(req: Request) {
  const u = new URL(req.url);
  let id = u.searchParams.get("id")?.trim() || "";

  if (!id) {
    try {
      const body = await req.json();
      if (body?.id) id = String(body.id).trim();
    } catch {
      // no body
    }
  }

  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const uuidRe =
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
  if (!uuidRe.test(id)) {
    return NextResponse.json({ error: "invalid id format" }, { status: 400 });
  }

  const supa = supabaseService();
  const { error } = await supa.from("bookings").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
