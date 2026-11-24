import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="mb-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[2.35rem] font-bold text-foreground">{title}</h1>
          {subtitle && <p className="mt-1 text-base italic text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </div>
      <p className="ornament mt-4" aria-hidden>
        ❦
      </p>
    </header>
  );
}
