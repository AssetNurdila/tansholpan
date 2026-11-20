import { createFileRoute } from "@tanstack/react-router";

import { rules, type Exercise, type ExerciseType } from "@/lib/rules";

type CloudflareRequest = Request & {
  runtime?: { cloudflare?: { env?: { GROQ_API_KEY?: string } } };
};
type GeneratedExercise = Omit<Exercise, "id" | "rule_id">;
type GeneratedRaw = {
  type?: unknown;
  prompt?: unknown;
  options?: unknown;
  answer?: unknown;
  correction?: unknown;
  explanation?: unknown;
  common_mistake_reason?: unknown;
};
const requests = new Map<string, number[]>();
const types: ExerciseType[] = ["insert_letter", "choose_option", "find_error"];

export const Route = createFileRoute("/api/exercise")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (
          request.headers.get("origin") &&
          request.headers.get("origin") !== new URL(request.url).origin
        ) {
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
            { error: "Слишком много заданий. Попробуй через минуту." },
            { status: 429 },
          );
        }
        recent.push(now);
        requests.set(ip, recent);

        let body: { ruleId?: unknown; avoid?: unknown };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Не удалось прочитать запрос." }, { status: 400 });
        }
        const rule =
          typeof body.ruleId === "string"
            ? rules.find((item) => item.id === body.ruleId)
            : rules[Math.floor(Math.random() * rules.length)];
        if (!rule)
          return Response.json({ error: "Не удалось найти это правило." }, { status: 400 });
        const avoid = Array.isArray(body.avoid)
          ? body.avoid
              .filter((item): item is string => typeof item === "string")
              .slice(-8)
              .map((item) => item.slice(0, 180))
          : [];
        const key =
          (request as CloudflareRequest).runtime?.cloudflare?.env?.GROQ_API_KEY ??
          (globalThis as typeof globalThis & { __env__?: { GROQ_API_KEY?: string } }).__env__
            ?.GROQ_API_KEY ??
          (typeof process !== "undefined" ? process.env["GROQ_API_KEY"] : undefined);
        if (!key)
          return Response.json(
            { error: "Помощник ещё не подключён: не найден GROQ_API_KEY." },
            { status: 503 },
          );

        try {
          const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "qwen/qwen3.8-27b",
              reasoning_effort: "none",
              temperature: 0.8,
              max_completion_tokens: 420,
              response_format: { type: "json_object" },
              messages: [
                {
                  role: "system",
                  content: `Создай одно новое школьное задание по русской орфографии строго по материалу правила. Не используй примеры из списка и избегай повторов: ${JSON.stringify(avoid)}. Выбери тип ${JSON.stringify(types)}. Задание должно иметь ровно один бесспорный ответ, подходить ученику 5–9 класса и проверять только это правило. Верни только JSON с полями type, prompt, options (2–4 коротких варианта), answer (точно один из options), correction (полный правильный вариант), explanation (коротко почему), common_mistake_reason (частая ошибка). Для insert_letter в prompt оставь один символ _ и дай варианты букв; для choose_option дай варианты целиком; для find_error попроси найти ошибочное слово и включи его в options. Не добавляй ответ в prompt. Если правило допускает неоднозначность, выбери простой проверенный пример.`,
                },
                {
                  role: "user",
                  content: JSON.stringify({
                    title: rule.title,
                    explanation: rule.explanation,
                    algorithm: rule.check_algorithm,
                    examples: rule.correct_examples,
                    exceptions: rule.exceptions,
                  }),
                },
              ],
            }),
            signal: request.signal,
          });
          if (!upstream.ok) {
            return Response.json(
              {
                error:
                  upstream.status === 429
                    ? "Лимит ИИ временно исчерпан. Попробуй через минуту."
                    : "Не удалось создать задание. Попробуй ещё раз.",
              },
              { status: upstream.status === 429 ? 429 : 502 },
            );
          }
          const payload = (await upstream.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const raw = payload.choices?.[0]?.message?.content;
          const item = raw ? (JSON.parse(raw) as GeneratedRaw) : {};
          const options = Array.isArray(item.options)
            ? item.options
                .filter((value): value is string => typeof value === "string")
                .map((value) => value.trim())
                .filter(Boolean)
            : [];
          if (
            !types.includes(item.type as ExerciseType) ||
            typeof item.prompt !== "string" ||
            !item.prompt.trim() ||
            item.prompt.length > 240 ||
            options.length < 2 ||
            options.length > 4 ||
            new Set(options).size !== options.length ||
            typeof item.answer !== "string" ||
            !options.includes(item.answer) ||
            typeof item.correction !== "string" ||
            !item.correction.trim() ||
            typeof item.explanation !== "string" ||
            !item.explanation.trim() ||
            typeof item.common_mistake_reason !== "string" ||
            !item.common_mistake_reason.trim() ||
            (item.type === "insert_letter" && !item.prompt.includes("_"))
          ) {
            return Response.json(
              { error: "ИИ создал некорректное задание. Нажми «Новое задание» ещё раз." },
              { status: 502 },
            );
          }
          const exercise: Exercise = {
            id: `ai-${crypto.randomUUID()}`,
            rule_id: rule.id,
            type: item.type as ExerciseType,
            prompt: item.prompt.trim(),
            options,
            answer: item.answer,
            correction: item.correction.trim().slice(0, 180),
            explanation: item.explanation.trim().slice(0, 500),
            common_mistake_reason: item.common_mistake_reason.trim().slice(0, 240),
          };
          return Response.json({ exercise });
        } catch {
          return Response.json(
            { error: "Не удалось создать задание. Попробуй ещё раз." },
            { status: 502 },
          );
        }
      },
    },
  },
});
