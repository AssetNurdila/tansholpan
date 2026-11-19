import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpenCheck, Flame, PlayCircle, Target, Timer } from "lucide-react";
import type { ReactNode } from "react";

import { ProgressRing } from "@/components/ProgressRing";
import { useProgress } from "@/hooks/use-progress";
import { plural } from "@/lib/format";
import { DAILY_GOAL, MASTERED_AT, weakestRules } from "@/lib/progress";
import { getRule, rules } from "@/lib/rules";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ОрфоЛаб — занятие на сегодня" },
      { name: "description", content: "План занятия на сегодня: продолжить тренировку, повторить правило или пройти мини-тест." },
      { property: "og:title", content: "ОрфоЛаб — занятие на сегодня" },
      { property: "og:description", content: "Тренажёр орфографии: 10 правил, упражнения с объяснениями и прогресс." },
    ],
  }),
  component: Home,
});

function Home() {
  const { attempts, streak, todayCount } = useProgress();
  const firstRule = rules[0];
  const continueRule = getRule(attempts.at(-1)?.rule_id) ?? firstRule;
  const weakList = weakestRules(rules, attempts);
  const repeatRule = weakList[0]?.rule ?? firstRule;
  const goalRule = weakList.find((w) => w.mastery.percent < MASTERED_AT);
  const left = Math.max(0, DAILY_GOAL - todayCount);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-base text-muted-foreground">ОрфоЛаб</p>
        <h1 className="mt-1 text-3xl font-semibold">Занятие на сегодня</h1>
      </header>

      <section className="card-surface flex items-center gap-5 p-5">
        <ProgressRing value={todayCount / DAILY_GOAL} size={112}>
          <span className="font-display text-2xl font-semibold">{todayCount}</span>
          <span className="text-xs text-muted-foreground">из {DAILY_GOAL}</span>
        </ProgressRing>
        <div className="min-w-0 space-y-3">
          <p className="flex items-center gap-2 text-lg font-semibold">
            <Flame className="size-6 text-streak" aria-hidden />
            {streak} {plural(streak, ["день", "дня", "дней"])} подряд
          </p>
          <p className="flex items-start gap-2 text-base text-muted-foreground">
            <Target className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            {left > 0
              ? `Ещё ${left} ${plural(left, ["ответ", "ответа", "ответов"])} до цели дня`
              : "Цель дня выполнена!"}
          </p>
        </div>
      </section>

      <div className="space-y-3">
        {continueRule && (
          <PathCard
            icon={<PlayCircle className="size-7" />}
            title="Продолжить занятие"
            text={continueRule.title}
            highlight
            link={<Link to="/trainer" search={{ rule: continueRule.id }} className="absolute inset-0" aria-label="Продолжить занятие" />}
          />
        )}
        {repeatRule && (
          <PathCard
            icon={<BookOpenCheck className="size-7" />}
            title="Повторить правило"
            text={repeatRule.title}
            link={<Link to="/rules/$ruleId" params={{ ruleId: repeatRule.id }} className="absolute inset-0" aria-label="Повторить правило" />}
          />
        )}
        <PathCard
          icon={<Timer className="size-7" />}
          title="Мини-тест 5 минут"
          text="5 вопросов по разным правилам"
          link={<Link to="/tests" search={{ mode: "mini" }} className="absolute inset-0" aria-label="Мини-тест" />}
        />
      </div>

      <section className="rounded-2xl bg-primary-soft p-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent-foreground">Следующая цель</p>
        <p className="mt-1 text-lg font-medium">
          {goalRule
            ? `Довести «${goalRule.rule.title}» до ${MASTERED_AT}% (сейчас ${goalRule.mastery.percent}%)`
            : attempts.length === 0
              ? "Ответь на первые 10 вопросов — и мы покажем твои сильные и слабые темы"
              : `Все начатые правила освоены на ${MASTERED_AT}%+. Попробуй новое правило!`}
        </p>
      </section>
    </div>
  );
}

function PathCard({
  icon,
  title,
  text,
  link,
  highlight,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  link: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "relative flex items-center gap-4 rounded-2xl bg-primary p-5 text-primary-foreground shadow-lift transition-transform active:scale-[0.99]"
          : "card-surface relative flex items-center gap-4 p-5 transition-shadow hover:shadow-lift"
      }
    >
      <span className={highlight ? "shrink-0" : "shrink-0 text-primary"} aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-semibold">{title}</p>
        <p className={highlight ? "text-base opacity-85" : "text-base text-muted-foreground"}>{text}</p>
      </div>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
      {link}
    </div>
  );
}
