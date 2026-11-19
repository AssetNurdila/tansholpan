import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { Layers, Timer } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { RuleRow } from "@/components/RuleRow";
import { TestSession } from "@/components/TestSession";
import { Skeleton } from "@/components/ui/skeleton";
import { getAttempts, useProgress } from "@/hooks/use-progress";
import { orderForRule, pickMixed } from "@/lib/progress";
import { getRule, rules } from "@/lib/rules";

type TestMode = "mixed" | "mini";
const TEST_LENGTH = 10;
const MINI_LENGTH = 5;

export const Route = createFileRoute("/tests")({
  validateSearch: (s: Record<string, unknown>): { rule?: string; mode?: TestMode } => {
    const out: { rule?: string; mode?: TestMode } = {};
    if (typeof s["rule"] === "string") out.rule = s["rule"];
    if (s["mode"] === "mixed" || s["mode"] === "mini") out.mode = s["mode"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Тесты — ОрфоЛаб" },
      { name: "description", content: "Тест по одной теме или смешанный тест из 10 вопросов с разбором и рекомендациями." },
      { property: "og:title", content: "Тесты — ОрфоЛаб" },
      { property: "og:description", content: "Проверь себя: тесты по орфографии с рекомендациями." },
    ],
  }),
  component: TestsPage,
});

function TestsPage() {
  const { rule: ruleId, mode } = Route.useSearch();
  if (!ruleId && !mode) return <TestPicker />;

  const rule = getRule(ruleId);
  if (ruleId && !rule) {
    return (
      <div className="card-surface p-6 text-center text-lg">
        Такой темы нет.{" "}
        <Link to="/tests" search={{}} className="text-primary underline">
          Выбрать тест
        </Link>
      </div>
    );
  }

  const title = rule ? `Тест: ${rule.title}` : mode === "mini" ? "Мини-тест" : "Смешанный тест";
  const build = () => {
    const attempts = getAttempts();
    if (rule) return orderForRule(rule, attempts).slice(0, TEST_LENGTH);
    return pickMixed(rules, attempts, mode === "mini" ? MINI_LENGTH : TEST_LENGTH);
  };

  return (
    <ClientOnly fallback={<Skeleton className="h-64 w-full" />}>
      <TestSession key={`${ruleId ?? ""}-${mode ?? ""}`} title={title} build={build} />
    </ClientOnly>
  );
}

function TestPicker() {
  const { mastery } = useProgress();
  return (
    <div>
      <PageHeader title="Тесты" subtitle="Без подсказок — разбор и советы в конце" />
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link to="/tests" search={{ mode: "mixed" }} className="card-surface flex flex-col gap-2 p-4 transition-shadow hover:shadow-lift">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
            <Layers className="size-6" />
          </span>
          <span className="text-lg font-semibold">Смешанный</span>
          <span className="text-sm text-muted-foreground">{TEST_LENGTH} вопросов, все правила</span>
        </Link>
        <Link to="/tests" search={{ mode: "mini" }} className="card-surface flex flex-col gap-2 p-4 transition-shadow hover:shadow-lift">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
            <Timer className="size-6" />
          </span>
          <span className="text-lg font-semibold">Мини-тест</span>
          <span className="text-sm text-muted-foreground">{MINI_LENGTH} вопросов, ~5 минут</span>
        </Link>
      </div>
      <h2 className="mb-3 text-xl font-semibold">Тест по теме</h2>
      <ul className="space-y-3">
        {rules.map((rule, index) => (
          <li key={rule.id}>
            <Link to="/tests" search={{ rule: rule.id }} className="block">
              <RuleRow rule={rule} index={index} mastery={mastery[rule.id]} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
