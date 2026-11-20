import { createFileRoute } from "@tanstack/react-router";

import { rules } from "@/lib/rules";

type ChatMessage = { role: "user" | "assistant"; content: string };
type CloudflareRequest = Request & {
  runtime?: { cloudflare?: { env?: { GROQ_API_KEY?: string } } };
};

const requests = new Map<string, number[]>();

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return Response.json({ error: "Запрос отклонён." }, { status: 403 });
        }
        if (!request.headers.get("content-type")?.includes("application/json")) {
          return Response.json({ error: "Нужен JSON-запрос." }, { status: 415 });
        }

        const ip = request.headers.get("cf-connecting-ip") ?? "local";
        const now = Date.now();
        const recent = (requests.get(ip) ?? []).filter((time) => now - time < 60_000);
        if (recent.length >= 10) {
          return Response.json(
            { error: "Слишком много вопросов. Попробуй через минуту." },
            { status: 429 },
          );
        }
        recent.push(now);
        requests.set(ip, recent);

        let body: { messages?: unknown; ruleId?: unknown };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Не удалось прочитать сообщение." }, { status: 400 });
        }
        if (!Array.isArray(body.messages) || body.messages.length === 0) {
          return Response.json({ error: "Напиши вопрос помощнику." }, { status: 400 });
        }

        const messages: ChatMessage[] = body.messages.slice(-8).flatMap((item: unknown) => {
          if (!item || typeof item !== "object") return [];
          const { role, content } = item as Record<string, unknown>;
          if ((role !== "user" && role !== "assistant") || typeof content !== "string") return [];
          const text = content.trim().slice(0, 1200);
          return text ? [{ role, content: text }] : [];
        });
        if (!messages.length || messages.at(-1)?.role !== "user") {
          return Response.json(
            { error: "Последнее сообщение должно быть вопросом." },
            { status: 400 },
          );
        }

        const rule =
          typeof body.ruleId === "string"
            ? rules.find((item) => item.id === body.ruleId)
            : undefined;
        const context = rule
          ? `\n\nМатериал выбранного правила:\n${JSON.stringify({ title: rule.title, explanation: rule.explanation, algorithm: rule.check_algorithm, examples: rule.correct_examples, exceptions: rule.exceptions })}`
          : "";
        const key =
          (request as CloudflareRequest).runtime?.cloudflare?.env?.GROQ_API_KEY ??
          (globalThis as typeof globalThis & { __env__?: { GROQ_API_KEY?: string } }).__env__
            ?.GROQ_API_KEY ??
          (typeof process !== "undefined" ? process.env["GROQ_API_KEY"] : undefined);
        if (!key) {
          return Response.json(
            { error: "Помощник ещё не подключён. Добавь GROQ_API_KEY в Secrets проекта." },
            { status: 503 },
          );
        }

        try {
          const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "qwen/qwen3.8-27b",
              reasoning_effort: "none",
              temperature: 0.25,
              max_completion_tokens: 240,
              stream: true,
              messages: [
                {
                  role: "system",
                  content: `Ты — дружелюбный помощник ОрфоЛаба по русской орфографии. Отвечай по-русски, просто и коротко: сначала дай ответ, потом объясни правило и один пример. Не стыди ученика. Если вопрос не об орфографии — вежливо верни разговор к русскому языку. Не выдумывай исключения; если данных недостаточно, скажи об этом.${context}`,
                },
                ...messages,
              ],
            }),
            signal: request.signal,
          });
          if (!upstream.ok || !upstream.body) {
            const status = upstream.status === 429 ? 429 : upstream.status >= 500 ? 502 : 502;
            return Response.json(
              {
                error:
                  upstream.status === 429
                    ? "Бесплатный лимит временно исчерпан. Попробуй позже."
                    : "Помощник сейчас не отвечает. Попробуй ещё раз.",
              },
              { status },
            );
          }
          return new Response(upstream.body, {
            headers: {
              "Content-Type": "text/event-stream; charset=utf-8",
              "Cache-Control": "no-cache, no-transform",
              "X-Accel-Buffering": "no",
            },
          });
        } catch {
          return Response.json(
            { error: "Не удалось связаться с помощником. Проверь подключение." },
            { status: 502 },
          );
        }
      },
    },
  },
});
