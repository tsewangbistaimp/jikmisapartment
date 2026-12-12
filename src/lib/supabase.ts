import { createClient } from "@supabase/supabase-js";

// This MUST point at the exact same Supabase project as the Jikmis Apartment
// admin app (jikmis-apartment/). Same VITE_SUPABASE_URL and
// VITE_SUPABASE_ANON_KEY values as that project's .env — this site is a
// second, public-facing frontend for the same backend, not a new one.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && /^https?:\/\//.test(supabaseUrl)
);

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    "Supabase env vars are missing. Copy .env.example to .env and fill in the SAME " +
      "VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY used by the admin app, then restart `npm run dev`."
  );
}

const url = isSupabaseConfigured ? supabaseUrl : "https://placeholder.supabase.co";
const key = isSupabaseConfigured ? supabaseAnonKey : "placeholder-anon-key";

/** Public client for everything a visitor can see without signing in
 *  (rooms, availability, prices, media, services, email codes). It never
 *  uses the guest's Google sign-in, so public pages can't get stuck waiting
 *  on sign-in housekeeping (token refresh, the auth lock shared between
 *  browser tabs). Before this split, a guest who was still signed in could
 *  see the room list stuck on "Loading rooms…". */
export const supabase = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
    storageKey: "sb-jikmis-public",
  },
});

/** Signed-in client: only for "Continue with Google" (useGoogleGuest) and
 *  creating the booking (create_public_booking needs the Google sign-in to
 *  read the verified email on the server). */
export const supabaseAuth = createClient(url, key);
