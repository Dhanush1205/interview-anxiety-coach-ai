import { Moon, Sun } from "lucide-react";
import clsx from "clsx";
import { useTheme } from "../context/ThemeContext.jsx";

export default function Layout({ children, navItems, activePage, onNavigate }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,#d1fae5,transparent_34%),radial-gradient(circle_at_bottom_right,#ffe4e6,transparent_32%),linear-gradient(135deg,#f8fafc,#eef6ff)] text-slate-950 transition dark:bg-[radial-gradient(circle_at_top_left,#0f766e,transparent_32%),radial-gradient(circle_at_bottom_right,#7f1d1d,transparent_28%),linear-gradient(135deg,#020617,#111827)] dark:text-white">
      <header className="sticky top-0 z-30 border-b border-white/50 bg-white/65 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <button onClick={() => onNavigate("home")} className="flex items-center gap-3 text-left">
            <span className="h-3 w-3 rounded-full bg-coral shadow-[0_0_0_6px_rgba(249,115,114,0.16)]" />
            <span>
              <span className="block text-base font-black tracking-normal">Interview Anxiety Coach AI</span>
              <span className="hidden text-xs font-medium text-slate-500 dark:text-slate-400 sm:block">Practice calmer. Answer sharper.</span>
            </span>
          </button>

          <nav className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white/70 p-1 dark:border-slate-800 dark:bg-slate-900/70 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={clsx(
                    "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition",
                    activePage === item.id
                      ? "bg-ink text-white dark:bg-mint dark:text-slate-950"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                  )}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button onClick={toggleTheme} className="secondary-button h-11 w-11 px-0" aria-label="Toggle dark mode">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={clsx(
                  "inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold",
                  activePage === item.id ? "bg-ink text-white dark:bg-mint dark:text-slate-950" : "bg-white/70 text-slate-700 dark:bg-slate-900/70 dark:text-slate-200",
                )}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>
      {children}
    </main>
  );
}
