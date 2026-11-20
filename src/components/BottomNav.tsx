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
    <>
      <nav
        aria-label="Основное меню"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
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
                <span className="text-[0.7rem] font-medium leading-none">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-card p-4 lg:flex"
        aria-label="Основное меню"
      >
        <Link to="/" className="mb-8 flex min-h-12 items-center gap-3 px-3 text-lg font-semibold">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <BookOpen className="size-5" />
          </span>
          ОрфоЛаб
        </Link>
        <nav>
          <ul className="space-y-1">
            {TABS.map(({ to, label, icon: Icon, exact }) => (
              <li key={to}>
                <Link
                  to={to}
                  activeOptions={{ exact, includeSearch: false }}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[status=active]:bg-primary-soft data-[status=active]:font-semibold data-[status=active]:text-accent-foreground"
                >
                  <Icon className="size-5" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto rounded-2xl bg-primary-soft p-4">
          <p className="font-semibold text-accent-foreground">Пять минут в день</p>
          <p className="mt-1 text-sm text-muted-foreground">
            маленькая практика — уверенное письмо
          </p>
        </div>
      </aside>
    </>
  );
}
