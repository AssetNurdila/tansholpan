import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { RuleRow } from "@/components/RuleRow";
import { Input } from "@/components/ui/input";
import { useProgress } from "@/hooks/use-progress";
import { rules } from "@/lib/rules";

export const Route = createFileRoute("/rules/")({
  head: () => ({
    meta: [
      { title: "Правила орфографии — ОрфоЛаб" },
      { name: "description", content: "10 ключевых правил русской орфографии простым языком: как узнать, как проверить, исключения." },
      { property: "og:title", content: "Правила орфографии — ОрфоЛаб" },
      { property: "og:description", content: "10 ключевых правил русской орфографии простым языком." },
    ],
  }),
  component: RulesPage,
});

function RulesPage() {
  const { mastery } = useProgress();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const list = rules
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule }) => !q || `${rule.title} ${rule.explanation}`.toLowerCase().includes(q));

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
      <ul className="space-y-3">
        {list.map(({ rule, index }) => (
          <li key={rule.id}>
            <Link to="/rules/$ruleId" params={{ ruleId: rule.id }} className="block">
              <RuleRow rule={rule} index={index} mastery={mastery[rule.id]} />
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="mt-8 text-center text-base text-muted-foreground">Ничего не нашлось. Попробуй другое слово.</p>}
    </div>
  );
}
