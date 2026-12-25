import * as React from "react";
import { getRoomTypeKey } from "@/data/content";
import { addDaysISO, todayInNepal } from "@/lib/dates";
import { readRpc } from "@/lib/read-rpc";
import type { BookingPriceQuote, Room } from "@/lib/database.types";

const KEEP_MS = 5 * 60_000;

// The database keeps one monthly rate per room type, so one question per type
// is enough for a page full of rooms.
const cache = new Map<string, { at: number; rate: Promise<number | null> }>();

function monthlyRate(room: Room): Promise<number | null> {
  const key = getRoomTypeKey(room.room_type);
  if (!key) return Promise.resolve(null);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.rate;
  const today = todayInNepal();
  const rate = readRpc<BookingPriceQuote[]>("calculate_booking_price", {
    p_room_id: room.id,
    p_check_in: today,
    p_check_out: addDaysISO(today, 1),
  }).then((result) => {
    if (!result.ok) {
      cache.delete(key);
      return null;
    }
    const value = Number(result.data[0]?.monthly_rate ?? 0);
    return value > 0 ? value : null;
  });
  cache.set(key, { at: Date.now(), rate });
  return rate;
}

/** The monthly rate from the database, or null while it is not known. Guests
 *  can't read the pricing tables, but calculate_booking_price() returns it. */
export function useMonthlyRate(room: Room | null) {
  const [rate, setRate] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!room) return;
    let cancelled = false;
    void monthlyRate(room).then((value) => {
      if (!cancelled) setRate(value);
    });
    return () => {
      cancelled = true;
    };
  }, [room]);
  return rate;
}
