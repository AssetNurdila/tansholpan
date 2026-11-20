import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { Shuffle, TrendingDown, Clock3 } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { PracticeSession } from "@/components/PracticeSession";
import { RuleRow } from "@/components/RuleRow";
import { Skeleton } from "@/components/ui/skeleton";
import { getAttempts, getDueRules, useProgress } from "@/hooks/use-progress";
import { orderForRule, pickAdaptive, pickWeakExercises } from "@/lib/progress";
import { getRule, rules } from "@/lib/rules";

type TrainerMode = "mixed" | "weak";
type SessionCount = 3 | 5 | 10;

export const Route = createFileRoute("/trainer")({
  validateSearch: (
    s: Record<string, unknown>,
  ): { rule?: string; mode?: TrainerMode; count?: SessionCount } => {
    const out: { rule?: string; mode?: TrainerMode; count?: SessionCount } = {};
    if (typeof s["rule"] === "string") out.rule = s["rule"];
    if (s["mode"] === "mixed" || s["mode"] === "weak") out.mode = s["mode"];
    if (s["count"] === 3 || s["count"] === 5 || s["count"] === 10) out.count = s["count"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Тренажёр — ОрфоЛаб" },
      {
        name: "description",
        content: "Упражнения по орфографии с мгновенной проверкой и объяснением каждой ошибки.",
      },
      { property: "og:title", content: "Тренажёр — ОрфоЛаб" },
      {
        property: "og:description",
        content: "Упражнения по орфографии с мгновенной проверкой и объяснением.",
      },
    ],
  }),
  component: TrainerPage,
});

function TrainerPage() {
  const { rule: ruleId, mode, count = 5 } = Route.useSearch();
  if (!ruleId && !mode) return <TrainerPicker />;

  const rule = getRule(ruleId);
  if (ruleId && !rule) {
    return (
      <div className="card-surface p-6 text-center text-lg">
        Такой темы нет.{" "}
        <Link to="/trainer" search={{}} className="text-primary underline">
          Выбрать тему
        </Link>
      </div>
    );
  }

  const title = rule ? rule.title : mode === "weak" ? "Слабые темы" : "Смешанный режим";
  const build = () => {
    const attempts = getAttempts();
    if (rule) return orderForRule(rule, attempts).slice(0, count);
    return mode === "weak"
      ? pickWeakExercises(rules, attempts, count)
      : pickAdaptive(rules, attempts, count, Math.random, getDueRules());
  };

  return (
    <ClientOnly fallback={<SessionSkeleton />}>
      <PracticeSession key={`${ruleId ?? ""}-${mode ?? ""}-${count}`} title={title} build={build} />
    </ClientOnly>
  );
}

function TrainerPicker() {
  const { mastery, attempts } = useProgress();
  const [count, setCount] = useState<SessionCount>(5);
  return (
    <div>
      <PageHeader title="Тренажёр" subtitle="Одно задание на экране — с проверкой и объяснением" />
      <div className="mb-4 rounded-2xl bg-muted p-4">
        <p className="mb-3 flex items-center gap-2 font-semibold">
          <Clock3 className="size-5 text-primary" />
          Короткое занятие
        </p>
        <div className="grid grid-cols-3 gap-2">
          {([3, 5, 10] as const).map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => setCount(n)}
              className={`min-h-12 rounded-xl border px-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${count === n ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}
            >
              {n} заданий
            </button>
          ))}
        </div>
      </div>
      <div className="mb-6 grid grid-cols-2 gap-3">
        <ModeCard
          to="mixed"
          count={count}
          icon={<Shuffle className="size-6" />}
          title="Смешанный"
          text={`${count} заданий · адаптивно`}
        />
        <ModeCard
          to="weak"
          count={count}
          icon={<TrendingDown className="size-6" />}
          title="Слабые темы"
          text={attempts.length ? "Чаще то, где ошибки" : "Начни с любой темы"}
        />
      </div>
      <h2 className="mb-3 text-xl font-semibold">Или выбери правило</h2>
      <ul className="space-y-3">
        {rules.map((rule, index) => (
          <li key={rule.id}>
            <Link to="/trainer" search={{ rule: rule.id }} className="block">
              <RuleRow rule={rule} index={index} mastery={mastery[rule.id]} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ModeCard({
  to,
  count,
  icon,
  title,
  text,
}: {
  to: TrainerMode;
  count: SessionCount;
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <Link
      to="/trainer"
      search={{ mode: to, count }}
      className="card-surface flex min-h-36 flex-col gap-2 p-4 transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
        {icon}
      </span>
      <span className="text-lg font-semibold">{title}</span>
      <span className="text-sm text-muted-foreground">{text}</span>
    </Link>
  );
}

export function SessionSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="mt-6 h-16 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
    </div>
  );
}
