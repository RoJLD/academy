import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Garde } from "./components/Garde";
import { PrivateBanner } from "./components/PrivateBanner";
import { ThemeToggle } from "./components/ThemeToggle";
import { COURSES } from "./content/load";
import { tx } from "./content/text";
import type { Lang } from "./content/types";
import { getTitle } from "./runtimeConfig";
import { useBesoin } from "./store/besoinsStore";
import { useLang } from "./store/langStore";
import { UI } from "./ui";

const navCls = (active: boolean) =>
  "px-3 py-2 rounded text-sm flex items-center " +
  (active ? "bg-brand-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white");

export default function Layout() {
  const { pathname } = useLocation();
  const lang = useLang((s) => s.lang);
  const setLang = useLang((s) => s.setLang);
  const aere = useBesoin("texte-aere");
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  // pathname est relatif au basename (/academy) : "/quant/bs-pricing" -> "quant".
  const current = pathname.split("/").filter(Boolean)[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  useEffect(() => { document.documentElement.classList.toggle("aere", aere); }, [aere]);

  const close = () => setOpen(false);

  return (
    <div className="min-h-screen md:flex">
      {/* Sous 768 px, une barre en haut de l'écran, dont le bouton « Menu » déplie les cours et les
          réglages : à côté du texte, la barre latérale lui laissait 72 px sur un téléphone de 360.
          À partir de 768 px, `h-screen sticky top-0` : sans cela, la barre s'étire sur toute la hauteur
          du DOCUMENT et ses réglages ancrés en bas (`mt-auto`) partent sous le pli dès qu'un cours est
          long — mesuré sur `hmm`, 14 leçons, sélecteur de langue à y = 1 746. `overflow-y-auto` garde
          une nav plus haute que l'écran atteignable. */}
      <aside className="sticky top-0 z-10 max-h-screen supports-[height:100dvh]:max-h-[100dvh] overflow-y-auto bg-slate-900 text-slate-100 px-4 py-2
                        md:w-56 md:shrink-0 md:h-screen md:p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between md:mb-4">
          <Link to="/" onClick={close} className="text-lg font-semibold flex items-center">{getTitle()}</Link>
          <button ref={menuButton} type="button" onClick={() => setOpen((o) => !o)}
                  aria-expanded={open} aria-controls="menu"
                  className="md:hidden px-3 rounded text-sm bg-slate-800 text-slate-100">
            {UI.menu[lang]}
          </button>
        </div>
        <div id="menu" className={(open ? "flex" : "hidden") + " md:flex flex-1 flex-col gap-4 pb-2 md:pb-0"}>
          <nav className="flex flex-col gap-1">
            <Link to="/" onClick={close} className={navCls(!current)}>{UI.allCourses[lang]}</Link>
            {COURSES.map(({ manifest: m }) => (
              <Link key={m.id} to={`/${m.id}`} onClick={close} className={navCls(current === m.id)}>{tx(m.title, lang, m.lang)}</Link>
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
              <Link to="/besoins" onClick={close} aria-current={current === "besoins" ? "page" : undefined}
                    className={"tap ml-auto inline-flex items-center px-2 py-1 rounded text-xs " + (current === "besoins" ? "bg-brand-600 text-white" : "bg-slate-800 text-slate-300")}>
                {UI.needs[lang]}
              </Link>
            </div>
            <ThemeToggle />
            <div className="text-xs text-slate-400">v{__APP_VERSION__}</div>
          </div>
        </div>
      </aside>
      <main className="flex-1 min-w-0 px-4 py-6 md:p-8 overflow-auto dark:bg-slate-900 dark:text-slate-200">
        <PrivateBanner />
        {/* La clé remonte la garde à chaque page : une page en panne ne bloque pas les autres. */}
        <Garde key={pathname}><Outlet /></Garde>
      </main>
    </div>
  );
}
