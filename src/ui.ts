import type { CogLevel, Difficulty, Lang } from "./content/types";

type Libelle = Record<Lang, string>;

/** Libellés de l'interface. Le contenu des cours garde ses langues. */
export const UI = {
  menu: { fr: "Menu", en: "Menu" },
  allCourses: { fr: "Tous les cours", en: "All courses" },
  needs: { fr: "Mes besoins", en: "My needs" },
  feedback: { fr: "Essayer et donner son avis", en: "Try it and give feedback" },
  otherCourses: { fr: "Autres cours", en: "Other courses" },
  privateCourse: { fr: "Privé", en: "Private" },
  coursesIntro: {
    fr: "Réviser puis s'auto-évaluer : leçons, flashcards et quiz notés. Ta progression reste dans ce navigateur.",
    en: "Revise, then self-assess: lessons, flashcards and graded quizzes. Your progress stays in this browser.",
  },
  lessons: { fr: "leçons", en: "lessons" },
  completed: { fr: "Terminées : ", en: "Completed: " },
  backToCourse: { fr: "← Retour au cours", en: "← Back to course" },
  notFound: { fr: "Introuvable", en: "Not found" },
  planned: { fr: "Leçon prévue, pas encore publiée.", en: "This lesson is planned but not yet published." },
  plannedBadge: { fr: "Prévue", en: "Planned" },
  markDone: { fr: "Marquer comme terminée", en: "Mark as complete" },
  done: { fr: "✓ Terminée", en: "✓ Marked complete" },
  estimated: { fr: "Durée estimée : ", en: "Estimated time: " },
  difficulty: { fr: "Difficulté : ", en: "Difficulty: " },
  otherLang: { fr: "Contenu disponible en anglais seulement.", en: "Content available in French only." },
  checkTitle: { fr: "Vérifier ses acquis", en: "Check your understanding" },
  checkIntro: {
    fr: "Révise avec les flashcards, puis passe le quiz noté : score par niveau et concepts à revoir.",
    en: "Revise with the flashcards, then take the graded quiz for a score and a gap report.",
  },
  deck: { fr: "Flashcards", en: "Study deck" },
  seen: { fr: "vues", en: "seen" },
  quiz: { fr: "Quiz", en: "Take quiz" },
  reveal: { fr: "Cliquer pour révéler", en: "Click to reveal the answer" },
  flipBack: { fr: "Réponse · cliquer pour retourner", en: "Answer · click to flip back" },
  prev: { fr: "← Précédente", en: "← Prev" },
  next: { fr: "Suivante →", en: "Next →" },
  score: { fr: "Score : ", en: "Score: " },
  gaps: { fr: "Concepts à revoir : ", en: "Gaps to revisit: " },
  perfect: { fr: "Parfait — aucune lacune 🎉", en: "Perfect — no gaps 🎉" },
  retry: { fr: "Recommencer", en: "Retry" },
  reviewLesson: { fr: "Revoir la leçon ↑", en: "Review lesson ↑" },
  submit: { fr: "Valider le quiz", en: "Submit quiz" },
  resume: { fr: "Reprendre", en: "Carry on" },
  loadingLesson: { fr: "Chargement de la leçon…", en: "Loading the lesson…" },
  right: { fr: "Bonne réponse", en: "Right answer" },
  wrong: { fr: "Ta réponse, fausse", en: "Your answer, wrong" },
  crashTitle: { fr: "Cette page n'a pas pu s'afficher", en: "This page could not be displayed" },
  crashText: {
    fr: "Une nouvelle version du site est peut-être en ligne : recharge la page. Ta progression est gardée.",
    en: "A new version of the site may be online: reload the page. Your progress is kept.",
  },
  reload: { fr: "Recharger", en: "Reload" },
} satisfies Record<string, Libelle>;

export const DIFFICULTES: Record<Difficulty, Libelle> = {
  Beginner: { fr: "Débutant", en: "Beginner" },
  Intermediate: { fr: "Intermédiaire", en: "Intermediate" },
  Advanced: { fr: "Avancé", en: "Advanced" },
  Expert: { fr: "Expert", en: "Expert" },
};

/** Ce que demande une carte ou une question. */
export const NIVEAUX: Record<CogLevel, Libelle> = {
  Recall: { fr: "Mémoire", en: "Recall" },
  Apply: { fr: "Application", en: "Apply" },
  Analyze: { fr: "Analyse", en: "Analyze" },
};
