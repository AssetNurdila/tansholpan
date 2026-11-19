import { Link } from "@tanstack/react-router";
import { BarChart3, BookOpen, ClipboardCheck, Home, MessageCircle, PenLine } from "lucide-react";

const TABS = [
  { to: "/", label: "Главная", icon: Home, exact: true },
  { to: "/rules", label: "Правила", icon: BookOpen, exact: false },
  { to: "/trainer", label: "Тренажёр", icon: PenLine, exact: false },
  { to: "/tests", label: "Тесты", icon: ClipboardCheck, exact: false },
  { to: "/progress", label: "Прогресс", icon: BarChart3, exact: false },
  { to: "/assistant", label: "Помощник", icon: MessageCircle, exact: false },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Основное меню"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-6">
        {TABS.map(({ to, label, icon: Icon, exact }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact, includeSearch: false }}
              className="group flex min-h-16 flex-col items-center justify-center gap-1 px-0 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary"
            >
              <span className="flex h-8 w-12 items-center justify-center rounded-full transition-colors group-data-[status=active]:bg-primary-soft">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="text-[0.68rem] font-medium leading-none tracking-tight">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
