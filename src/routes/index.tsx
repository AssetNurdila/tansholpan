import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Flame,
  PlayCircle,
  MessageCircle,
  Settings2,
  Target,
  Timer,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { OnboardingDialog } from "@/components/OnboardingDialog";
import { PathCard } from "@/components/PathCard";
import { ProgressRing } from "@/components/ProgressRing";
import { SettingsDialog } from "@/components/SettingsDialog";
import { Button } from "@/components/ui/button";
import { usePreferences } from "@/hooks/use-preferences";
import { useProgress } from "@/hooks/use-progress";
import { plural } from "@/lib/format";
import { MASTERED_AT, dayKey, weakestRules } from "@/lib/progress";
import { getRule, rules } from "@/lib/rules";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ОрфоЛаб — занятие на сегодня" },
      {
        name: "description",
        content:
          "Короткие занятия по орфографии: продолжи тренировку, повтори правило или пройди мини-тест.",
      },
      { property: "og:title", content: "ОрфоЛаб — занятие на сегодня" },
      {
        property: "og:description",
        content: "Тренажёр орфографии: правила, упражнения с объяснениями и прогресс.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { attempts, streak, todayCount, reset } = useProgress();
  const prefs = usePreferences();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  const openOnboarding = ready && !prefs.onboarded;
  const weak = weakestRules(rules, attempts)[0]?.rule ?? rules[0]!;
  const continueRule = getRule(attempts.at(-1)?.rule_id);
  const todayGoal = prefs.goal;
  const left = Math.max(0, todayGoal - todayCount);
  const activeDays = useMemo(() => {
    const days = new Set(attempts.map((a) => dayKey(a.timestamp)));
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      date.setDate(date.getDate() - (6 - i));
      return {
        label: new Intl.DateTimeFormat("ru", { weekday: "short" }).format(date).replace(".", ""),
        active: days.has(dayKey(date.getTime())),
        today: i === 6,
      };
    });
  }, [attempts]);
  const mistake = [...attempts].reverse().find((a) => !a.correct);
  const mistakeExercise =
    mistake && getRule(mistake.rule_id)?.exercises.find((e) => e.id === mistake.exercise_id);
  const greeting =
    new Date().getHours() < 12
      ? "Доброе утро"
      : new Date().getHours() < 18
        ? "Добрый день"
        : "Добрый вечер";

  const finishOnboarding = (goal?: 3 | 5 | 10) => {
    prefs.update({ onboarded: true, ...(goal ? { goal } : {}) });
  };

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="smallcaps text-base text-muted-foreground">
            <span className="font-display text-2xl font-bold normal-case tracking-normal text-primary [font-variant-caps:normal]">
              ОрфоЛаб
            </span>{" "}
            · {greeting}
          </p>
          <h1 className="mt-1 text-[2.35rem] font-bold">Твоё занятие на сегодня</h1>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="size-11 shrink-0 rounded-full border-gold/60 text-foreground hover:border-gold"
          aria-label="Настройки"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings2 />
        </Button>
      </header>

      <section className="card-surface flex items-center gap-4 p-4 sm:gap-5 sm:p-5">
        <ProgressRing value={todayCount / todayGoal} size={104}>
          <span className="font-display text-3xl font-bold text-primary">
            {Math.min(todayCount, todayGoal)}
          </span>
          <span className="text-xs italic text-muted-foreground">из {todayGoal}</span>
        </ProgressRing>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="flex items-center gap-2 font-display text-2xl font-bold">
            <Flame className="size-6 text-streak" aria-hidden />
            {streak} {plural(streak, ["день", "дня", "дней"])} подряд
          </p>
          <p className="flex items-start gap-2 text-base text-muted-foreground">
            <Target className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            {left
              ? `Ещё ${left} ${plural(left, ["упражнение", "упражнения", "упражнений"])} до цели`
              : "Цель дня выполнена!"}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-7 gap-1" aria-label="Активность за неделю">
        {activeDays.map((d, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <span
              className={`flex size-9 items-center justify-center rounded-full text-sm ${d.active ? "bg-binding text-binding-foreground" : "border border-border bg-card text-muted-foreground"} ${d.today ? "ring-1 ring-gold ring-offset-2 ring-offset-background" : ""}`}
            >
              {d.active ? <Check className="size-4" aria-label="Занимался" /> : "·"}
            </span>
            <span className="smallcaps text-xs text-muted-foreground">{d.label}</span>
          </div>
        ))}
      </div>

      {!attempts.length ? (
        <section className="card-surface p-5">
          <Sparkles className="size-6 text-gold-strong" aria-hidden />
          <h2 className="mt-2 text-2xl font-bold">Начнём с твоего уровня?</h2>
          <p className="mt-1 text-base text-muted-foreground">
            Ответь на 5 вопросов — подберём удобную первую тему.
          </p>
          <Button className="mt-4 min-h-12 w-full" asChild>
            <Link to="/tests" search={{ mode: "mini" }}>
              Определить мой уровень <ArrowRight />
            </Link>
          </Button>
        </section>
      ) : null}

      <p className="ornament" aria-hidden>
        ❦
      </p>

      <div className="space-y-3">
        <PathCard
          icon={<PlayCircle className="size-7" />}
          title="Продолжить занятие"
          text={`${continueRule?.title ?? "Адаптивная практика"} · ~3 минуты`}
          highlight
          link={
            <Link
              to="/trainer"
              search={continueRule ? { rule: continueRule.id, mode: "ai" } : { mode: "mixed" }}
              className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
              aria-label="Продолжить занятие"
            />
          }
        />
        <PathCard
          icon={<BookOpenCheck className="size-7" />}
          title="Повторить слабое"
          text={`${weak.title} · ~2 минуты`}
          link={
            <Link
              to="/trainer"
              search={{ rule: weak.id, mode: "ai" }}
              className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
              aria-label="Повторить слабое правило"
            />
          }
        />
        <PathCard
          icon={<Timer className="size-7" />}
          title="Мини-тест"
          text="5 вопросов · ~5 минут"
          link={
            <Link
              to="/tests"
              search={{ mode: "mini" }}
              className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
              aria-label="Пройти мини-тест"
            />
          }
        />
      </div>

      <Link
        to="/assistant"
        className="card-surface book-lift flex min-h-16 items-center gap-3 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex size-10 items-center justify-center rounded-[4px] border border-gold/60 text-primary">
          <MessageCircle className="size-5" aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-display text-xl font-bold leading-tight">Спросить помощника</span>
          <span className="block text-sm italic text-muted-foreground">Разберём правило вместе</span>
        </span>
        <ArrowRight className="size-4" aria-hidden />
      </Link>

      <p className="ornament" aria-hidden>
        ✦
      </p>

      <section className="px-1 py-1">
        <p className="smallcaps text-sm font-bold text-primary">Ошибка дня</p>
        <p className="epigraph mt-2 text-lg">
          {mistakeExercise
            ? mistakeExercise.common_mistake_reason
            : "Проверь безударную гласную: подбери однокоренное слово, где она под ударением."}
        </p>
        {mistake ? (
          <Link
            to="/rules/$ruleId"
            params={{ ruleId: mistake.rule_id }}
            className="font-ui mt-3 flex min-h-11 items-center justify-end gap-2 font-bold text-primary underline-offset-4 hover:underline"
          >
            Разобрать правило <ArrowRight className="size-4" />
          </Link>
        ) : (
          <Link
            to="/rules"
            className="font-ui mt-3 flex min-h-11 items-center justify-end gap-2 font-bold text-primary underline-offset-4 hover:underline"
          >
            Открыть правила <ArrowRight className="size-4" />
          </Link>
        )}
      </section>

      <section className="card-surface p-5">
        <p className="smallcaps text-sm font-bold text-muted-foreground">Следующая цель</p>
        <p className="drop-cap mt-2 text-lg">
          {weak
            ? `Освоить «${weak.title}» — сейчас ${weakestRules(rules, attempts)[0]?.mastery.percent ?? 0}%`
            : `Довести правило до ${MASTERED_AT}%`}
        </p>
      </section>

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        prefs={prefs}
        attempts={attempts}
        reset={reset}
      />
      <OnboardingDialog open={openOnboarding} prefs={prefs} onFinish={finishOnboarding} />
    </div>
  );
}
