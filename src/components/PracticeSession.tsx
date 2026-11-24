import { Link } from "@tanstack/react-router";
import { ArrowRight, PartyPopper, Lightbulb } from "lucide-react";
import { useState } from "react";

import { ExercisePrompt } from "@/components/ExercisePrompt";
import { Feedback } from "@/components/Feedback";
import { OptionButton, optionState } from "@/components/OptionButton";
import { RuleRecommendations, type SessionResult } from "@/components/RuleRecommendations";
import { SessionProgress } from "@/components/SessionProgress";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/hooks/use-progress";
import { getRule, type Exercise } from "@/lib/rules";

export function PracticeSession({ title, build }: { title: string; build: () => Exercise[] }) {
  const { record } = useProgress();
  const [exercises, setExercises] = useState(build);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [results, setResults] = useState<SessionResult[]>([]);
  const [hint, setHint] = useState(false);

  const restart = () => {
    setExercises(build());
    setIndex(0);
    setChosen(null);
    setResults([]);
    setHint(false);
  };

  if (exercises.length === 0) {
    return <p className="card-surface p-6 text-base">Для этой темы пока нет упражнений.</p>;
  }

  const current = exercises[index];
  if (!current) return <PracticeSummary results={results} onRestart={restart} />;

  const answer = (option: string) => {
    if (chosen !== null) return;
    const correct = option === current.answer;
    setChosen(option);
    setResults((r) => [...r, { exercise: current, chosen: option, correct }]);
    record({ exercise_id: current.id, rule_id: current.rule_id, correct });
  };

  const next = () => {
    setChosen(null);
    setHint(false);
    setIndex((i) => i + 1);
  };

  const twoCols = current.type === "insert_letter";

  return (
    <div>
      <SessionProgress title={title} index={index} total={exercises.length} exitTo="/trainer" />
      <div key={current.id} className="animate-pop-in space-y-6">
        <ExercisePrompt exercise={current} revealed={chosen !== null} />
        <div>
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() => {
              setHint(true);
              try {
                localStorage.setItem(
                  "orfolab:hints:last",
                  JSON.stringify({ exercise_id: current.id, at: Date.now() }),
                );
              } catch {
                /* best effort */
              }
            }}
          >
            <Lightbulb />
            Подсказка
          </Button>
          {hint && (
            <p
              role="status"
              className="mt-3 rounded-xl bg-primary-soft p-4 text-base text-accent-foreground"
            >
              Подсказка: {getRule(current.rule_id)?.check_algorithm[0] ?? current.explanation}
            </p>
          )}
        </div>
        <div className={twoCols ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
          {current.options.map((o) => (
            <OptionButton
              key={o}
              label={o}
              state={optionState(o, current.answer, chosen)}
              disabled={chosen !== null}
              onClick={() => answer(o)}
            />
          ))}
        </div>
        {chosen !== null && (
          <>
            <Feedback exercise={current} correct={chosen === current.answer} />
            {results.slice(-3).length === 3 &&
              results
                .slice(-3)
                .every((r) => !r.correct && r.exercise.rule_id === current.rule_id) && (
                <p className="rounded-xl bg-primary-soft p-4 text-base">
                  Давай спокойно повторим это правило, а затем попробуем задание полегче.{" "}
                  <Link
                    to="/rules/$ruleId"
                    params={{ ruleId: current.rule_id }}
                    className="font-semibold text-primary underline"
                  >
                    Открыть правило
                  </Link>
                </p>
              )}
            <Button variant="hero" size="xl" onClick={next} autoFocus>
              {index + 1 < exercises.length ? "Дальше" : "Итоги"} <ArrowRight />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function PracticeSummary({
  results,
  onRestart,
}: {
  results: SessionResult[];
  onRestart: () => void;
}) {
  const correct = results.filter((r) => r.correct).length;
  return (
    <div className="animate-pop-in space-y-5">
      <div className="card-surface p-6 text-center">
        <PartyPopper className="mx-auto size-10 text-streak" aria-hidden />
        <h1 className="mt-3 text-[2.35rem] font-bold">Занятие завершено</h1>
        <p className="mt-2 text-lg">
          Верно: <strong>{correct}</strong> из {results.length}
        </p>
      </div>
      <RuleRecommendations results={results} />
      <div className="grid gap-3">
        <Button variant="hero" size="xl" onClick={onRestart}>
          Ещё раз
        </Button>
        <Button variant="outline" size="xl" asChild>
          <Link to="/trainer" search={{}}>
            К выбору темы
          </Link>
        </Button>
      </div>
    </div>
  );
}
