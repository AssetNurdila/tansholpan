import { describe, expect, it } from "vitest";

import {
  type Attempt,
  computeStreak,
  pickMixed,
  pickWeakExercises,
  ruleMastery,
} from "./progress";
import { rules } from "./rules";

const DAY = 86_400_000;
const NOW = new Date(2026, 10, 19, 15, 0).getTime();
const at = (daysAgo: number, correct = true, ex = "uv-1", rule = "unstressed-vowels"): Attempt => ({
  exercise_id: ex,
  rule_id: rule,
  correct,
  timestamp: NOW - daysAgo * DAY,
});

function seeded(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe("streak", () => {
  it("counts consecutive days ending today", () => {
    expect(computeStreak([at(0), at(1), at(2), at(4)], NOW)).toBe(3);
  });
  it("keeps the streak when only yesterday has practice", () => {
    expect(computeStreak([at(1), at(2)], NOW)).toBe(2);
  });
  it("drops to 0 after a missed day", () => {
    expect(computeStreak([at(2), at(3)], NOW)).toBe(0);
  });
});

describe("mastery", () => {
  it("is the percent of correct answers for the rule", () => {
    const m = ruleMastery([at(0, true), at(0, false), at(0, true), at(0, true)], "unstressed-vowels");
    expect(m.percent).toBe(75);
    expect(m.total).toBe(4);
  });
});

describe("weak topics selection", () => {
  it("never repeats any of the last 5 exercises", () => {
    const last5 = ["uv-1", "uv-2", "pc-1", "nn-1", "zs-1"];
    const attempts = last5.map((id, i) => ({ ...at(0, false, id), timestamp: NOW + i }));
    for (let seed = 1; seed < 30; seed++) {
      const picked = pickWeakExercises(rules, attempts, 10, seeded(seed));
      expect(picked.some((e) => last5.includes(e.id))).toBe(false);
    }
  });

  it("picks the rule with more errors far more often", () => {
    const attempts: Attempt[] = [
      ...Array.from({ length: 10 }, () => at(1, false, "pc-1", "paired-consonants")),
      ...Array.from({ length: 10 }, () => at(1, true, "zs-1", "zhi-shi")),
    ];
    const two = rules.filter((r) => r.id === "paired-consonants" || r.id === "zhi-shi");
    const rng = seeded(7);
    let weak = 0;
    let strong = 0;
    for (let i = 0; i < 300; i++) {
      const [ex] = pickWeakExercises(two, attempts, 1, rng);
      if (ex?.rule_id === "paired-consonants") weak++;
      else strong++;
    }
    expect(weak).toBeGreaterThan(strong * 3);
  });
});

describe("mixed test", () => {
  it("has 10 questions from 10 different rules", () => {
    const picked = pickMixed(rules, [], 10, seeded(3));
    expect(picked).toHaveLength(10);
    expect(new Set(picked.map((e) => e.rule_id)).size).toBe(10);
  });
});
