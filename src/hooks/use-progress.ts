import { useCallback, useMemo, useSyncExternalStore } from "react";

import { rules } from "@/lib/rules";
import { type Attempt, computeStreak, countToday, ruleMastery, type Mastery } from "@/lib/progress";

const KEY = "orfolab:attempts:v1";
const REVIEW_KEY = "orfolab:review:v1";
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

function updateReview(a: Omit<Attempt, "timestamp">, now = Date.now()) {
  try {
    const schedule = JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}") as Record<
      string,
      { stage: number; nextAt: number }
    >;
    const stage = a.correct ? Math.min(2, (schedule[a.rule_id]?.stage ?? -1) + 1) : 0;
    const intervalDays = [1, 3, 7][stage] ?? 1;
    schedule[a.rule_id] = { stage, nextAt: now + intervalDays * 86_400_000 };
    localStorage.setItem(REVIEW_KEY, JSON.stringify(schedule));
  } catch {
    /* review scheduling is best-effort */
  }
}

export function getDueRules(now = Date.now()): string[] {
  if (typeof window === "undefined") return [];
  try {
    const schedule = JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}") as Record<
      string,
      { nextAt: number }
    >;
    return Object.entries(schedule)
      .filter(([, item]) => item.nextAt <= now)
      .map(([id]) => id);
  } catch {
    return [];
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => (e.key === KEY || e.key === REVIEW_KEY) && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress() {
  const attempts = useSyncExternalStore(subscribe, getAttempts, () => EMPTY);

  const record = useCallback((a: Omit<Attempt, "timestamp">) => {
    updateReview(a);
    write([...getAttempts(), { ...a, timestamp: Date.now() }]);
  }, []);

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(REVIEW_KEY);
    } catch {
      /* ignore */
    }
    write([]);
  }, []);

  const mastery = useMemo(() => {
    const out: Record<string, Mastery> = {};
    for (const r of rules) out[r.id] = ruleMastery(attempts, r.id);
    return out;
  }, [attempts]);

  const streak = useMemo(() => computeStreak(attempts), [attempts]);
  const todayCount = useMemo(() => countToday(attempts), [attempts]);

  return { attempts, record, reset, mastery, streak, todayCount };
}
