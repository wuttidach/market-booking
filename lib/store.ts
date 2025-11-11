// lib/store.ts
export type Booking = { name: string; phone: string; price: number };
export type DayBookings = Record<string, Booking>;
export type BookingsByDate = Record<string, DayBookings>;

const LS_KEY = "market-booking-v1";

export type StoreShape = {
  dateStr: string;
  price: number;
  coupon: string;
  cart: string[];
  bookingsByDate: BookingsByDate;
};

export function readStore(): StoreShape | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeStore(obj: StoreShape) {
  localStorage.setItem(LS_KEY, JSON.stringify(obj));
}

export function mergeBookings(dateStr: string, updates: DayBookings) {
  const s = readStore();
  if (!s) return;
  const next = { ...s };
  next.bookingsByDate[dateStr] = {
    ...(next.bookingsByDate[dateStr] || {}),
    ...updates,
  };
  writeStore(next);
}

export function deleteBooking(dateStr: string, lockId: string) {
  const s = readStore();
  if (!s) return;
  const next = { ...s };
  const day = { ...(next.bookingsByDate[dateStr] || {}) };
  delete day[lockId];
  next.bookingsByDate[dateStr] = day;
  writeStore(next);
}

export function clearDay(dateStr: string) {
  const s = readStore();
  if (!s) return;
  const next = { ...s };
  next.bookingsByDate[dateStr] = {};
  writeStore(next);
}
