"use client";

import { useEffect, useState } from "react";

/* ---- helpers แบบเวลาโลคัล ---- */
function yyyymmddLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function isWednesday(d: Date) { return d.getDay() === 3; }
function nextWednesdayLocal(from: Date) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  while (!isWednesday(d)) d.setDate(d.getDate() + 1);
  return d;
}

type Booking = {
  id: string; date: string; stall_id: string; name: string; phone: string; price: number; created_at: string;
};

export default function AdminPage() {
  const [dateStr, setDateStr] = useState(() => yyyymmddLocal(nextWednesdayLocal(new Date())));
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [debug, setDebug] = useState<any>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/bookings?date=${dateStr}`, { cache: "no-store" });
      const json = await res.json();
      setItems(json.items ?? []);
      setDebug(json); // ให้เห็นค่า response จริง
      // console.log("admin load:", json);
    } catch (e) {
      setDebug({ error: String(e) });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [dateStr]);

  function onChangeDate(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value; // DD/MM/YYYY จะแสดงใน UI ตามภาษาระบบ แต่ value ที่ได้คือ YYYY-MM-DD
    if (!raw) return;
    const [yy, mm, dd] = raw.split("-").map(Number);
    const d = new Date(yy, mm - 1, dd);
    setDateStr(isWednesday(d) ? raw : yyyymmddLocal(nextWednesdayLocal(d)));
    if (!isWednesday(d)) alert("อนุญาตเฉพาะวันพุธ → เลื่อนไปวันพุธถัดไป");
  }

  return (
    <main className="container py-6 space-y-6">
      <header className="flex items-end justify-between">
        <h1 className="text-2xl font-bold">Admin · จัดการจอง</h1>
        <a href="/" className="text-sm underline">← กลับหน้าลูกค้า</a>
      </header>

      <section className="rounded-2xl border bg-white p-4">
        <div className="font-semibold mb-2">เลือกวัน (พุธเท่านั้น)</div>
        <input type="date" value={dateStr} onChange={onChangeDate}
               className="w-full max-w-xs rounded-xl border px-3 py-2" />
        <p className="text-xs text-neutral-500 mt-2">
          ส่งค่าให้ API เป็น (YYYY-MM-DD): <code>{dateStr}</code>
        </p>
        <div className="text-sm mt-2">{loading ? "กำลังโหลด..." : <>จำนวนที่จองแล้ว: <b>{items.length}</b></>}</div>
      </section>

      <section className="rounded-2xl border bg-white p-4">
        <div className="font-semibold mb-3">รายการจองของ {dateStr}</div>
        {items.length === 0 ? (
          <p className="text-sm text-neutral-500">ยังไม่มีรายการจอง</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map((it) => (
              <div key={it.id} className="rounded-2xl border p-3">
                <div className="flex items-center justify-between">
                  <div className="font-semibold">ล็อก {it.stall_id}</div>
                  <span className="rounded-full bg-rose-100 text-rose-600 text-xs px-2 py-0.5">จองแล้ว</span>
                </div>
                <div className="text-sm mt-1">{it.name} · {it.phone}</div>
                <div className="text-sm mt-1">{Number(it.price).toLocaleString()} ฿</div>
              </div>
            ))}
          </div>
        )}
      </section>
      <button
        onClick={async ()=>{ await fetch("/api/logout",{method:"POST"}); location.href="/login"; }}
        className="rounded-xl border px-3 py-2 text-sm"
    >
        </button>


    
    </main>
  );
}
