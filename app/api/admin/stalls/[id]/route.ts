import { NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase";

// GET /api/admin/stalls  -> คืนรายการล็อกทั้งหมด (id, active)
export async function GET() {
  const supa = supabaseService();
  const { data, error } = await supa
    .from("stalls")
    .select("id, active")
    .order("id", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}
