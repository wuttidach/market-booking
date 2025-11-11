import { NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase";

export async function GET() {
  const supa = supabaseService();
  const { count, error } = await supa
    .from("stalls")
    .select("*", { count: "exact", head: true });

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, stalls_count: count });
}
