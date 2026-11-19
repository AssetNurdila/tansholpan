import data from "@/data/rules.json";

export type ExerciseType = "insert_letter" | "choose_option" | "find_error";

export interface Exercise {
  id: string;
  rule_id: string;
  type: ExerciseType;
  prompt: string;
  options: string[];
  answer: string;
  correction?: string;
  explanation: string;
  common_mistake_reason: string;
}

export interface Rule {
  id: string;
  title: string;
  explanation: string;
  how_to_recognize: string;
  check_algorithm: string[];
  correct_examples: string[];
  wrong_examples: string[];
  exceptions: string[];
  exercises: Exercise[];
}

export const rules = data.rules as Rule[];

export function getRule(id: string | undefined): Rule | undefined {
  return rules.find((r) => r.id === id);
}

export const TYPE_INSTRUCTION: Record<ExerciseType, string> = {
  insert_letter: "Вставь пропущенную букву",
  choose_option: "Выбери правильный вариант",
  find_error: "Найди слово с ошибкой",
};
