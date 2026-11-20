import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";

import type { Exercise } from "@/lib/rules";
import { cn } from "@/lib/utils";

export function Feedback({ exercise, correct }: { exercise: Exercise; correct: boolean }) {
  const Icon = correct ? CheckCircle2 : XCircle;
  return (
    <div
      role="status"
      className={cn(
        "animate-pop-in rounded-2xl border-2 p-5",
        correct ? "border-success/40 bg-success-soft" : "border-destructive/40 bg-destructive-soft",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2 text-xl font-semibold",
          correct ? "text-success-strong" : "text-destructive-strong",
        )}
      >
        <Icon className="size-7 shrink-0" aria-hidden />
        {correct ? "Верно!" : "Почти — запомним это!"}
      </p>
      {!correct && (
        <p className="mt-2 text-base">
          {exercise.type === "find_error" ? (
            <>
              Ошибка в слове <strong>«{exercise.answer}»</strong>, правильно:{" "}
              <strong>{exercise.correction}</strong>
            </>
          ) : (
            <>
              Правильный ответ: <strong>{exercise.correction ?? exercise.answer}</strong>
            </>
          )}
        </p>
      )}
      <p className="mt-3 text-base leading-relaxed">{exercise.explanation}</p>
      <p className="mt-3 flex gap-2 rounded-xl bg-card/70 p-3 text-base leading-relaxed">
        <Lightbulb className="mt-0.5 size-5 shrink-0 text-streak" aria-hidden />
        <span>
          <span className="font-semibold">Почему ошибаются: </span>
          {exercise.common_mistake_reason}
        </span>
      </p>
    </div>
  );
}
