import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function PathCard({
  icon,
  title,
  text,
  link,
  highlight,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  link: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "relative flex min-h-24 items-center gap-4 rounded-2xl bg-primary p-5 text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5 active:scale-[0.99]"
          : "card-surface relative flex min-h-24 items-center gap-4 p-5 transition-shadow hover:shadow-lift"
      }
    >
      <span className={highlight ? "shrink-0" : "shrink-0 text-primary"} aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-semibold">{title}</p>
        <p className={highlight ? "text-base opacity-90" : "text-base text-muted-foreground"}>
          {text}
        </p>
      </div>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
      {link}
    </div>
  );
}
