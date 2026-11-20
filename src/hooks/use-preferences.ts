import { useCallback, useEffect, useSyncExternalStore } from "react";

export type Preferences = {
  goal: 3 | 5 | 10;
  theme: "light" | "dark" | "system";
  largeText: boolean;
  onboarded: boolean;
};
const KEY = "orfolab:preferences:v1";
const DEFAULTS: Preferences = { goal: 5, theme: "system", largeText: false, onboarded: false };
const listeners = new Set<() => void>();
let snapshot = DEFAULTS;
let rawCache: string | null = null;

function getSnapshot(): Preferences {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== rawCache) {
      rawCache = raw;
      const parsed = raw ? (JSON.parse(raw) as Partial<Preferences>) : {};
      snapshot = { ...DEFAULTS, ...parsed };
    }
  } catch {
    /* use defaults if storage is unavailable */
  }
  return snapshot;
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const storage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", storage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", storage);
  };
}
function save(value: Preferences) {
  snapshot = value;
  rawCache = JSON.stringify(value);
  try {
    localStorage.setItem(KEY, rawCache);
  } catch {
    /* best effort */
  }
  listeners.forEach((cb) => cb());
}

export function usePreferences() {
  const preferences = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULTS);
  const update = useCallback(
    (patch: Partial<Preferences>) => save({ ...getSnapshot(), ...patch }),
    [],
  );
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle(
        "dark",
        preferences.theme === "dark" || (preferences.theme === "system" && media.matches),
      );
    apply();
    media.addEventListener("change", apply);
    document.documentElement.classList.toggle("large-text", preferences.largeText);
    return () => media.removeEventListener("change", apply);
  }, [preferences.theme, preferences.largeText]);
  return { ...preferences, update };
}
