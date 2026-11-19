import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";

export function SessionProgress({
  title,
  index,
  total,
  exitTo,
}: {
  title: string;
  index: number;
  total: number;
  exitTo: "/trainer" | "/tests";
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-base font-semibold">{title}</p>
        <Link
          to={exitTo}
          search={{}}
          aria-label="Завершить"
          className="flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
        >
          <X className="size-5" />
        </Link>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${(index / total) * 100}%` }}
          />
        </div>
        <span className="text-sm tabular-nums text-muted-foreground">
          {Math.min(index + 1, total)} / {total}
        </span>
      </div>
    </div>
  );
}
