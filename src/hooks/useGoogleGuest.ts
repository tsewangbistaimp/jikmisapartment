import * as React from "react";
import type { Session } from "@supabase/supabase-js";
import { supabaseAuth as supabase } from "@/lib/supabase";

/** What the booking form needs from a guest who signed in with Google. */
export interface GoogleGuest {
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
}

/** Only a Supabase session that came from Google counts. The email here is
 *  for showing and pre-filling the form only — create_public_booking()
 *  ignores whatever email the browser sends for a Google guest and reads
 *  the verified one from Supabase Auth on the server (see
 *  jikmisaptadmin/supabase/migrations/20261212050000_google_guest_booking.sql). */
function toGoogleGuest(session: Session | null): GoogleGuest | null {
  const user = session?.user;
  if (!user?.email) return null;
  const isGoogle =
    user.app_metadata?.provider === "google" || (user.identities ?? []).some((i) => i.provider === "google");
  if (!isGoogle) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const pick = (...keys: string[]) => {
    for (const k of keys) if (typeof meta[k] === "string" && (meta[k] as string).trim()) return (meta[k] as string).trim();
    return null;
  };
  return {
    email: user.email.toLowerCase(),
    fullName: pick("full_name", "name"),
    avatarUrl: pick("avatar_url", "picture"),
  };
}

function readOAuthError(): string | null {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const description = query.get("error_description") ?? hash.get("error_description");
  const code = query.get("error") ?? hash.get("error");
  if (!description && !code) return null;
  const url = new URL(window.location.href);
  ["error", "error_code", "error_description"].forEach((k) => url.searchParams.delete(k));
  url.hash = "";
  window.history.replaceState(window.history.state, "", url.toString());
  const text = (description ?? code ?? "").replace(/\+/g, " ");
  if (/signups? not allowed/i.test(text)) {
    return "Google sign-in isn't open for new guests yet. Please enter your details below instead.";
  }
  return `Google sign-in didn't finish (${text}). Please try again or enter your details below.`;
}

/** "Continue with Google" for the booking form, using Supabase Auth's
 *  built-in Google provider. Google's token is checked by Supabase on its
 *  server, and the Google client secret lives only in the Supabase
 *  dashboard — nothing secret is in this website's code. */
export function useGoogleGuest() {
  const [guest, setGuest] = React.useState<GoogleGuest | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    // If Google sign-in failed, Supabase sends the guest back with an error
    // in the address (for example when sign-ups are turned off). Show it
    // instead of failing silently, then tidy the address bar.
    const oauthError = readOAuthError();
    if (oauthError) setError(oauthError);
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setGuest(toGoogleGuest(data.session));
      setLoading(false);
    });
    // Never leave the Google button disabled forever if sign-in
    // housekeeping is slow; the booking form works without it.
    const fallback = setTimeout(() => {
      if (active) setLoading(false);
    }, 5000);
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setGuest(toGoogleGuest(session));
      setLoading(false);
    });
    return () => {
      active = false;
      clearTimeout(fallback);
      listener.subscription.unsubscribe();
    };
  }, []);

  /** Sends the guest to Google, then back to this same page. */
  const signIn = React.useCallback(async () => {
    setError(null);
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + window.location.pathname + window.location.search,
        queryParams: { prompt: "select_account" },
      },
    });
    if (authError) {
      setError("Couldn't start Google sign-in. Please try again or use your email instead.");
      return false;
    }
    return true;
  }, []);

  const signOut = React.useCallback(async () => {
    await supabase.auth.signOut({ scope: "local" });
    setGuest(null);
  }, []);

  return { guest, loading, error, signIn, signOut };
}
