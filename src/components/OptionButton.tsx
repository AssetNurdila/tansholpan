import { cva } from "class-variance-authority";
import { Check, X } from "lucide-react";

const optionVariants = cva(
  "flex min-h-14 w-full items-center justify-between gap-3 rounded-[4px] border px-5 py-3 text-left text-lg font-medium shadow-card transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
  {
    variants: {
      state: {
        idle: "border-border bg-card hover:-translate-y-px hover:border-gold hover:shadow-lift",
        correct: "border-2 border-success bg-success-soft text-success-strong",
        wrong: "border-2 border-destructive bg-destructive-soft text-destructive-strong",
        dim: "border-border bg-card opacity-50",
      },
    },
    defaultVariants: { state: "idle" },
  },
);

export type OptionState = "idle" | "correct" | "wrong" | "dim";

export function OptionButton({
  label,
  state,
  disabled,
  onClick,
}: {
  label: string;
  state: OptionState;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className={optionVariants({ state })} disabled={disabled} onClick={onClick}>
      <span>{label}</span>
      {state === "correct" && <Check className="size-6 shrink-0" aria-label="верно" />}
      {state === "wrong" && <X className="size-6 shrink-0" aria-label="неверно" />}
    </button>
  );
}

/** Visual state of one option after the learner picked `chosen` (null = not answered yet). */
export function optionState(option: string, answer: string, chosen: string | null): OptionState {
  if (chosen === null) return "idle";
  if (option === answer) return "correct";
  if (option === chosen) return "wrong";
  return "dim";
}
