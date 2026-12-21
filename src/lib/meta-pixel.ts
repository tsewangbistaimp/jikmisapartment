// Meta (Facebook) Pixel (ID from the Meta Pixel Code snippet in Events Manager).
// The ID is public (it's visible in every page's network traffic), so it's kept
// here as the default. To use a different pixel, set VITE_META_PIXEL_ID in .env
// locally or in Vercel → Project → Settings → Environment Variables.

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const DEFAULT_PIXEL_ID = "1182989081128496";
const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID as string | undefined)?.trim() || DEFAULT_PIXEL_ID;

let initialised = false;

/** Loads Meta's fbevents.js once and runs fbq('init'). Same as Meta's base code. */
function init(): boolean {
  if (!PIXEL_ID || typeof window === "undefined") return false;
  if (initialised) return true;

  if (!window.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  window.fbq("init", PIXEL_ID);
  initialised = true;
  return true;
}

let lastTrackedPath: string | null = null;

/** Sends a PageView for this path. Repeat calls for the same path are ignored. */
export function trackPageView(path: string) {
  if (path === lastTrackedPath || !init()) return;
  lastTrackedPath = path;
  window.fbq!("track", "PageView");
}
