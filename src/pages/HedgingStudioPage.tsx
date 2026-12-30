import { useSearchParams } from "react-router-dom";
import { Studio } from "../components/academy/Studio";
import { HedgingPanel } from "../components/scenes/HedgingScene";
import { pythonCode, readSettings, writeSettings } from "../scenes/hedgingSettings";
import { useLang } from "../store/langStore";

const TITLE = { fr: "Studio de couverture", en: "Hedging studio" };

export default function HedgingStudioPage() {
  const lang = useLang((s) => s.lang);
  const [query, setQuery] = useSearchParams();
  const settings = readSettings(query);
  return (
    <Studio title={TITLE[lang]} lesson="/quant/hedging" code={pythonCode(settings, lang)}>
      <HedgingPanel settings={settings} set={(s) => setQuery(writeSettings(s), { replace: true })} studio />
    </Studio>
  );
}
