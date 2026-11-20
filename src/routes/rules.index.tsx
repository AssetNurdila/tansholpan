import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Search } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { RuleRow } from "@/components/RuleRow";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/hooks/use-progress";
import { rules } from "@/lib/rules";

export const Route = createFileRoute("/rules/")({
  head: () => ({
    meta: [
      { title: "Правила орфографии — ОрфоЛаб" },
      {
        name: "description",
        content:
          "10 ключевых правил русской орфографии простым языком: как узнать, как проверить, исключения.",
      },
      { property: "og:title", content: "Правила орфографии — ОрфоЛаб" },
      {
        property: "og:description",
        content: "10 ключевых правил русской орфографии простым языком.",
      },
    ],
  }),
  component: RulesPage,
});

function RulesPage() {
  const { mastery } = useProgress();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Все темы");
  const [status, setStatus] = useState("Все");
  const categories = ["Все темы", ...new Set(rules.map(({ title }) => categoryOf(title)))];
  const q = query.trim().toLowerCase();
  const list = rules
    .map((rule, index) => ({ rule, index }))
    .filter(
      ({ rule }) =>
        (!q || `${rule.title} ${rule.explanation}`.toLowerCase().includes(q)) &&
        (category === "Все темы" || categoryOf(rule.title) === category),
    )
    .filter(
      ({ rule }) =>
        status === "Все" ||
        (status === "Новое"
          ? !mastery[rule.id]?.total
          : status === "Учу"
            ? (mastery[rule.id]?.total ?? 0) > 0 && (mastery[rule.id]?.percent ?? 0) < 80
            : (mastery[rule.id]?.percent ?? 0) >= 80),
    );

  return (
    <div>
      <PageHeader title="Правила" subtitle="Коротко, понятно и с примерами" />
      <label className="relative mb-5 block">
        <span className="sr-only">Поиск правила</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Например, «НН» или «приставки»"
          className="h-13 rounded-2xl bg-card pl-12 text-base md:text-base"
        />
      </label>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1" aria-label="Фильтр по теме">
        {categories.map((item) => (
          <Button
            key={item}
            variant={category === item ? "default" : "outline"}
            className="min-h-11 shrink-0 rounded-full px-4"
            onClick={() => setCategory(item)}
          >
            {item}
          </Button>
        ))}
      </div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1" aria-label="Фильтр по освоению">
        {["Все", "Новое", "Учу", "Знаю"].map((item) => (
          <Button
            key={item}
            variant={status === item ? "secondary" : "ghost"}
            className="min-h-11 shrink-0 rounded-full px-4"
            onClick={() => setStatus(item)}
          >
            {item === "Знаю" && <Check className="size-4" />}
            {item}
          </Button>
        ))}
      </div>
      <ul className="space-y-3">
        {list.map(({ rule, index }) => (
          <li key={rule.id}>
            <Link to="/rules/$ruleId" params={{ ruleId: rule.id }} className="block">
              <RuleRow rule={rule} index={index} mastery={mastery[rule.id]} />
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && (
        <p className="mt-8 text-center text-base text-muted-foreground">
          Ничего не нашлось. Попробуй другое слово.
        </p>
      )}
    </div>
  );
}

function categoryOf(title: string) {
  const t = title.toLowerCase();
  if (/н\s*нн|н\/нн|одна н|две н|н и нн/.test(t)) return "Н/НН";
  if (/не\b/.test(t)) return "НЕ";
  if (/пристав/.test(t)) return "Приставки";
  if (/согласн|жи-ши|ча-ща|чу-щу|мягкий знак/.test(t)) return "Согласные";
  if (/гласн|ударен|безудар|чередующ/.test(t)) return "Гласные";
  return "Другое";
}
