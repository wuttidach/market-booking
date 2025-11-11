"use client";

import { useEffect, useMemo, useState } from "react";

/** ---------- Helpers ---------- */
function yyyymmdd(d: Date) { return d.toISOString().slice(0, 10); }
function isWednesday(d: Date) { return d.getDay() === 3; }
function nextWednesday(from: Date) { const d = new Date(from); while (!isWednesday(d)) d.setDate(d.getDate() + 1); return d; }

/** ---------- ค่าตั้งต้น ---------- */
const ROWS = ["A","B","C","D","E","F"];
const COLS = 10;
const BASE_PRICE = 200;
const COUPONS: Record<string, number> = { WED20: 20, VIP50: 50 };

type Stall = { id: string; active: boolean };
type Booking = { id: string; date: string; stall_id: string; name: string; phone: string; price: number; created_at: string };

export default function Page() {
  // วันที่เริ่มต้น = พุธถัดไป
  const [dateStr, setDateStr] = useState(() => yyyymmdd(nextWednesday(new Date())));

  // data จากฐานข้อมูล
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  // ตะกร้า + ราคา + คูปอง
  const [cart, setCart] = useState<string[]>([]);
  const [price, setPrice] = useState<number>(BASE_PRICE);
  const [coupon, setCoupon] = useState<string>("");
  const [buyer, setBuyer] = useState({ name: "", phone: "" });

  /** ---------- โหลดข้อมูลจาก DB ---------- */
  async function loadAll() {
    setLoading(true);
    try {
      // ดึง stalls (id, active)
      const stallsRes = await fetch("/api/admin/stalls");
      const stallsJson = await stallsRes.json();
      setStalls(stallsJson.items ?? []);
      // ดึง bookings ของวันนั้น
      const bRes = await fetch(`/api/admin/bookings?date=${dateStr}`);
      const bJson = await bRes.json();
      setBookings(bJson.items ?? []);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { loadAll(); }, [dateStr]);

  /** ---------- สถานะคำนวน ---------- */
  const isWed = useMemo(() => isWednesday(new Date(dateStr)), [dateStr]);
  const perLockDiscount = useMemo(
    () => (coupon ? COUPONS[coupon.trim().toUpperCase()] || 0 : 0),
    [coupon]
  );
  const subtotal = cart.length * (Number.isFinite(price) ? price : 0);
  const totalDiscount = cart.length * perLockDiscount;
  const total = Math.max(0, subtotal - totalDiscount);

  const activeSet = useMemo(() => new Set(stalls.filter(s=>s.active).map(s=>s.id)), [stalls]);
  const disabledSet = useMemo(() => new Set(stalls.filter(s=>!s.active).map(s=>s.id)), [stalls]);
  const bookedSet = useMemo(() => new Set(bookings.map(b=>b.stall_id)), [bookings]);

  /** ---------- handlers ---------- */
  function onChangeDate(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    if (!raw) return;
    const d = new Date(raw);
    if (isWednesday(d)) setDateStr(raw);
    else { setDateStr(yyyymmdd(nextWednesday(d))); alert("อนุญาตเฉพาะวันพุธ → เลื่อนไปวันพุธถัดไป"); }
    setCart([]); // เปลี่ยนวัน ให้เคลียร์ตะกร้า
  }

  function toggleLock(id: string) {
    if (disabledSet.has(id)) return;
    if (bookedSet.has(id)) return;
    setCart(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id]);
  }

  function clearCart() { setCart([]); }
  function onChangePrice(e: React.ChangeEvent<HTMLInputElement>) {
    const v = parseInt(e.target.value || "0", 10); setPrice(Number.isFinite(v)?v:0);
  }

  /** ---------- จองจริงลงฐานข้อมูล ---------- */
  async function checkoutReal() {
    if (!cart.length) return;
    if (!buyer.name || !buyer.phone) { alert("กรอกชื่อและเบอร์ติดต่อก่อนนะครับ"); return; }

    const perLock = Math.max(0, (Number.isFinite(price) ? price : 0) - perLockDiscount);
    let success = 0, failed: string[] = [];

    for (const id of cart) {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: dateStr,
          stall_id: id,
          name: buyer.name,
          phone: buyer.phone,
          price: perLock
        })
      });
      if (res.ok) success++; else failed.push(id);
    }

    if (success) alert(`บันทึกการจองสำเร็จ ${success} ล็อก`);
    if (failed.length) alert(`จองไม่สำเร็จช่อง: ${failed.join(", ")} (อาจโดนจองตัดหน้า)`);

    setCart([]);
    await loadAll(); // รีโหลดสถานะวันนั้น
  }

  /** ---------- UI ---------- */
  return (
    <main className="container py-6 space-y-6">
      {/* หัวข้อ */}
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">ตลาดวันพุธ – ระบบจองล็อก</h1>
          <p className="text-sm text-neutral-600">
            เวลาให้บริการ 06:00–14:00 · ราคาเริ่มต้น {BASE_PRICE} บาท/ล็อก
          </p>
        </div>
        <div className="text-sm text-neutral-500">{loading ? "กำลังโหลดข้อมูล..." : "เชื่อมฐานข้อมูลจริง"}</div>
      </header>

      {/* กล่องควบคุม */}
      <section className="grid gap-4 md:grid-cols-3">
        {/* เลือกวัน */}
        <div className="rounded-2xl border bg-white p-4">
          <div className="font-semibold mb-2">เลือกวัน (เฉพาะวันพุธ)</div>
          <input type="date" value={dateStr} onChange={onChangeDate}
                 className="w-full rounded-xl border px-3 py-2" />
          {!isWed && <p className="text-xs text-red-500 mt-2">* ระบบจะปรับเป็นวันพุธถัดไปให้อัตโนมัติ</p>}
        </div>

        {/* ราคา + คูปอง */}
        <div className="rounded-2xl border bg-white p-4">
          <div className="font-semibold mb-2">ราคากับคูปอง</div>
          <label className="text-xs">ราคา/ล็อก (บาท)</label>
          <input type="number" min={0} value={price} onChange={onChangePrice}
                 className="w-full rounded-xl border px-3 py-2 mt-1" />
          <label className="text-xs mt-3 block">รหัสคูปอง</label>
          <input type="text" value={coupon} onChange={(e)=>setCoupon(e.target.value)}
                 className="w-full rounded-xl border px-3 py-2 mt-1" placeholder="เช่น WED20" />
        </div>

        {/* ตะกร้า + ข้อมูลผู้จอง */}
        <div className="rounded-2xl border bg-white p-4">
          <div className="font-semibold mb-2">ตะกร้าของคุณ</div>
          <div className="text-sm">จำนวนล็อก: <b>{cart.length}</b></div>
          <div className="text-sm">ยอดก่อนส่วนลด: {subtotal.toLocaleString()} ฿</div>
          <div className="text-sm">ส่วนลด: −{totalDiscount.toLocaleString()} ฿</div>
          <div className="text-lg font-bold">ยอดชำระ: {total.toLocaleString()} ฿</div>
          <div className="grid grid-cols-1 gap-2 mt-3">
            <input placeholder="ชื่อผู้จอง" value={buyer.name}
                   onChange={(e)=>setBuyer(s=>({...s, name: e.target.value}))}
                   className="rounded-xl border px-3 py-2 text-sm" />
            <input placeholder="เบอร์ติดต่อ" value={buyer.phone}
                   onChange={(e)=>setBuyer(s=>({...s, phone: e.target.value}))}
                   className="rounded-xl border px-3 py-2 text-sm" />
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={checkoutReal}
                    className="rounded-xl bg-black px-4 py-2 text-white disabled:opacity-50"
                    disabled={!cart.length || !buyer.name || !buyer.phone}>
              บันทึกเป็นจองแล้ว
            </button>
            <button onClick={clearCart} className="rounded-xl border px-4 py-2 text-sm">เคลียร์ตะกร้า</button>
          </div>
        </div>
      </section>

      {/* Legend */}
      <section className="rounded-2xl border bg-white p-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Legend color="bg-emerald-500" label="ว่าง" />
          <Legend color="bg-rose-500" label="จองแล้ว" />
          <Legend color="bg-neutral-400" label="ปิดใช้งาน" />
          <Legend color="bg-emerald-600 ring-2 ring-black" label="เลือกแล้ว" />
        </div>
      </section>

      {/* ผังตลาดจาก DB */}
      <section className="rounded-2xl border bg-white p-4">
        <div className="font-semibold mb-3">ผังตลาด</div>
        <div className="space-y-2">
          {ROWS.map((row) => (
            <div key={row} className="grid grid-cols-[40px_repeat(10,minmax(0,1fr))] gap-2 items-center">
              <div className="text-sm font-medium text-neutral-600">{row}</div>
              {Array.from({ length: COLS }, (_, i) => {
                const id = `${row}${i+1}`;
                const disabled = disabledSet.has(id);
                const booked = bookedSet.has(id);
                const selected = cart.includes(id);

                let cls = "h-10 rounded-xl text-xs font-medium flex items-center justify-center ";
                if (disabled) cls += "bg-neutral-300 text-neutral-600 cursor-not-allowed";
                else if (booked) cls += "bg-rose-500 text-white cursor-not-allowed";
                else if (selected) cls += "bg-emerald-600 text-white ring-2 ring-black";
                else cls += "bg-emerald-500/70 hover:bg-emerald-500 text-white";

                return (
                  <button key={id} onClick={()=>toggleLock(id)} disabled={disabled || booked} className={cls} title={id}>
                    {id}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* รายการจองของวันนั้น */}
      <section className="rounded-2xl border bg-white p-4">
        <div className="font-semibold mb-3">รายการจองของวันที่ {dateStr}</div>
        {bookings.length === 0 ? (
          <p className="text-sm text-neutral-500">ยังไม่มีรายการจอง</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {bookings.map((b) => (
              <div key={b.id} className="rounded-2xl border p-3">
                <div className="flex items-center justify-between">
                  <div className="font-semibold">ล็อก {b.stall_id}</div>
                  <span className="rounded-full bg-rose-100 text-rose-600 text-xs px-2 py-0.5">จองแล้ว</span>
                </div>
                <div className="text-sm mt-1">{b.name} · {b.phone}</div>
                <div className="text-sm mt-1">{Number(b.price).toLocaleString()} ฿</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`inline-block h-3 w-3 rounded-sm ${color}`}></span>
      <span className="text-sm text-neutral-700">{label}</span>
    </div>
  );
}
