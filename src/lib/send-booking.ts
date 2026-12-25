import { supabase, supabaseAuth } from "@/lib/supabase";
import type { CreatePublicBookingArgs, PublicBookingResult } from "@/lib/database.types";
import { saveBooking, toSavedBooking, type SavedBooking } from "@/lib/saved-bookings";

const SEND_TIMEOUT_MS = 20000;
const NOTIFY_RETRY_MS = [5000, 20000];
const UNCONFIRMED_KEY = "jikmis-booking-unconfirmed";

export type SendResult =
  | { kind: "sent"; booking: SavedBooking }
  /** The server said no, so nothing was saved. */
  | { kind: "refused"; reason: "dates" | "email" | "other"; message: string }
  /** No clear answer. The request may already be saved, so it must not be
   *  sent again. `late` settles if the answer still arrives. */
  | { kind: "unconfirmed"; late: Promise<SendResult> | null };

// A request that started and never got a clear answer is remembered for this
// tab, so refreshing the page doesn't quietly offer the send button again.
export function hasUnconfirmedRequest() {
  try {
    return window.sessionStorage.getItem(UNCONFIRMED_KEY) === "1";
  } catch {
    return false;
  }
}

function markUnconfirmed(on: boolean) {
  try {
    if (on) window.sessionStorage.setItem(UNCONFIRMED_KEY, "1");
    else window.sessionStorage.removeItem(UNCONFIRMED_KEY);
  } catch {
    // storage is turned off
  }
}

/** Asks the server to email the staff and the guest. If the call fails it is
 *  tried again after 5 and then 20 seconds. The server never sends the same
 *  email twice. A failure here is never shown: the booking itself is saved. */
export async function notifyNewBooking(bookingId: string) {
  for (let attempt = 0; ; attempt++) {
    try {
      const { data, error } = await supabase.functions.invoke("notify-new-booking", { body: { booking_id: bookingId } });
      if (!error && !(data as { error?: string } | null)?.error) return;
    } catch {
      // try again below
    }
    if (attempt >= NOTIFY_RETRY_MS.length) return;
    await new Promise((resolve) => setTimeout(resolve, NOTIFY_RETRY_MS[attempt]));
  }
}

function refusal(error: { code?: string; message?: string }): SendResult {
  const text = (error.message ?? "").toLowerCase();
  if (error.code === "23P01" || text.includes("overlap") || text.includes("no longer available")) {
    return { kind: "refused", reason: "dates", message: "These dates are no longer free. Please choose other dates." };
  }
  if (text.includes("verif")) {
    return { kind: "refused", reason: "email", message: "Your email check has run out. Please get a new code, then send again." };
  }
  if (error.code === "PGRST301" || error.code === "PGRST303") {
    return { kind: "refused", reason: "email", message: "Your Google sign-in has ended. Please sign in again." };
  }
  // P0001 is a message written for people inside create_public_booking().
  return {
    kind: "refused",
    reason: "other",
    message: error.code === "P0001" && error.message ? error.message : "Your request was not sent. Please try again, or ask us on WhatsApp.",
  };
}

async function callServer(args: CreatePublicBookingArgs): Promise<SendResult> {
  try {
    // Typed-email bookings (with a code token) use the public client. Google
    // guests need the signed-in client, so the server can read their email.
    const client = args.p_verification_token ? supabase : supabaseAuth;
    const { data, error } = await client.rpc("create_public_booking", args);
    if (error) {
      // Only an error with a code comes from the database, which then saved
      // nothing. Without a code the connection or a gateway failed, and the
      // booking may or may not be saved.
      if (!error.code) return { kind: "unconfirmed", late: null };
      markUnconfirmed(false);
      return refusal(error);
    }
    const row = (Array.isArray(data) ? data[0] : data) as PublicBookingResult | null;
    if (!row?.booking_number) return { kind: "unconfirmed", late: null };
    markUnconfirmed(false);
    const booking = toSavedBooking(row);
    saveBooking(booking);
    void notifyNewBooking(row.booking_id);
    return { kind: "sent", booking };
  } catch {
    return { kind: "unconfirmed", late: null };
  }
}

/** Calls create_public_booking(), the only way this site can make a booking.
 *  The server checks everything again and decides the total. */
export async function sendBooking(args: CreatePublicBookingArgs): Promise<SendResult> {
  if (navigator.onLine === false) {
    return { kind: "refused", reason: "other", message: "You are offline, so nothing was sent. Connect to the internet and try again." };
  }
  markUnconfirmed(true);
  const answer = callServer(args);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<SendResult>((resolve) => {
    timer = setTimeout(() => resolve({ kind: "unconfirmed", late: answer }), SEND_TIMEOUT_MS);
  });
  const result = await Promise.race([answer, timeout]);
  clearTimeout(timer);
  return result;
}
