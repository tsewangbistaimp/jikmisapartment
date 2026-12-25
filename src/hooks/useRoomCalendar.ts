import * as React from "react";
import { addMonthsISO, todayInNepal } from "@/lib/dates";
import { readRpc } from "@/lib/read-rpc";
import type { BookedRange } from "@/lib/stay-ranges";

const MONTHS_AHEAD = 12;
const REFRESH_MS = 60_000;
/** After this long without a successful refresh, the days are "unknown". */
const TOO_OLD_MS = 5 * 60_000;

export interface RoomCalendar {
  status: "loading" | "ready" | "error";
  /** Booked stays from today until `lastDay`. Empty unless `status` is ready. */
  ranges: BookedRange[];
  /** We only know the booked days up to here, so a stay must end by this day. */
  lastDay: string;
  /** The last refresh failed; the days shown are a few minutes old at most. */
  refreshFailed: boolean;
  reload: () => void;
}

interface Loaded {
  roomId: string;
  ranges: BookedRange[];
  lastDay: string;
  at: number;
}

const dropIfOld = (prev: Loaded | null) => (prev && Date.now() - prev.at > TOO_OLD_MS ? null : prev);

/** Booked days of one room for the next 12 months.
 *
 *  Reads get_room_booked_ranges(), which gives only the two dates of each
 *  confirmed or checked-in stay. Guests may not read the bookings table, so
 *  they also get no live updates from it: the days are loaded again every 60
 *  seconds, and when the visitor comes back to the tab.
 *
 *  A pending request from another guest never blocks a day. */
export function useRoomCalendar(roomId: string | undefined): RoomCalendar {
  const [loaded, setLoaded] = React.useState<Loaded | null>(null);
  const [failedFor, setFailedFor] = React.useState<string | null>(null);
  const latest = React.useRef(0);

  const load = React.useCallback(async () => {
    if (!roomId) return;
    const request = ++latest.current;
    const today = todayInNepal();
    const lastDay = addMonthsISO(today, MONTHS_AHEAD);
    const result = await readRpc<{ check_in: string; check_out: string }[]>("get_room_booked_ranges", {
      p_room_id: roomId,
      p_from: today,
      p_to: lastDay,
    });
    if (request !== latest.current) return; // a newer request is on its way
    if (result.ok) {
      setFailedFor(null);
      setLoaded({ roomId, lastDay, at: Date.now(), ranges: result.data.map((b) => ({ start: b.check_in, end: b.check_out })) });
    } else {
      setFailedFor(roomId);
      setLoaded(dropIfOld);
    }
  }, [roomId]);

  React.useEffect(() => {
    const requests = latest;
    void load();
    const timer = setInterval(() => {
      if (!document.hidden) void load();
    }, REFRESH_MS);
    const onVisible = () => {
      if (document.hidden) return;
      setLoaded(dropIfOld); // back after a long break: don't show old days as free
      void load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      requests.current++; // ignore an answer that is still on its way
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const reload = React.useCallback(() => {
    setFailedFor(null);
    void load();
  }, [load]);

  const current = loaded?.roomId === roomId ? loaded : null;
  const failed = !!roomId && failedFor === roomId;
  return {
    status: current ? "ready" : failed ? "error" : "loading",
    ranges: current?.ranges ?? [],
    lastDay: current?.lastDay ?? "",
    refreshFailed: !!current && failed,
    reload,
  };
}
