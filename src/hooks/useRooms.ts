import * as React from "react";
import { readRpc } from "@/lib/read-rpc";
import { supabase } from "@/lib/supabase";
import type { Room } from "@/lib/database.types";


/** Calls `fn` at most once after a burst of calls settles (default 400ms).
 *  A single admin action — e.g. saving a room with a new photo — can write
 *  the same row several times in a row, and each write fires a realtime
 *  event; without this, every event triggered its own full refetch and
 *  re-render, which looked like the page "reloading again and again". */
function useDebounced(fn: () => void, delay = 400) {
  const fnRef = React.useRef(fn);
  fnRef.current = fn;
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => fnRef.current(), delay);
  }, [delay]);
}

/** Only replaces state when the fetched data actually differs, so an
 *  unchanged refetch never re-renders (or re-animates) the page. */
function sameJSON(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Loads every room the public "rooms_public_select" policy allows (see
 *  20260801070000_public_booking_website.sql) — i.e. the exact same `rooms`
 *  table the admin app uses, read-only. Rooms under maintenance are excluded
 *  from what guests can book, but shown as "temporarily unavailable" rather
 *  than hidden, so the room list doesn't look incomplete.
 *
 *  Subscribes to Supabase Realtime on `rooms` so that if reception marks a
 *  room under maintenance (or back to available) while a guest has this
 *  page open, the list updates on its own — no refresh needed.
 *
 *  Some pages mount more than one instance of this hook at once (e.g.
 *  RoomDetails.tsx calls it directly for "related rooms" AND renders
 *  <BookingForm>, which also calls it) — a shared hardcoded channel name
 *  meant the second instance tried to attach a postgres_changes listener to
 *  a channel the first had already subscribed, which supabase-js throws on,
 *  crashing the whole page to a blank screen. useId() gives every instance
 *  its own channel so they never collide. */
export function useRooms() {
  const [rooms, setRooms] = React.useState<Room[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const instanceId = React.useId();

  const load = React.useCallback(async () => {
    const { data, error } = await supabase.from("rooms").select("*").order("price", { ascending: true });
    setLoading(false);
    if (error) {
      setError("The rooms could not be loaded.");
      return; // keep the rooms already on screen
    }
    setError(null);
    const next = (data as Room[]) ?? [];
    setRooms((prev) => (sameJSON(prev, next) ? prev : next));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const reloadSoon = useDebounced(load);
  React.useEffect(() => {
    const channel = supabase
      .channel(`public-rooms-live-${instanceId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "rooms" }, reloadSoon)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [reloadSoon, instanceId]);

  const reload = React.useCallback(() => {
    setLoading(true);
    void load();
  }, [load]);

  return { rooms, loading, error, reload };
}

export function useRoom(roomId: string | undefined) {
  const [room, setRoom] = React.useState<Room | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const instanceId = React.useId();

  const load = React.useCallback(async () => {
    if (!roomId) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from("rooms").select("*").eq("id", roomId).single();
    if (error) setError(error.message);
    const next = (data as Room) ?? null;
    setRoom((prev) => (sameJSON(prev, next) ? prev : next));
    setLoading(false);
  }, [roomId]);

  React.useEffect(() => {
    load();
  }, [load]);

  const reloadSoon = useDebounced(load);
  React.useEffect(() => {
    if (!roomId) return;
    // instanceId keeps this collision-proof if the same room is ever
    // rendered by two mounted components at once (see useRooms() above for
    // the crash this pattern otherwise causes).
    const channel = supabase
      .channel(`public-room-${roomId}-${instanceId}-live`)
      .on("postgres_changes", { event: "*", schema: "public", table: "rooms", filter: `id=eq.${roomId}` }, reloadSoon)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, reloadSoon, instanceId]);

  return { room, loading, error };
}

export type AvailabilityBadge = "available" | "limited" | "full";

/** Live 🟢/🟡/🔴 availability badge per room for the room cards, computed
 *  from confirmed/checked-in bookings over the next 14 days via the
 *  get_rooms_availability_badges() RPC (SECURITY DEFINER — public.bookings
 *  itself has no anon SELECT policy, so this can't be a direct table
 *  query). Recomputes whenever any booking changes, since an approval,
 *  rejection, or cancellation anywhere can shift a room's badge. */
export function useRoomsAvailabilityBadges() {
  // null until they are loaded, so "not known yet" never looks like "free".
  const [badges, setBadges] = React.useState<Record<string, AvailabilityBadge> | null>(null);
  const instanceId = React.useId();

  const load = React.useCallback(async () => {
    const { data, error } = await supabase.rpc("get_rooms_availability_badges", { p_days: 14 });
    if (error) return;
    const map: Record<string, AvailabilityBadge> = {};
    for (const row of (data as { room_id: string; badge: AvailabilityBadge }[]) ?? []) {
      map[row.room_id] = row.badge;
    }
    setBadges((prev) => (sameJSON(prev, map) ? prev : map));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const reloadSoon = useDebounced(load);
  React.useEffect(() => {
    const channel = supabase
      .channel(`rooms-availability-badges-live-${instanceId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, reloadSoon)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [reloadSoon, instanceId]);

  return badges;
}

/** Last check of the exact dates, with is_room_range_available(). It compares
 *  only with confirmed and checked-in stays, never with other pending
 *  requests. If the check fails, `status` is "error": not known, so not free.
 *  The real guard against double booking is inside create_public_booking(). */
export function useDateRangeAvailability(roomId: string | undefined, checkIn: string, checkOut: string) {
  const [state, setState] = React.useState<{ key: string; status: "free" | "booked" | "error" } | null>(null);
  const [attempt, setAttempt] = React.useState(0);
  const wanted = roomId && checkIn && checkOut && checkOut > checkIn ? `${roomId}|${checkIn}|${checkOut}` : null;

  React.useEffect(() => {
    if (!wanted) return;
    let cancelled = false;
    setState(null);
    void readRpc<boolean>("is_room_range_available", { p_room_id: roomId, p_check_in: checkIn, p_check_out: checkOut }).then((result) => {
      if (!cancelled) setState({ key: wanted, status: !result.ok ? "error" : result.data ? "free" : "booked" });
    });
    return () => {
      cancelled = true;
    };
  }, [wanted, roomId, checkIn, checkOut, attempt]);

  const reload = React.useCallback(() => setAttempt((n) => n + 1), []);
  const status: "idle" | "loading" | "free" | "booked" | "error" = !wanted ? "idle" : state?.key === wanted ? state.status : "loading";
  return { status, reload };
}
