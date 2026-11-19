import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { Shuffle, TrendingDown } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { PracticeSession } from "@/components/PracticeSession";
import { RuleRow } from "@/components/RuleRow";
import { Skeleton } from "@/components/ui/skeleton";
import { getAttempts, useProgress } from "@/hooks/use-progress";
import { orderForRule, pickMixed, pickWeakExercises } from "@/lib/progress";
import { getRule, rules } from "@/lib/rules";

type TrainerMode = "mixed" | "weak";

export const Route = createFileRoute("/trainer")({
  validateSearch: (s: Record<string, unknown>): { rule?: string; mode?: TrainerMode } => {
    const out: { rule?: string; mode?: TrainerMode } = {};
    if (typeof s["rule"] === "string") out.rule = s["rule"];
    if (s["mode"] === "mixed" || s["mode"] === "weak") out.mode = s["mode"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Тренажёр — ОрфоЛаб" },
      { name: "description", content: "Упражнения по орфографии с мгновенной проверкой и объяснением каждой ошибки." },
      { property: "og:title", content: "Тренажёр — ОрфоЛаб" },
      { property: "og:description", content: "Упражнения по орфографии с мгновенной проверкой и объяснением." },
    ],
  }),
  component: TrainerPage,
});

function TrainerPage() {
  const { rule: ruleId, mode } = Route.useSearch();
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
    if (rule) return orderForRule(rule, attempts);
    return mode === "weak" ? pickWeakExercises(rules, attempts, 10) : pickMixed(rules, attempts, 10);
  };

  return (
    <ClientOnly fallback={<SessionSkeleton />}>
      <PracticeSession key={`${ruleId ?? ""}-${mode ?? ""}`} title={title} build={build} />
    </ClientOnly>
  );
}

function TrainerPicker() {
  const { mastery, attempts } = useProgress();
  return (
    <div>
      <PageHeader title="Тренажёр" subtitle="Одно задание на экране — с проверкой и объяснением" />
      <div className="mb-6 grid grid-cols-2 gap-3">
        <ModeCard to="mixed" icon={<Shuffle className="size-6" />} title="Смешанный" text="10 заданий по всем правилам" />
        <ModeCard
          to="weak"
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

function ModeCard({ to, icon, title, text }: { to: TrainerMode; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link
      to="/trainer"
      search={{ mode: to }}
      className="card-surface flex flex-col gap-2 p-4 transition-shadow hover:shadow-lift"
    >
      <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">{icon}</span>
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
