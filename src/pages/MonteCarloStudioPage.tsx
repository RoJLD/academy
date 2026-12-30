import { useSearchParams } from "react-router-dom";
import { Studio } from "../components/academy/Studio";
import { MonteCarloPanel } from "../components/scenes/MonteCarloScene";
import { pythonCode, readSettings, writeSettings } from "../scenes/monteCarloSettings";
import { useLang } from "../store/langStore";

const TITLE = { fr: "Studio Monte-Carlo", en: "Monte-Carlo studio" };

export default function MonteCarloStudioPage() {
  const lang = useLang((s) => s.lang);
  const [query, setQuery] = useSearchParams();
  const settings = readSettings(query);
  return (
    <Studio title={TITLE[lang]} lesson="/quant/monte-carlo" code={pythonCode(settings, lang)}>
      <MonteCarloPanel settings={settings} set={(s) => setQuery(writeSettings(s), { replace: true })} studio />
    </Studio>
  );
}
