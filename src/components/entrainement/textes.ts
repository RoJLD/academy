import type { Lang } from "../../content/types";
import type { SerieId } from "../../entrainement/types";

/** Libellés de l'entraîneur. Les questions, elles, sont en français. */
export const TEXTE = {
  titre: { fr: "Entraînement chronométré", en: "Timed practice" },
  intro: {
    fr: "Des questions courtes contre la montre, comme dans un test d'entretien. La correction vient à la fin.",
    en: "Short questions against the clock, as in an interview test. Answers come at the end. The questions are in French.",
  },
  series: { fr: "Séries", en: "Topics" },
  duree: { fr: "Durée", en: "Length" },
  commencer: { fr: "Commencer", en: "Start" },
  question: { fr: "Question", en: "Question" },
  reste: { fr: "Temps restant", en: "Time left" },
  reponse: { fr: "Ta réponse", en: "Your answer" },
  aide: { fr: "Fraction (1/6), décimale (0,17) ou pourcentage (17 %).", en: "Fraction (1/6), decimal (0.17) or percentage (17%)." },
  illisible: { fr: "Ce n'est pas un nombre : corrige ta saisie, elle n'est pas comptée.", en: "Not a number: fix it, it does not count." },
  valider: { fr: "Valider", en: "Submit" },
  passer: { fr: "Passer", en: "Skip" },
  arreter: { fr: "Terminer maintenant", en: "Finish now" },
  resultat: { fr: "Résultat", en: "Result" },
  justes: { fr: "justes", en: "right" },
  aucune: { fr: "Aucune réponse donnée.", en: "No answer given." },
  aRevoir: { fr: "À revoir", en: "To review" },
  toutJuste: { fr: "Rien à revoir : tout est juste.", en: "Nothing to review: all right." },
  taReponse: { fr: "Ta réponse : ", en: "Your answer: " },
  passee: { fr: "passée", en: "skipped" },
  bonne: { fr: "Bonne réponse : ", en: "Right answer: " },
  lecon: { fr: "Revoir la leçon", en: "Review the lesson" },
  encore: { fr: "Nouvelle séance", en: "New session" },
  surprise: { fr: "Questions surprises", en: "Surprise questions" },
  surpriseIntro: {
    fr: "Cinq questions au hasard, de tous les domaines, sans chrono : ce qui te reste avec le temps. Certaines sont en anglais.",
    en: "Five random questions from every field, no clock: what you still know over time. Most are in French.",
  },
  surprendre: { fr: "Surprends-moi", en: "Surprise me" },
  oublis: { fr: "Su, puis raté la dernière fois", en: "Known, then missed last time" },
  juste: { fr: "juste le", en: "right on" },
  rate: { fr: "raté le", en: "missed on" },
  parType: { fr: "Par type de question, le plus fragile d'abord", en: "By kind of question, weakest first" },
  type: { fr: "Type", en: "Kind" },
  lentes: { fr: "dont trop lentes", en: "of which too slow" },
  temps: { fr: "Temps médian", en: "Median time" },
  historique: { fr: "Toutes tes séances", en: "All your sessions" },
  prive: {
    fr: "Tes réponses restent dans ce navigateur. Le fichier te permet de les emporter.",
    en: "Your answers stay in this browser. The file lets you take them away.",
  },
  exporter: { fr: "Enregistrer mes réponses", en: "Save my answers" },
  effacer: { fr: "Effacer mes réponses", en: "Erase my answers" },
  confirmer: { fr: "Effacer toutes tes réponses ? C'est définitif.", en: "Erase all your answers? This cannot be undone." },
} satisfies Record<string, Record<Lang, string>>;

export const NOMS: Record<SerieId, Record<Lang, string>> = {
  calcul: { fr: "Calcul mental", en: "Mental arithmetic" },
  probabilites: { fr: "Probabilités", en: "Probability" },
  cours: { fr: "Maths d'entretien (quiz des cours)", en: "Interview maths (course quizzes)" },
  python: { fr: "Python", en: "Python" },
  sql: { fr: "SQL", en: "SQL" },
};

export const bouton = "px-4 py-2 rounded text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed";
export const discret = "px-4 py-2 rounded text-sm font-medium bg-slate-200 text-slate-700 hover:bg-slate-300";
