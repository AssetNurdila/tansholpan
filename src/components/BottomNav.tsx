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
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-gold/70 bg-binding pb-[env(safe-area-inset-bottom)] text-binding-foreground shadow-[0_-8px_24px_-12px_oklch(0.2_0.02_60/45%)] lg:hidden"
      >
        <span aria-hidden className="pointer-events-none absolute -top-[0.7rem] left-1/2 -translate-x-1/2 bg-binding px-2 font-display text-base leading-none text-gold">❦</span>
        <ul className="mx-auto grid max-w-xl grid-cols-6">
          {TABS.map(({ to, label, icon: Icon, exact }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact, includeSearch: false }}
                className="group flex min-h-16 flex-col items-center justify-center gap-1 px-0 text-binding-foreground/75 transition-colors duration-300 hover:text-binding-foreground data-[status=active]:text-gold-soft"
              >
                <span className="flex h-8 w-11 items-center justify-center border-b border-transparent transition-colors duration-300 group-data-[status=active]:border-gold">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="smallcaps text-[0.72rem] font-bold leading-none tracking-[0.06em]">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-gold/40 bg-card p-5 shadow-card lg:flex"
        aria-label="Основное меню"
      >
        <Link
          to="/"
          className="flex min-h-12 items-center gap-3 px-2 font-display text-[2rem] font-bold leading-none text-primary"
        >
          <span className="flex size-9 items-center justify-center rounded-[4px] border border-gold text-primary">
            <BookOpen className="size-5" />
          </span>
          ОрфоЛаб
        </Link>
        <p className="ornament mb-6 mt-3" aria-hidden>
          ❦
        </p>
        <nav>
          <ul className="space-y-1">
            {TABS.map(({ to, label, icon: Icon, exact }) => (
              <li key={to}>
                <Link
                  to={to}
                  activeOptions={{ exact, includeSearch: false }}
                  className="smallcaps flex min-h-12 items-center gap-3 rounded-[4px] border-l-2 border-transparent px-3 text-[1.05rem] text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-foreground data-[status=active]:border-primary data-[status=active]:bg-primary-soft data-[status=active]:font-bold data-[status=active]:text-primary"
                >
                  <Icon className="size-5" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="epigraph mt-auto py-1">
          <p className="font-display text-lg font-bold text-primary">Пять минут в день</p>
          <p className="mt-1 text-sm italic text-muted-foreground">
            маленькая практика — уверенное письмо
          </p>
        </div>
      </aside>
    </>
  );
}
