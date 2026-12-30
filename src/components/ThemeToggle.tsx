import type { Lang } from "../content/types";
import { useLang } from "../store/langStore";
import { useTheme, type Theme } from "../hooks/useTheme";

const OPTIONS: { value: Theme; label: Record<Lang, string>; icon: string }[] = [
  { value: "light", label: { fr: "Clair", en: "Light" }, icon: "☀" },
  { value: "dark", label: { fr: "Sombre", en: "Dark" }, icon: "☾" },
  { value: "system", label: { fr: "Système", en: "System" }, icon: "⌘" },
];

export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const lang = useLang((s) => s.lang);

  return (
    <div className="flex gap-0.5 bg-slate-800/40 dark:bg-slate-700/40 rounded p-0.5">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => setTheme(opt.value)}
          title={opt.label[lang]}
          aria-label={opt.label[lang]}
          aria-pressed={theme === opt.value}
          className={
            "px-2 py-1 text-xs rounded transition-colors " +
            (theme === opt.value
              ? "bg-brand-600 text-white"
              : "text-slate-400 hover:text-slate-200")
          }
        >
          {opt.icon}
        </button>
      ))}
    </div>
  );
}
