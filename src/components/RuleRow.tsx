import { ChevronRight } from "lucide-react";

import { MasteryBar } from "@/components/MasteryBar";
import type { Mastery } from "@/lib/progress";
import type { Rule } from "@/lib/rules";

export function RuleRow({
  rule,
  mastery,
  index,
}: {
  rule: Rule;
  mastery?: Mastery | undefined;
  index: number;
}) {
  const tried = (mastery?.total ?? 0) > 0;
  return (
    <div className="card-surface book-lift flex items-center gap-4 p-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[4px] border border-gold/60 font-display text-2xl font-bold text-primary">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-xl font-bold leading-snug">{rule.title}</p>
          <span
            className={`smallcaps rounded-[3px] border border-current/20 px-2 py-0.5 text-xs font-bold ${!tried ? "bg-muted text-muted-foreground" : (mastery?.percent ?? 0) >= 80 ? "bg-success-soft text-success-strong" : "bg-primary-soft text-accent-foreground"}`}
          >
            {!tried ? "Новое" : (mastery?.percent ?? 0) >= 80 ? "Знаю" : "Учу"}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <MasteryBar percent={mastery?.percent ?? 0} className="h-2" />
          <span className="w-12 shrink-0 text-right text-sm tabular-nums text-muted-foreground">
            {tried ? `${mastery?.percent}%` : "—"}
          </span>
        </div>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </div>
  );
}
