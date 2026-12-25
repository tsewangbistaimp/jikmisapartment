import { supabase } from "@/lib/supabase";

const TIMEOUT_MS = 15000;

/** Calls a read-only database function. Any problem, including no answer
 *  within 15 seconds, comes back as `ok: false`, so a page can show an error
 *  with "Try again" instead of treating "we don't know" as an empty answer. */
export async function readRpc<T>(name: string, args: Record<string, unknown>): Promise<{ ok: true; data: T } | { ok: false }> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), TIMEOUT_MS);
  });
  try {
    const result = await Promise.race([supabase.rpc(name, args), timeout]);
    if (!result || result.error || result.data == null) return { ok: false };
    return { ok: true, data: result.data as T };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}
