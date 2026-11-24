import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, ChevronDown, PenLine, X, Lightbulb } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { getRule, type Rule } from "@/lib/rules";

export const Route = createFileRoute("/rules/$ruleId")({
  loader: ({ params }) => {
    const rule = getRule(params.ruleId);
    if (!rule) throw notFound();
    return { rule };
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.rule.title} — ОрфоЛаб`
      : "Правило не найдено — ОрфоЛаб";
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
  const [presentation, setPresentation] = useState(false);
  if (presentation) return <PresentationView rule={rule} onClose={() => setPresentation(false)} />;
  return (
    <article className="space-y-5 pb-24">
      <Link
        to="/rules"
        className="inline-flex items-center gap-2 text-base text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-5" /> Все правила
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[2.35rem] font-bold">{rule.title}</h1>
        <Button variant="outline" className="min-h-11" onClick={() => setPresentation(true)}>
          Режим урока
        </Button>
      </div>
      <p className="ornament" aria-hidden>
        ❦
      </p>
      <p className="drop-cap card-surface p-6 text-lg leading-[1.7]">
        {rule.explanation}
      </p>
      <Section title="Как узнать">
        <p>{rule.how_to_recognize}</p>
      </Section>
      <Section title="Алгоритм проверки">
        <ol className="space-y-3">
          {rule.check_algorithm.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold font-display text-lg font-bold text-primary">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </Section>
      <div className="grid gap-4 sm:grid-cols-2">
        <Section title="Так правильно">
          <ul className="space-y-2">
            {rule.correct_examples.map((e) => (
              <li key={e} className="flex items-start gap-2">
                <Check className="mt-1 size-5 shrink-0 text-success" aria-label="Правильно" />
                {e}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Частая ошибка">
          <ul className="space-y-2">
            {rule.wrong_examples.map((e) => (
              <li key={e} className="flex items-start gap-2 text-destructive-strong">
                <X className="mt-1 size-5 shrink-0" aria-label="Ошибка" />
                <s>{e}</s>
              </li>
            ))}
          </ul>
        </Section>
      </div>
      <div className="epigraph rounded-r-[4px] bg-gold-soft/50 p-5 pl-6 not-italic text-foreground">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Lightbulb className="size-5 text-gold-strong" />
          Исключения и ловушки
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 italic marker:text-gold">
          {rule.exceptions.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </div>
      <Collapsible className="group">
        <CollapsibleTrigger asChild>
          <Button variant="soft" size="xl" className="min-h-12">
            Подробнее{" "}
            <ChevronDown className="transition-transform group-data-[state=open]:rotate-180" />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="drop-cap mt-4 rounded-[4px] border border-border bg-card/70 p-5 text-base leading-[1.7]">
          <p>
            {rule.explanation} {rule.how_to_recognize}
          </p>
        </CollapsibleContent>
      </Collapsible>
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-gold/40 bg-background/95 p-3 backdrop-blur lg:bottom-0 lg:pl-60">
        <Button variant="hero" size="xl" className="mx-auto min-h-12 max-w-xl" asChild>
          <Link to="/trainer" search={{ rule: rule.id }}>
            <PenLine />
            Потренироваться
          </Link>
        </Button>
      </div>
    </article>
  );
}

function PresentationView({ rule, onClose }: { rule: Rule; onClose: () => void }) {
  type LessonSlide = { title: string; text: string; answer?: string; choices?: string[] };
  const slides: LessonSlide[] = [
    { title: rule.title, text: rule.explanation },
    { title: "Как узнать", text: rule.how_to_recognize },
    ...rule.check_algorithm.map((text, i) => ({ title: `Шаг ${i + 1}`, text })),
    ...rule.correct_examples.map((text) => ({ title: "Пример", text: `✓ ${text}` })),
    ...rule.wrong_examples.map((text) => ({ title: "Проверь себя", text: `✗ ${text}` })),
    ...rule.exceptions.map((text) => ({ title: "Исключение", text })),
    ...rule.exercises.map((exercise) => ({
      title: "Задание",
      text: exercise.prompt,
      answer: exercise.correction ?? exercise.answer,
      choices: exercise.options,
    })),
  ];
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const slide = slides[index]!;
  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label="Режим урока"
      className="fixed inset-0 z-[60] flex min-h-dvh flex-col bg-background px-5 py-6 sm:px-10 sm:py-8"
    >
      <header className="flex items-center justify-between gap-3">
        <p className="smallcaps font-bold text-muted-foreground">
          Режим урока · {index + 1}/{slides.length}
        </p>
        <Button variant="outline" className="min-h-11" onClick={onClose}>
          Выйти
        </Button>
      </header>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center">
        <div className="mb-6 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${((index + 1) / slides.length) * 100}%` }}
          />
        </div>
        <p className="smallcaps text-base font-bold text-primary">
          {slide.title}
        </p>
        <p className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">
          {slide.text}
        </p>
        {slide.choices && (
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {slide.choices.map((choice) => (
              <li key={choice} className="rounded-2xl border bg-card p-4 text-xl">
                {choice}
              </li>
            ))}
          </ul>
        )}
        {slide.answer && showAnswer && (
          <p className="mt-6 rounded-2xl bg-success-soft p-5 text-xl font-semibold text-success-strong">
            Ответ: {slide.answer}
          </p>
        )}
      </div>
      <footer className="mx-auto flex w-full max-w-4xl justify-between gap-3">
        <Button
          variant="outline"
          className="min-h-12"
          disabled={index === 0}
          onClick={() => {
            setIndex((i) => i - 1);
            setShowAnswer(false);
          }}
        >
          Назад
        </Button>
        <div className="flex gap-2">
          {slide.answer && (
            <Button variant="soft" className="min-h-12" onClick={() => setShowAnswer(true)}>
              Показать ответ
            </Button>
          )}
          <Button
            className="min-h-12"
            disabled={index === slides.length - 1}
            onClick={() => {
              setIndex((i) => i + 1);
              setShowAnswer(false);
            }}
          >
            Дальше
          </Button>
        </div>
      </footer>
    </section>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card-surface p-5 text-base leading-relaxed">
      <h2 className="mb-3 border-b border-gold/40 pb-2 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
