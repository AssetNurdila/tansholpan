import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { Flame, Target, TrendingDown, Award } from "lucide-react";

import { ActivityChart } from "@/components/ActivityChart";
import { MasteryBar } from "@/components/MasteryBar";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProgress } from "@/hooks/use-progress";
import { activityByDay, dayKey, weakestRules } from "@/lib/progress";
import { rules } from "@/lib/rules";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Прогресс — ОрфоЛаб" },
      {
        name: "description",
        content: "Освоение каждого правила, самые трудные темы и активность за 14 дней.",
      },
      { property: "og:title", content: "Прогресс — ОрфоЛаб" },
      { property: "og:description", content: "Освоение правил и активность за 14 дней." },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const { attempts, mastery, streak, reset } = useProgress();
  const correct = attempts.filter((a) => a.correct).length;
  const accuracy = attempts.length ? Math.round((correct * 100) / attempts.length) : 0;
  const hardest = weakestRules(rules, attempts)
    .filter((w) => w.mastery.percent < 100)
    .slice(0, 3);
  const bestStreak = longestStreak(attempts);

  return (
    <div className="space-y-6">
      <PageHeader title="Прогресс" subtitle="Что уже получается и что повторить" />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Ответов" value={attempts.length} />
        <Stat label="Точность" value={`${accuracy}%`} />
        <Stat
          label="Дней подряд"
          value={streak}
          icon={<Flame className="size-5 text-streak" aria-hidden />}
        />
        <Stat
          label="Лучшая серия"
          value={bestStreak}
          icon={<Award className="size-5 text-streak" aria-hidden />}
        />
      </div>

      <Button variant="hero" size="xl" asChild>
        <Link to="/trainer" search={{ mode: "weak" }}>
          <TrendingDown /> Повторить слабые темы
        </Link>
      </Button>

      <section className="card-surface p-5">
        <h2 className="text-xl font-semibold">Карта знаний</h2>
        <p className="mt-1 text-base text-muted-foreground">
          Нажми на тему, чтобы открыть правило.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {rules.map((rule) => {
            const m = mastery[rule.id];
            const state = m?.total ? (m.percent >= 80 ? "Знаю" : "Учу") : "Новое";
            const style =
              state === "Знаю"
                ? "border-success/30 bg-success-soft text-success-strong"
                : state === "Учу"
                  ? "border-amber-300/50 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
                  : "border-border bg-muted text-muted-foreground";
            return (
              <Link
                key={rule.id}
                to="/rules/$ruleId"
                params={{ ruleId: rule.id }}
                className={`min-h-24 rounded-2xl border p-3 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${style}`}
              >
                <span className="block text-sm font-semibold leading-snug">{rule.title}</span>
                <span className="mt-2 block text-xs">
                  {state}
                  {m?.total ? ` · ${m.percent}%` : ""}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="card-surface p-5">
        <h2 className="text-xl font-semibold">Активность за 14 дней</h2>
        <div className="mt-4">
          <ClientOnly fallback={<Skeleton className="h-48 w-full" />}>
            <ActivityChart data={activityByDay(attempts, 14)} />
          </ClientOnly>
        </div>
      </section>

      <section className="card-surface p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Target className="size-5 text-destructive" aria-hidden /> Самые трудные правила
        </h2>
        {hardest.length ? (
          <ol className="mt-3 space-y-2">
            {hardest.map(({ rule, mastery: m }) => (
              <li key={rule.id}>
                <Link
                  to="/rules/$ruleId"
                  params={{ ruleId: rule.id }}
                  className="flex items-center justify-between gap-3 rounded-xl bg-muted px-4 py-3 text-base hover:bg-accent"
                >
                  <span className="font-medium">{rule.title}</span>
                  <span className="shrink-0 tabular-nums text-destructive-strong">
                    {m.percent}%
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3 text-base text-muted-foreground">
            {attempts.length
              ? "Ошибок пока нет — так держать!"
              : "Пройди пару занятий, и здесь появятся темы для повторения."}
          </p>
        )}
      </section>

      <section className="card-surface p-5">
        <h2 className="text-xl font-semibold">Освоение по правилам</h2>
        <ul className="mt-4 space-y-5">
          {rules.map((rule) => {
            const m = mastery[rule.id];
            return (
              <li key={rule.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-base font-medium">{rule.title}</span>
                  <span className="shrink-0 text-base font-semibold tabular-nums">
                    {m?.total ? `${m.percent}%` : "—"}
                  </span>
                </div>
                <MasteryBar percent={m?.percent ?? 0} className="mt-2" />
                <p className="mt-1 text-sm text-muted-foreground">
                  {m?.lastAttempt
                    ? `Последняя попытка ${formatDistanceToNow(m.lastAttempt, { locale: ru, addSuffix: true })}`
                    : "Ещё не начато"}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      {attempts.length > 0 && (
        <Button
          variant="ghost"
          className="w-full text-muted-foreground"
          onClick={() => {
            if (window.confirm("Удалить весь прогресс? Это нельзя отменить.")) reset();
          }}
        >
          Сбросить прогресс
        </Button>
      )}
    </div>
  );
}

function longestStreak(attempts: ReturnType<typeof useProgress>["attempts"]) {
  const days = [...new Set(attempts.map((a) => dayKey(a.timestamp)))].sort();
  let best = 0,
    current = 0,
    previous = 0;
  for (const day of days) {
    const date = new Date(`${day}T12:00:00`);
    const stamp = date.getTime();
    current = previous && stamp - previous === 86_400_000 ? current + 1 : 1;
    best = Math.max(best, current);
    previous = stamp;
  }
  return best;
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}) {
  return (
    <div className="card-surface p-4 text-center">
      <p className="flex items-center justify-center gap-1 font-display text-2xl font-semibold tabular-nums">
        {icon}
        {value}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
