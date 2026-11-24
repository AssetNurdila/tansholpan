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
          ? "relative flex min-h-24 items-center gap-4 rounded-[6px] border border-primary bg-primary p-5 text-primary-foreground shadow-lift outline outline-1 -outline-offset-[6px] outline-gold/60 transition-all duration-300 hover:-translate-y-[3px]"
          : "card-surface book-lift relative flex min-h-24 items-center gap-4 p-5"
      }
    >
      <span className={highlight ? "shrink-0 text-gold-soft" : "shrink-0 text-primary"} aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-2xl font-bold leading-tight">{title}</p>
        <p className={highlight ? "text-base italic opacity-90" : "text-base italic text-muted-foreground"}>
          {text}
        </p>
      </div>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
      {link}
    </div>
  );
}
