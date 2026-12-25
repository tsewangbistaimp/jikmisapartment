import * as React from "react";

export type Theme = "system" | "light" | "dark";

// The same key is read by the small script in index.html, which sets the
// colours before the page is drawn.
const KEY = "jikmis-theme";
const listeners = new Set<() => void>();
const darkSystem = () => window.matchMedia("(prefers-color-scheme: dark)");

function readTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // storage is turned off
  }
  return "system";
}

let theme: Theme = readTheme();

const isDark = () => theme === "dark" || (theme === "system" && darkSystem().matches);

function apply() {
  document.documentElement.dataset.theme = isDark() ? "dark" : "light";
  listeners.forEach((notify) => notify());
}

export function setTheme(next: Theme) {
  theme = next;
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    // the choice still works until the page is closed
  }
  apply();
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  const system = darkSystem();
  system.addEventListener("change", apply);
  return () => {
    listeners.delete(notify);
    system.removeEventListener("change", apply);
  };
}

export const useTheme = () => React.useSyncExternalStore(subscribe, () => theme);
export const useIsDark = () => React.useSyncExternalStore(subscribe, isDark);
