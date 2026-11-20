import { Download, Laptop, Moon, Sun, Upload } from "lucide-react";

import { GoalPicker } from "@/components/GoalPicker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { usePreferences } from "@/hooks/use-preferences";
import type { useProgress } from "@/hooks/use-progress";

export function SettingsDialog({
  open,
  onOpenChange,
  prefs,
  attempts,
  reset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefs: ReturnType<typeof usePreferences>;
  attempts: ReturnType<typeof useProgress>["attempts"];
  reset: () => void;
}) {
  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.attempts)) throw new Error("bad data");
      localStorage.setItem("orfolab:attempts:v1", JSON.stringify(data.attempts));
      if (data.preferences)
        localStorage.setItem("orfolab:preferences:v1", JSON.stringify(data.preferences));
      if (data.review) localStorage.setItem("orfolab:review:v1", JSON.stringify(data.review));
      location.reload();
    } catch {
      alert("Не удалось импортировать файл прогресса.");
    }
  };

  const exportData = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            attempts,
            review: JSON.parse(localStorage.getItem("orfolab:review:v1") || "{}"),
            preferences: {
              goal: prefs.goal,
              theme: prefs.theme,
              largeText: prefs.largeText,
              onboarded: prefs.onboarded,
            },
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "orfolab-progress.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle>Настройки</DialogTitle>
          <DialogDescription>
            Подстрой занятия под себя. Прогресс хранится на этом устройстве.
          </DialogDescription>
        </DialogHeader>
        <section className="space-y-3">
          <h3 className="font-semibold">Дневная цель</h3>
          <GoalPicker value={prefs.goal} onChange={(goal) => prefs.update({ goal })} />
        </section>
        <section className="space-y-3">
          <h3 className="font-semibold">Тема</h3>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "light", label: "Светлая", Icon: Sun },
                { id: "dark", label: "Тёмная", Icon: Moon },
                { id: "system", label: "Системная", Icon: Laptop },
              ] as const
            ).map(({ id, label, Icon }) => (
              <Button
                key={id}
                variant={prefs.theme === id ? "default" : "outline"}
                className="min-h-12 flex-col gap-1 px-1"
                onClick={() => prefs.update({ theme: id })}
              >
                <Icon className="size-4" />
                {label}
              </Button>
            ))}
          </div>
        </section>
        <label className="flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4">
          <span>Крупный шрифт</span>
          <input
            type="checkbox"
            checked={prefs.largeText}
            onChange={(e) => prefs.update({ largeText: e.target.checked })}
            className="size-5 accent-primary"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="min-h-12" onClick={exportData}>
            <Download /> Экспорт
          </Button>
          <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-md border text-sm font-medium hover:bg-accent">
            <Upload className="size-4" /> Импорт
            <Input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => void importFile(e.target.files?.[0])}
            />
          </label>
        </div>
        {attempts.length > 0 && (
          <Button
            variant="ghost"
            className="min-h-11 w-full text-destructive"
            onClick={() => {
              if (confirm("Сбросить весь прогресс? Это нельзя отменить.")) {
                reset();
                onOpenChange(false);
              }
            }}
          >
            Сбросить прогресс
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
