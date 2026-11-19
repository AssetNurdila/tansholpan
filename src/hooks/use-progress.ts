import { useCallback, useMemo, useSyncExternalStore } from "react";

import { rules } from "@/lib/rules";
import {
  type Attempt,
  computeStreak,
  countToday,
  ruleMastery,
  type Mastery,
} from "@/lib/progress";

const KEY = "orfolab:attempts:v1";
const MAX_STORED = 3000;
const EMPTY: Attempt[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: Attempt[] = EMPTY;

/** Current attempts from localStorage (stable reference until storage changes). */
export function getAttempts(): Attempt[] {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cached;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      cached = Array.isArray(parsed) ? (parsed as Attempt[]) : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function write(next: Attempt[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next.slice(-MAX_STORED)));
  } catch {
    /* storage full or blocked: progress is best-effort */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress() {
  const attempts = useSyncExternalStore(subscribe, getAttempts, () => EMPTY);

  const record = useCallback((a: Omit<Attempt, "timestamp">) => {
    write([...getAttempts(), { ...a, timestamp: Date.now() }]);
  }, []);

  const reset = useCallback(() => write([]), []);

  const mastery = useMemo(() => {
    const out: Record<string, Mastery> = {};
    for (const r of rules) out[r.id] = ruleMastery(attempts, r.id);
    return out;
  }, [attempts]);

  const streak = useMemo(() => computeStreak(attempts), [attempts]);
  const todayCount = useMemo(() => countToday(attempts), [attempts]);

  return { attempts, record, reset, mastery, streak, todayCount };
}
