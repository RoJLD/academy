import { Link, Outlet, useLocation } from "react-router-dom";
import { PrivateBanner } from "./components/PrivateBanner";
import { ThemeToggle } from "./components/ThemeToggle";
import { COURSES } from "./content/load";
import { tx } from "./content/text";
import type { Lang } from "./content/types";
import { getTitle } from "./runtimeConfig";
import { useLang } from "./store/langStore";
import { UI } from "./ui";

const navCls = (active: boolean) =>
  "px-3 py-2 rounded text-sm " +
  (active ? "bg-brand-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white");

export default function Layout() {
  const { pathname } = useLocation();
  const lang = useLang((s) => s.lang);
  const setLang = useLang((s) => s.setLang);
  // pathname est relatif au basename (/academy) : "/quant/bs-pricing" -> "quant".
  const current = pathname.split("/").filter(Boolean)[0];

  return (
    <div className="min-h-screen flex">
      {/* `h-screen sticky top-0` : sans cela, la barre s'étire sur toute la hauteur du DOCUMENT et
          ses réglages ancrés en bas (`mt-auto`) partent sous le pli dès qu'un cours est long —
          mesuré sur `hmm`, 14 leçons, sélecteur de langue à y = 1 746. `overflow-y-auto` garde une
          nav plus haute que l'écran atteignable. */}
      <aside className="w-56 h-screen sticky top-0 overflow-y-auto bg-slate-900 text-slate-100 p-4 flex flex-col gap-2">
        <Link to="/" className="text-lg font-semibold mb-4">{getTitle()}</Link>
        <nav className="flex flex-col gap-1">
          <Link to="/" className={navCls(!current)}>{UI.allCourses[lang]}</Link>
          {COURSES.map(({ manifest: m }) => (
            <Link key={m.id} to={`/${m.id}`} className={navCls(current === m.id)}>{tx(m.title, lang, m.lang)}</Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2">
          <div className="flex gap-1">
            {(["fr", "en"] as Lang[]).map((l) => (
              <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
                      className={"px-2 py-1 rounded text-xs " + (lang === l ? "bg-brand-600 text-white" : "bg-slate-800 text-slate-300")}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <ThemeToggle />
          <div className="text-xs text-slate-500">v{__APP_VERSION__}</div>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto dark:bg-slate-900 dark:text-slate-200">
        <PrivateBanner />
        <Outlet />
      </main>
    </div>
  );
}
