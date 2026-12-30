import { Component, type ErrorInfo, type ReactNode } from "react";
import { useLang } from "../store/langStore";
import { UI } from "../ui";

/** Sans elle, une erreur pendant l'affichage vide toute la page. Elle montre quoi faire, et le reste du site marche.
 *  Le cas courant : une page ouverte avant une publication, qui demande un fichier que le site n'a plus. */
export class Garde extends Component<{ children: ReactNode }, { erreur: Error | null }> {
  state = { erreur: null as Error | null };
  static getDerivedStateFromError = (erreur: Error) => ({ erreur });
  componentDidCatch(erreur: Error, info: ErrorInfo) { console.error(erreur, info.componentStack); }
  render() { return this.state.erreur ? <Panne erreur={this.state.erreur} /> : this.props.children; }
}

function Panne({ erreur }: { erreur: Error }) {
  const lang = useLang((s) => s.lang);
  return (
    <div role="alert" className="max-w-2xl p-4">
      <h2 className="text-2xl font-semibold text-slate-900 mb-2">{UI.crashTitle[lang]}</h2>
      <p className="text-slate-600 mb-4">{UI.crashText[lang]}</p>
      <button type="button" onClick={() => window.location.reload()}
              className="px-4 py-2 rounded text-sm font-medium bg-brand-600 text-white hover:bg-brand-700">
        {UI.reload[lang]}
      </button>
      <p className="mt-4 text-xs text-slate-500">{String(erreur)}</p>
    </div>
  );
}
