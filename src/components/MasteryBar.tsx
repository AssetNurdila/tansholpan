import { cn } from "@/lib/utils";

export function MasteryBar({ percent, className }: { percent: number; className?: string }) {
  return (
    <div
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted ring-1 ring-inset ring-border", className)}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full bg-binding transition-[width] duration-700 ease-out" style={{ width: `${percent}%` }} />
    </div>
  );
}
