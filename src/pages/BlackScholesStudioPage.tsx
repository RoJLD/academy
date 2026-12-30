import { useSearchParams } from "react-router-dom";
import { Studio } from "../components/academy/Studio";
import { BlackScholesPanel } from "../components/scenes/BlackScholesScene";
import { pythonCode, readSettings, writeSettings } from "../scenes/blackScholesSettings";
import { useLang } from "../store/langStore";

const TITLE = { fr: "Studio Black-Scholes", en: "Black-Scholes studio" };

export default function BlackScholesStudioPage() {
  const lang = useLang((s) => s.lang);
  const [query, setQuery] = useSearchParams();
  const settings = readSettings(query);
  return (
    <Studio title={TITLE[lang]} lesson="/quant/bs-pricing" code={pythonCode(settings, lang)}>
      <BlackScholesPanel settings={settings} set={(s) => setQuery(writeSettings(s), { replace: true })} studio />
    </Studio>
  );
}
