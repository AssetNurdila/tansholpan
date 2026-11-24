import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";

import type { Exercise } from "@/lib/rules";
import { cn } from "@/lib/utils";

export function Feedback({ exercise, correct }: { exercise: Exercise; correct: boolean }) {
  const Icon = correct ? CheckCircle2 : XCircle;
  return (
    <div
      role="status"
      className={cn(
        "animate-pop-in rounded-[6px] border p-5 shadow-card",
        correct ? "border-success/40 bg-success-soft" : "border-destructive/40 bg-destructive-soft",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2 font-display text-2xl font-bold",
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
      <p className="epigraph mt-4 flex gap-2 text-base leading-relaxed">
        <Lightbulb className="mt-1 size-5 shrink-0 text-gold-strong" aria-hidden />
        <span>
          <span className="smallcaps not-italic font-bold text-gold-strong">Почему ошибаются: </span>
          {exercise.common_mistake_reason}
        </span>
      </p>
    </div>
  );
}
