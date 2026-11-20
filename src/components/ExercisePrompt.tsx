import { type Exercise, TYPE_INSTRUCTION } from "@/lib/rules";

export function ExercisePrompt({ exercise, revealed }: { exercise: Exercise; revealed: boolean }) {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">
        {TYPE_INSTRUCTION[exercise.type]}
      </p>
      <p className="mt-3 font-display text-[28px] font-medium leading-snug sm:text-[32px]">
        {exercise.type === "insert_letter" ? (
          <WithBlank exercise={exercise} revealed={revealed} />
        ) : (
          exercise.prompt
        )}
      </p>
    </div>
  );
}

function WithBlank({ exercise, revealed }: { exercise: Exercise; revealed: boolean }) {
  const [before, after] = exercise.prompt.split("_");
  const fill = exercise.answer === "ничего" ? "∅" : exercise.answer;
  return (
    <>
      {before}
      <span className="blank-slot" aria-label={revealed ? `буква ${exercise.answer}` : "пропуск"}>
        {revealed ? fill : "\u00a0"}
      </span>
      {after}
    </>
  );
}
