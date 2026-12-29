import type { Video } from "../../content/markdown";
import { useLang } from "../../store/langStore";

const TEXT = {
  read: { fr: "Lire le texte de la vidéo", en: "Read the video's text" },
  voice: { fr: "Voix de synthèse.", en: "Computer-generated voice." },
} as const;

/** Vidéo d'une leçon, servie par le site. Rien n'est téléchargé avant le clic, sauf l'image d'attente. */
export function LessonVideo({ name, title, transcript }: Video) {
  const lang = useLang((s) => s.lang);
  const base = `${import.meta.env.BASE_URL}videos/${name}`;
  return (
    <figure className="my-6 rounded-lg border border-slate-200 bg-white p-4">
      <figcaption className="mb-3 font-semibold text-slate-900">{title}</figcaption>
      <video controls preload="none" playsInline poster={`${base}.jpg`} src={`${base}.mp4`} aria-label={title}
             className="block aspect-video w-full rounded bg-slate-900" />
      <p className="!mb-0 mt-2 text-xs text-slate-600">{TEXT.voice[lang]}</p>
      <details className="mt-1 text-sm text-slate-700">
        <summary className="flex min-h-[44px] cursor-pointer items-center text-brand-700">{TEXT.read[lang]}</summary>
        {transcript.split("\n").filter((l) => l.trim()).map((l, i) => <p key={i} className="!mb-2">{l}</p>)}
      </details>
    </figure>
  );
}
