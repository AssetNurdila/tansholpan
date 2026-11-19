import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "Помощник — ОрфоЛаб" },
      { name: "description", content: "Скоро здесь появится помощник, который объяснит любое правило орфографии." },
      { property: "og:title", content: "Помощник — ОрфоЛаб" },
      { property: "og:description", content: "Помощник по орфографии — скоро." },
    ],
  }),
  component: AssistantPage,
});

function AssistantPage() {
  return (
    <div>
      <PageHeader title="Помощник" />
      <div className="card-surface flex flex-col items-center p-10 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-accent-foreground">
          <MessageCircle className="size-8" aria-hidden />
        </span>
        <p className="mt-4 font-display text-2xl font-semibold">Скоро</p>
        <p className="mt-2 max-w-xs text-base text-muted-foreground">
          Здесь появится помощник, который объяснит правило и разберёт твою ошибку.
        </p>
      </div>
    </div>
  );
}
