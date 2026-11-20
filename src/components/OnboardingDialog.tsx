import { useState } from "react";

import { GoalPicker } from "@/components/GoalPicker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { usePreferences } from "@/hooks/use-preferences";

const TITLES = ["Орфография по чуть-чуть", "Одно задание за раз", "Выбери дневную цель"];
const TEXT = [
  "Короткие занятия помогут увереннее писать каждый день.",
  "После ответа ты увидишь объяснение и ссылку на правило.",
  "Можно изменить цель позже в настройках.",
];

export function OnboardingDialog({
  open,
  prefs,
  onFinish,
}: {
  open: boolean;
  prefs: ReturnType<typeof usePreferences>;
  onFinish: (goal?: 3 | 5 | 10) => void;
}) {
  const [step, setStep] = useState(0);
  const finish = (goal?: 3 | 5 | 10) => {
    setStep(0);
    onFinish(goal);
  };

  return (
    <Dialog open={open} onOpenChange={(value) => !value && finish()}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle>{TITLES[step]}</DialogTitle>
          <DialogDescription>{TEXT[step]}</DialogDescription>
        </DialogHeader>
        {step === 2 ? (
          <GoalPicker value={prefs.goal} onChange={(goal) => prefs.update({ goal })} />
        ) : (
          <div className="my-3 flex justify-center gap-2" aria-label={`Экран ${step + 1} из 3`}>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`h-2 rounded-full ${i === step ? "w-7 bg-primary" : "w-2 bg-muted"}`}
              />
            ))}
          </div>
        )}
        <div className="mt-4 flex gap-2">
          <Button variant="ghost" className="min-h-11" onClick={() => finish()}>
            Пропустить
          </Button>
          {step > 0 && (
            <Button variant="outline" className="min-h-11" onClick={() => setStep((s) => s - 1)}>
              Назад
            </Button>
          )}
          <Button
            className="min-h-11 flex-1"
            onClick={() => (step === 2 ? finish(prefs.goal) : setStep((s) => s + 1))}
          >
            {step === 2 ? "Начать" : "Дальше"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
