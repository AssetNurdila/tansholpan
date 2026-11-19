import { Link } from "@tanstack/react-router";
import { CheckCircle2, RotateCcw } from "lucide-react";

import { getRule, type Exercise } from "@/lib/rules";

export interface SessionResult {
  exercise: Exercise;
  chosen: string;
  correct: boolean;
}

/** Splits results into rules that went well and rules to repeat. */
export function RuleRecommendations({ results }: { results: SessionResult[] }) {
  const byRule = new Map<string, { correct: number; total: number }>();
  for (const r of results) {
    const s = byRule.get(r.exercise.rule_id) ?? { correct: 0, total: 0 };
    s.total++;
    if (r.correct) s.correct++;
    byRule.set(r.exercise.rule_id, s);
  }
  const good = [...byRule].filter(([, s]) => s.correct === s.total);
  const repeat = [...byRule].filter(([, s]) => s.correct < s.total);

  return (
    <div className="space-y-4">
      {good.length > 0 && (
        <section className="card-surface p-5">
          <h2 className="flex items-center gap-2 text-xl font-semibold text-success-strong">
            <CheckCircle2 className="size-6" aria-hidden /> Хорошо получается
          </h2>
          <ul className="mt-3 space-y-2">
            {good.map(([id]) => (
              <li key={id} className="text-base">{getRule(id)?.title}</li>
            ))}
          </ul>
        </section>
      )}
      {repeat.length > 0 && (
        <section className="card-surface p-5">
          <h2 className="flex items-center gap-2 text-xl font-semibold text-destructive-strong">
            <RotateCcw className="size-6" aria-hidden /> Стоит повторить
          </h2>
          <ul className="mt-3 space-y-3">
            {repeat.map(([id, s]) => (
              <li key={id}>
                <Link
                  to="/rules/$ruleId"
                  params={{ ruleId: id }}
                  className="flex items-center justify-between gap-3 rounded-xl bg-muted px-4 py-3 text-base font-medium hover:bg-accent"
                >
                  <span>{getRule(id)?.title}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {s.correct}/{s.total} →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
