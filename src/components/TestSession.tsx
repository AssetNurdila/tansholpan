import { Link } from "@tanstack/react-router";
import { CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";

import { ExercisePrompt } from "@/components/ExercisePrompt";
import { OptionButton } from "@/components/OptionButton";
import { ProgressRing } from "@/components/ProgressRing";
import { RuleRecommendations, type SessionResult } from "@/components/RuleRecommendations";
import { SessionProgress } from "@/components/SessionProgress";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/hooks/use-progress";
import type { Exercise } from "@/lib/rules";

/** Test mode: no hints while answering; feedback comes on the result screen. */
export function TestSession({ title, build }: { title: string; build: () => Exercise[] }) {
  const { record } = useProgress();
  const [exercises, setExercises] = useState(build);
  const [results, setResults] = useState<SessionResult[]>([]);
  const current = exercises[results.length];

  const restart = () => {
    setExercises(build());
    setResults([]);
  };

  if (!current) return <TestResult results={results} onRestart={restart} />;

  const answer = (option: string) => {
    const correct = option === current.answer;
    record({ exercise_id: current.id, rule_id: current.rule_id, correct });
    setResults((r) => [...r, { exercise: current, chosen: option, correct }]);
  };

  return (
    <div>
      <SessionProgress title={title} index={results.length} total={exercises.length} exitTo="/tests" />
      <div key={current.id} className="animate-pop-in space-y-6">
        <ExercisePrompt exercise={current} revealed={false} />
        <div className={current.type === "insert_letter" ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
          {current.options.map((o) => (
            <OptionButton key={o} label={o} state="idle" disabled={false} onClick={() => answer(o)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TestResult({ results, onRestart }: { results: SessionResult[]; onRestart: () => void }) {
  const correct = results.filter((r) => r.correct).length;
  const ratio = results.length ? correct / results.length : 0;
  const verdict = ratio >= 0.9 ? "Отлично!" : ratio >= 0.7 ? "Хороший результат" : "Есть над чем поработать";
  const mistakes = results.filter((r) => !r.correct);

  return (
    <div className="animate-pop-in space-y-5">
      <div className="card-surface flex flex-col items-center p-6 text-center">
        <ProgressRing value={ratio} size={140}>
          <span className="font-display text-[2.35rem] font-bold">
            {correct}/{results.length}
          </span>
          <span className="text-sm text-muted-foreground">верно</span>
        </ProgressRing>
        <h1 className="mt-4 text-[2.35rem] font-bold">{verdict}</h1>
      </div>

      <RuleRecommendations results={results} />

      {mistakes.length > 0 && (
        <section className="card-surface p-5">
          <h2 className="text-xl font-semibold">Разбор ошибок</h2>
          <ul className="mt-4 space-y-4">
            {mistakes.map((m) => (
              <li key={m.exercise.id} className="border-t pt-4 first:border-t-0 first:pt-0">
                <p className="font-display text-lg">{m.exercise.prompt}</p>
                <p className="mt-2 flex items-center gap-2 text-base text-destructive-strong">
                  <XCircle className="size-5 shrink-0" aria-hidden /> Твой ответ: {m.chosen}
                </p>
                <p className="mt-1 flex items-center gap-2 text-base text-success-strong">
                  <CheckCircle2 className="size-5 shrink-0" aria-hidden />
                  {m.exercise.type === "find_error"
                    ? `Ошибка в «${m.exercise.answer}» → ${m.exercise.correction ?? ""}`
                    : `Верно: ${m.exercise.correction ?? m.exercise.answer}`}
                </p>
                <p className="mt-2 text-base text-muted-foreground">{m.exercise.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-3">
        <Button variant="hero" size="xl" onClick={onRestart}>
          Пройти ещё раз
        </Button>
        <Button variant="outline" size="xl" asChild>
          <Link to="/tests" search={{}}>Другие тесты</Link>
        </Button>
      </div>
    </div>
  );
}
