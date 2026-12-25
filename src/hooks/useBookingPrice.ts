import * as React from "react";
import { readRpc } from "@/lib/read-rpc";
import type { BookingPriceQuote } from "@/lib/database.types";

/** The live price from calculate_booking_price(), the same database function
 *  that create_public_booking() uses for the real total. Nothing is worked
 *  out here. `quote` is only ever the price of the dates passed in: while new
 *  dates load, the old price is gone. */
export function useBookingPrice(roomId: string | undefined, checkIn: string, checkOut: string) {
  const [state, setState] = React.useState<{ key: string; quote: BookingPriceQuote | null } | null>(null);
  const [attempt, setAttempt] = React.useState(0);
  const wanted = roomId && checkIn && checkOut && checkOut > checkIn ? `${roomId}|${checkIn}|${checkOut}` : null;

  React.useEffect(() => {
    if (!wanted) return;
    let cancelled = false;
    setState(null);
    void readRpc<BookingPriceQuote | BookingPriceQuote[]>("calculate_booking_price", {
      p_room_id: roomId,
      p_check_in: checkIn,
      p_check_out: checkOut,
    }).then((result) => {
      if (cancelled) return;
      const row = result.ok ? (Array.isArray(result.data) ? result.data[0] : result.data) : null;
      // A total of 0 means the room has no price set, not a free stay.
      setState({ key: wanted, quote: row && Number(row.total_amount) > 0 ? row : null });
    });
    return () => {
      cancelled = true;
    };
  }, [wanted, roomId, checkIn, checkOut, attempt]);

  const reload = React.useCallback(() => setAttempt((n) => n + 1), []);
  const current = wanted && state?.key === wanted ? state : null;
  const status: "idle" | "loading" | "ready" | "error" = !wanted ? "idle" : !current ? "loading" : current.quote ? "ready" : "error";
  return { quote: current?.quote ?? null, status, reload };
}
