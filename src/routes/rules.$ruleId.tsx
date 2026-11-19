import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, ChevronDown, PenLine, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { getRule } from "@/lib/rules";

export const Route = createFileRoute("/rules/$ruleId")({
  loader: ({ params }) => {
    const rule = getRule(params.ruleId);
    if (!rule) throw notFound();
    return { rule };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.rule.title} — ОрфоЛаб` : "Правило не найдено — ОрфоЛаб";
    const description = loaderData?.rule.explanation ?? "Правило орфографии в тренажёре ОрфоЛаб.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="card-surface p-6 text-center">
      <p className="text-lg">Такого правила нет.</p>
      <Button variant="outline" className="mt-4" asChild>
        <Link to="/rules">Ко всем правилам</Link>
      </Button>
    </div>
  ),
  component: RulePage,
});

function RulePage() {
  const { rule } = Route.useLoaderData();
  return (
    <article className="space-y-5">
      <Link to="/rules" className="inline-flex items-center gap-2 text-base text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-5" /> Все правила
      </Link>
      <h1 className="text-3xl font-semibold">{rule.title}</h1>
      <p className="card-surface p-5 text-lg leading-relaxed">{rule.explanation}</p>

      <Button variant="hero" size="xl" asChild>
        <Link to="/trainer" search={{ rule: rule.id }}>
          <PenLine /> Мини-практика
        </Link>
      </Button>

      <Collapsible className="group">
        <CollapsibleTrigger asChild>
          <Button variant="soft" size="xl">
            Подробнее <ChevronDown className="transition-transform group-data-[state=open]:rotate-180" />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-5 space-y-5">
          <Section title="Как узнать">
            <p>{rule.how_to_recognize}</p>
          </Section>
          <Section title="Как проверить">
            <ol className="space-y-3">
              {rule.check_algorithm.map((step, i) => (
                <li key={step} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </Section>
          <div className="grid gap-4 sm:grid-cols-2">
            <Section title="Правильно">
              <ul className="space-y-2">
                {rule.correct_examples.map((e) => (
                  <li key={e} className="flex items-start gap-2">
                    <Check className="mt-1 size-5 shrink-0 text-success" aria-label="правильно" /> {e}
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="С ошибкой">
              <ul className="space-y-2">
                {rule.wrong_examples.map((e) => (
                  <li key={e} className="flex items-start gap-2 text-destructive-strong">
                    <X className="mt-1 size-5 shrink-0" aria-label="ошибка" /> <s>{e}</s>
                  </li>
                ))}
              </ul>
            </Section>
          </div>
          <Section title="Исключения и ловушки">
            <ul className="list-disc space-y-2 pl-5">
              {rule.exceptions.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </Section>
        </CollapsibleContent>
      </Collapsible>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card-surface p-5 text-base leading-relaxed">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
