import type { Exercise, Rule } from "./rules";

export interface Attempt {
  exercise_id: string;
  rule_id: string;
  correct: boolean;
  timestamp: number;
}

export interface Mastery {
  total: number;
  correct: number;
  /** Percent correct over the last MASTERY_WINDOW attempts for the rule. */
  percent: number;
  lastAttempt: number | null;
}

export const MASTERY_WINDOW = 20;
export const RECENT_EXCLUDE = 5;
export const DAILY_GOAL = 20;
export const MASTERED_AT = 80;

const pad = (n: number) => String(n).padStart(2, "0");

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function ruleMastery(attempts: Attempt[], ruleId: string): Mastery {
  const forRule = attempts.filter((a) => a.rule_id === ruleId);
  const recent = forRule.slice(-MASTERY_WINDOW);
  const correct = recent.filter((a) => a.correct).length;
  return {
    total: forRule.length,
    correct,
    percent: recent.length ? Math.round((correct * 100) / recent.length) : 0,
    lastAttempt: forRule.at(-1)?.timestamp ?? null,
  };
}

/** Consecutive days with practice, ending today (or yesterday if today is still empty). */
export function computeStreak(attempts: Attempt[], now = Date.now()): number {
  const days = new Set(attempts.map((a) => dayKey(a.timestamp)));
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  if (!days.has(dayKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor.getTime()))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function countToday(attempts: Attempt[], now = Date.now()): number {
  const today = dayKey(now);
  return attempts.filter((a) => dayKey(a.timestamp) === today).length;
}

export function activityByDay(attempts: Attempt[], days = 14, now = Date.now()) {
  const counts = new Map<string, { total: number; correct: number }>();
  for (const a of attempts) {
    const key = dayKey(a.timestamp);
    const c = counts.get(key) ?? { total: 0, correct: 0 };
    c.total++;
    if (a.correct) c.correct++;
    counts.set(key, c);
  }
  const out: { key: string; label: string; total: number; correct: number }[] = [];
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  cursor.setDate(cursor.getDate() - (days - 1));
  for (let i = 0; i < days; i++) {
    const key = dayKey(cursor.getTime());
    const c = counts.get(key) ?? { total: 0, correct: 0 };
    out.push({ key, label: `${pad(cursor.getDate())}.${pad(cursor.getMonth() + 1)}`, ...c });
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

/** Attempted rules, weakest first. */
export function weakestRules(rules: Rule[], attempts: Attempt[]) {
  return rules
    .map((rule) => ({ rule, mastery: ruleMastery(attempts, rule.id) }))
    .filter((x) => x.mastery.total > 0)
    .sort((a, b) => a.mastery.percent - b.mastery.percent);
}

export function shuffle<T>(items: T[], random = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j] as T, arr[i] as T];
  }
  return arr;
}

function recentIds(attempts: Attempt[]): Set<string> {
  return new Set(attempts.slice(-RECENT_EXCLUDE).map((a) => a.exercise_id));
}

/** Error rate drives the weight; untried rules get a middle weight so they still appear. */
export function ruleWeight(m: Mastery): number {
  return m.total === 0 ? 0.6 : 0.15 + (1 - m.percent / 100);
}

export function pickWeakExercises(
  rules: Rule[],
  attempts: Attempt[],
  count = 10,
  random = Math.random,
): Exercise[] {
  const recent = recentIds(attempts);
  const pools = new Map(rules.map((r) => [r.id, r.exercises.filter((e) => !recent.has(e.id))]));
  const weights = new Map(rules.map((r) => [r.id, ruleWeight(ruleMastery(attempts, r.id))]));
  const picked: Exercise[] = [];
  while (picked.length < count) {
    const candidates = rules.filter((r) => (pools.get(r.id)?.length ?? 0) > 0);
    const last = candidates.at(-1);
    if (!last) break;
    const total = candidates.reduce((s, r) => s + (weights.get(r.id) ?? 0), 0);
    let roll = random() * total;
    let chosen = last;
    for (const r of candidates) {
      roll -= weights.get(r.id) ?? 0;
      if (roll < 0) {
        chosen = r;
        break;
      }
    }
    const pool = pools.get(chosen.id) ?? [];
    const [ex] = pool.splice(Math.floor(random() * pool.length), 1);
    if (ex) picked.push(ex);
  }
  return picked;
}

/** Round-robin across shuffled rules so topics alternate; skips the last few exercises. */
export function pickMixed(
  rules: Rule[],
  attempts: Attempt[],
  count = 10,
  random = Math.random,
): Exercise[] {
  const recent = recentIds(attempts);
  const pools = shuffle(rules, random).map((r) =>
    shuffle(
      r.exercises.filter((e) => !recent.has(e.id)),
      random,
    ),
  );
  const out: Exercise[] = [];
  for (let round = 0; out.length < count && pools.some((p) => p.length > round); round++) {
    for (const p of pools) {
      const ex = p[round];
      if (ex && out.length < count) out.push(ex);
    }
  }
  return out;
}

/** All exercises of one rule, shuffled, with the most recently seen ones moved to the end. */
export function orderForRule(rule: Rule, attempts: Attempt[], random = Math.random): Exercise[] {
  const recent = recentIds(attempts);
  const fresh = rule.exercises.filter((e) => !recent.has(e.id));
  const seen = rule.exercises.filter((e) => recent.has(e.id));
  return [...shuffle(fresh, random), ...shuffle(seen, random)];
}
