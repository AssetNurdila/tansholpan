import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

import type { activityByDay } from "@/lib/progress";

export function ActivityChart({ data }: { data: ReturnType<typeof activityByDay> }) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            interval={1}
            padding={{ left: 12, right: 4 }}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            formatter={(v: number) => [v, "ответов"]}
            labelFormatter={(l: string) => `Дата: ${l}`}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border)",
              background: "var(--card)",
              fontSize: 14,
            }}
          />
          <Bar dataKey="total" fill="var(--primary)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
