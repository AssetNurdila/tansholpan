import { createFileRoute } from "@tanstack/react-router";
import { ArrowUp, BookOpen, Bot, RotateCcw, Sparkles, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { getRule, rules } from "@/lib/rules";

type Message = { id: number; role: "user" | "assistant"; content: string; error?: boolean };
const SUGGESTIONS = [
  "Почему здесь две Н?",
  "Как проверить безударную гласную?",
  "Объясни это правило проще",
];

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "Помощник — ОрфоЛаб" },
      {
        name: "description",
        content: "Задай вопрос об орфографии и получи короткое понятное объяснение.",
      },
      { property: "og:title", content: "Помощник — ОрфоЛаб" },
      { property: "og:description", content: "Чат-помощник по правилам русской орфографии." },
    ],
  }),
  component: AssistantPage,
});

function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [ruleId, setRuleId] = useState(rules[0]?.id ?? "");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [messages]);

  const send = async (event?: FormEvent, preset?: string) => {
    event?.preventDefault();
    const text = (preset ?? draft).trim();
    if (!text || sending) return;
    setDraft("");
    setSending(true);
    const userMessage: Message = { id: ++nextId.current, role: "user", content: text };
    const answerId = ++nextId.current;
    const history = [...messages, userMessage];
    setMessages([...history, { id: answerId, role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.slice(-8).map(({ role, content }) => ({ role, content })),
          ruleId,
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error || "Помощник сейчас не отвечает. Попробуй позже.");
      }
      if (!response.body) throw new Error("Не получилось получить ответ. Попробуй ещё раз.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      while (!finished) {
        const { value, done } = await reader.read();
        finished = done;
        buffer += decoder.decode(value, { stream: !done });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const eventText of events) {
          const line = eventText.split("\n").find((part) => part.startsWith("data: "));
          if (!line || line === "data: [DONE]") continue;
          try {
            const part = JSON.parse(line.slice(6)) as {
              choices?: { delta?: { content?: string } }[];
            };
            const token = part.choices?.[0]?.delta?.content;
            if (token)
              setMessages((current) =>
                current.map((message) =>
                  message.id === answerId
                    ? { ...message, content: message.content + token }
                    : message,
                ),
              );
          } catch {
            /* ignore non-content stream frames */
          }
        }
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Что-то пошло не так. Попробуй ещё раз.";
      setMessages((current) =>
        current.map((item) =>
          item.id === answerId ? { ...item, content: message, error: true } : item,
        ),
      );
    } finally {
      setSending(false);
    }
  };

  const selectedRule = getRule(ruleId);

  return (
    <div className="flex min-h-[calc(100dvh-10rem)] flex-col">
      <div className="flex items-start justify-between gap-3">
        <PageHeader title="Помощник" subtitle="Разберём орфографию спокойно и простыми словами" />
        {messages.length > 0 && (
          <Button
            variant="outline"
            size="icon"
            className="mt-1 size-11 shrink-0"
            aria-label="Очистить чат"
            onClick={() => setMessages([])}
          >
            <RotateCcw className="size-4" />
          </Button>
        )}
      </div>

      <label className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <BookOpen className="size-4 shrink-0" /> Контекст правила
        <select
          value={ruleId}
          onChange={(e) => setRuleId(e.target.value)}
          className="min-h-11 min-w-0 flex-1 rounded-xl border bg-card px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Без выбранного правила</option>
          {rules.map((rule) => (
            <option key={rule.id} value={rule.id}>
              {rule.title}
            </option>
          ))}
        </select>
      </label>

      <div
        className="mb-4 flex-1 space-y-4 overflow-y-auto rounded-2xl bg-muted/60 p-3 sm:p-5"
        aria-live="polite"
        aria-label="Сообщения чата"
      >
        {messages.length === 0 ? (
          <div className="mx-auto flex min-h-64 max-w-md flex-col items-center justify-center py-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Bot className="size-7" />
            </span>
            <h2 className="mt-4 text-xl font-semibold">Спроси про правило или слово</h2>
            <p className="mt-1 text-base text-muted-foreground">
              {selectedRule
                ? `Сейчас выбрано: ${selectedRule.title}`
                : "Выбери правило или оставь без контекста."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => void send(undefined, question)}
                  className="min-h-11 rounded-full border bg-card px-3 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <span
                className={`mt-1 flex size-8 shrink-0 items-center justify-center rounded-full ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-card text-primary"}`}
              >
                {message.role === "user" ? (
                  <UserRound className="size-4" />
                ) : (
                  <Bot className="size-4" />
                )}
              </span>
              <p
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-base leading-relaxed ${message.role === "user" ? "rounded-tr-sm bg-primary text-primary-foreground" : message.error ? "rounded-tl-sm border border-destructive/30 bg-destructive-soft text-destructive-strong" : "rounded-tl-sm bg-card shadow-sm"}`}
              >
                {message.content ||
                  (sending ? (
                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                      <Sparkles className="size-4 animate-pulse" />
                      Думаю…
                    </span>
                  ) : (
                    ""
                  ))}
              </p>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(event) => void send(event)}
        className="flex items-end gap-2 rounded-2xl border bg-card p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring"
      >
        <label className="sr-only" htmlFor="assistant-question">
          Напиши вопрос помощнику
        </label>
        <textarea
          id="assistant-question"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void send();
            }
          }}
          maxLength={1200}
          rows={2}
          placeholder="Например: почему здесь пишется НН?"
          className="max-h-32 min-h-12 flex-1 resize-y border-0 bg-transparent px-3 py-2 text-base outline-none placeholder:text-muted-foreground"
        />
        <Button
          type="submit"
          size="icon"
          className="size-12 shrink-0 rounded-xl"
          disabled={sending || !draft.trim()}
          aria-label="Отправить вопрос"
        >
          <ArrowUp className="size-5" />
        </Button>
      </form>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Ответы ИИ могут ошибаться — сверяйся с правилом и примерами.
      </p>
    </div>
  );
}
