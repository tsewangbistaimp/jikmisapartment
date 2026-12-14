import * as React from "react";
import { supabase, supabaseAuth } from "@/lib/supabase";
import type { PublicBookingResult } from "@/lib/database.types";

/** eSewa payment for a website booking's advance.
 *
 *  Starting: calls the esewa-initiate Edge Function with ONLY the booking id
 *  and "half" | "full". The server checks the Google sign-in, decides the
 *  amount from the database and signs the eSewa form with a secret key that
 *  never reaches this website. We then post that signed form to eSewa.
 *
 *  Checking: the esewa-verify Edge Function asks eSewa's status API directly.
 *  The website never decides on its own that a payment succeeded.
 *  See jikmisaptadmin/supabase/functions/esewa-initiate and esewa-verify. */

export type EsewaOption = "half" | "full";

/** Remembers the booking so the failure page can offer "Try again". */
const LAST_BOOKING_KEY = "jikmis-esewa-last-booking";

export function rememberBookingForPayment(booking: PublicBookingResult) {
  try {
    sessionStorage.setItem(LAST_BOOKING_KEY, JSON.stringify(booking));
  } catch {
    // Private mode etc.: "Try again" just won't be offered.
  }
}

export function recallBookingForPayment(): PublicBookingResult | null {
  try {
    const raw = sessionStorage.getItem(LAST_BOOKING_KEY);
    return raw ? (JSON.parse(raw) as PublicBookingResult) : null;
  } catch {
    return null;
  }
}

/** Reads the { error } message our Edge Functions return, if any. */
async function functionErrorMessage(error: unknown, fallback: string): Promise<string> {
  const context = (error as { context?: Response } | null)?.context;
  if (context && typeof context.json === "function") {
    try {
      const body = await context.json();
      if (body && typeof body.error === "string" && body.error) return body.error;
    } catch {
      // not JSON
    }
  }
  return fallback;
}

/** Builds a hidden form with eSewa's signed fields and submits it, which
 *  takes the guest to eSewa's payment page. */
function postToEsewa(formUrl: string, fields: Record<string, string>) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = formUrl;
  form.style.display = "none";
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export function useEsewaPayment() {
  const [starting, setStarting] = React.useState<EsewaOption | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const startPayment = React.useCallback(async (booking: PublicBookingResult, option: EsewaOption) => {
    setError(null);
    setStarting(option);
    rememberBookingForPayment(booking);

    // supabaseAuth carries the guest's Google sign-in, which the server checks.
    const { data, error: fnError } = await supabaseAuth.functions.invoke("esewa-initiate", {
      body: { booking_id: booking.booking_id, option },
    });

    if (fnError) {
      setError(await functionErrorMessage(fnError, "Couldn't start the eSewa payment. Please try again."));
      setStarting(null);
      return;
    }

    const formUrl = data?.form_url;
    const fields = data?.fields;
    if (typeof formUrl !== "string" || !/^https:\/\//.test(formUrl) || !fields || typeof fields !== "object") {
      setError("Couldn't start the eSewa payment. Please try again.");
      setStarting(null);
      return;
    }

    // Leaves the page; "starting" stays set so the button keeps spinning.
    postToEsewa(formUrl, fields as Record<string, string>);
  }, []);

  return { startPayment, starting, error };
}

/** Result of esewa-verify, as shown on the success/failure pages. */
export interface EsewaCheckResult {
  outcome: string;
  status: string;
  booking_number: string | null;
}

/** Asks the server to check a payment with eSewa. Pass the "data" eSewa put
 *  in the success address, or the transaction_uuid from the failure address. */
export async function checkEsewaPayment(
  input: { data: string } | { transaction_uuid: string },
): Promise<{ result: EsewaCheckResult | null; error: string | null }> {
  // No sign-in needed: the server only trusts eSewa's own answer.
  const { data, error } = await supabase.functions.invoke("esewa-verify", { body: input });
  if (error) {
    return { result: null, error: await functionErrorMessage(error, "Couldn't check your payment. Please try again.") };
  }
  return { result: data as EsewaCheckResult, error: null };
}
