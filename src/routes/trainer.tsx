import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { Shuffle, TrendingDown } from "lucide-react";

import { AIPracticeSession } from "@/components/AIPracticeSession";
import { PageHeader } from "@/components/PageHeader";
import { RuleRow } from "@/components/RuleRow";
import { Skeleton } from "@/components/ui/skeleton";
import { useProgress } from "@/hooks/use-progress";
import { getRule, rules } from "@/lib/rules";

type TrainerMode = "mixed" | "weak" | "ai";

export const Route = createFileRoute("/trainer")({
  validateSearch: (s: Record<string, unknown>): { rule?: string; mode?: TrainerMode } => {
    const out: { rule?: string; mode?: TrainerMode } = {};
    if (typeof s["rule"] === "string") out.rule = s["rule"];
    if (s["mode"] === "mixed" || s["mode"] === "weak" || s["mode"] === "ai") out.mode = s["mode"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Тренажёр — ОрфоЛаб" },
      {
        name: "description",
        content: "Новые упражнения по орфографии от ИИ с мгновенной проверкой.",
      },
      { property: "og:title", content: "Тренажёр — ОрфоЛаб" },
      {
        property: "og:description",
        content: "Практикуй правила на новых заданиях без ограничения по количеству.",
      },
    ],
  }),
  component: TrainerPage,
});

function TrainerPage() {
  const { rule: ruleId, mode } = Route.useSearch();
  if (!ruleId && !mode) return <TrainerPicker />;

  if (ruleId && !getRule(ruleId)) {
    return (
      <div className="card-surface p-6 text-center text-lg">
        Такой темы нет.{" "}
        <Link to="/trainer" search={{}} className="text-primary underline">
          Выбрать тему
        </Link>
      </div>
    );
  }

  const practiceMode = mode === "weak" ? "weak" : mode === "ai" ? "ai" : "mixed";
  return (
    <ClientOnly fallback={<Skeleton className="h-64 w-full" />}>
      <AIPracticeSession
        key={`${ruleId ?? ""}-${practiceMode}`}
        ruleId={ruleId}
        mode={practiceMode}
      />
    </ClientOnly>
  );
}

function TrainerPicker() {
  const { mastery, attempts } = useProgress();
  return (
    <div>
      <PageHeader title="Тренажёр" subtitle="ИИ создаёт новые задания по правилам курса" />
      <div className="mb-6 grid grid-cols-2 gap-3">
        <ModeCard
          to="mixed"
          icon={<Shuffle className="size-6" />}
          title="Все правила"
          text="Каждый раз новое задание"
        />
        <ModeCard
          to="weak"
          icon={<TrendingDown className="size-6" />}
          title="Слабые темы"
          text={attempts.length ? "Больше практики там, где были ошибки" : "Начни с любой темы"}
        />
      </div>
      <h2 className="mb-3 text-xl font-semibold">Или выбери правило</h2>
      <ul className="space-y-3">
        {rules.map((rule, index) => (
          <li key={rule.id}>
            <Link to="/trainer" search={{ rule: rule.id, mode: "ai" }} className="block">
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
  icon,
  title,
  text,
}: {
  to: "mixed" | "weak";
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <Link
      to="/trainer"
      search={{ mode: to }}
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
