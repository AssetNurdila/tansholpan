import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ExercisePrompt } from "@/components/ExercisePrompt";
import { Feedback } from "@/components/Feedback";
import { OptionButton, optionState } from "@/components/OptionButton";
import { Button } from "@/components/ui/button";
import { getAttempts, useProgress } from "@/hooks/use-progress";
import { pickWeakExercises } from "@/lib/progress";
import { getRule, rules, type Exercise } from "@/lib/rules";

type Props = { ruleId?: string | undefined; mode: "mixed" | "weak" | "ai" };

export function AIPracticeSession({ ruleId, mode }: Props) {
  const { record } = useProgress();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(0);
  const seen = useRef<string[]>([]);
  const active = useRef(false);

  const generate = async () => {
    if (active.current) return;
    active.current = true;
    setLoading(true);
    setError("");
    setExercise(null);
    setChosen(null);
    let nextRuleId = ruleId;
    if (mode === "weak") {
      nextRuleId = pickWeakExercises(rules, getAttempts(), 1)[0]?.rule_id;
    }
    try {
      const response = await fetch("/api/exercise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ruleId: nextRuleId, avoid: seen.current.slice(-8) }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        exercise?: Exercise;
      };
      if (!response.ok || !payload.exercise) {
        throw new Error(payload.error || "Не удалось создать задание. Попробуй ещё раз.");
      }
      setExercise(payload.exercise);
      seen.current = [...seen.current, payload.exercise.prompt].slice(-8);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Что-то пошло не так. Попробуй ещё раз.");
    } finally {
      active.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    void generate();
    // Generate once when a new practice route opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answer = (value: string) => {
    if (!exercise || chosen !== null) return;
    const correct = value === exercise.answer;
    setChosen(value);
    setCompleted((count) => count + 1);
    record({ exercise_id: exercise.id, rule_id: exercise.rule_id, correct });
  };

  const selectedRule = getRule(exercise?.rule_id ?? ruleId ?? "");
  const title = ruleId ? getRule(ruleId)?.title : mode === "weak" ? "Слабые темы" : "Все правила";

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Sparkles className="size-4" /> ИИ-практика
          </p>
          <h1 className="mt-1 truncate text-xl font-semibold">{title || "Новое задание"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Заданий без лимита · решено: {completed}
          </p>
        </div>
        <Link
          to="/trainer"
          search={{}}
          aria-label="Завершить практику"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border text-muted-foreground hover:bg-muted"
        >
          ×
        </Link>
      </div>

      {loading ? (
        <div
          className="card-surface flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center"
          role="status"
        >
          <LoaderCircle className="size-8 animate-spin text-primary" />
          <p className="font-semibold">Придумываю новое задание…</p>
          <p className="text-sm text-muted-foreground">Подбираю пример по правилу</p>
        </div>
      ) : error ? (
        <div className="card-surface space-y-4 p-6 text-center">
          <p role="alert" className="text-base">
            {error}
          </p>
          <Button variant="hero" size="xl" onClick={() => void generate()}>
            Попробовать ещё раз
          </Button>
        </div>
      ) : exercise ? (
        <div className="animate-pop-in space-y-6">
          <div className="flex items-center gap-2 rounded-xl bg-primary-soft p-3 text-sm text-accent-foreground">
            <BookOpen className="size-4 shrink-0" />
            <span className="truncate">{selectedRule?.title}</span>
          </div>
          <ExercisePrompt exercise={exercise} revealed={chosen !== null} />
          <div
            className={exercise.type === "insert_letter" ? "grid grid-cols-2 gap-3" : "grid gap-3"}
          >
            {exercise.options.map((option) => (
              <OptionButton
                key={option}
                label={option}
                state={optionState(option, exercise.answer, chosen)}
                disabled={chosen !== null}
                onClick={() => answer(option)}
              />
            ))}
          </div>
          {chosen !== null && (
            <>
              <Feedback exercise={exercise} correct={chosen === exercise.answer} />
              <Button variant="hero" size="xl" className="w-full" onClick={() => void generate()}>
                Новое задание <ArrowRight />
              </Button>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
