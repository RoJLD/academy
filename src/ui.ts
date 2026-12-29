import type { Lang } from "./content/types";

type Libelle = Record<Lang, string>;

/** Libellés de l'interface. Le contenu des cours garde ses langues. */
export const UI = {
  menu: { fr: "Menu", en: "Menu" },
  allCourses: { fr: "Tous les cours", en: "All courses" },
  otherCourses: { fr: "Autres cours", en: "Other courses" },
  privateCourse: { fr: "Privé", en: "Private" },
  coursesIntro: {
    fr: "Réviser puis s'auto-évaluer : leçons, flashcards et quiz notés. Votre progression reste dans ce navigateur.",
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
    fr: "Révisez avec les flashcards, puis passez le quiz noté : score par niveau et concepts à revoir.",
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
} satisfies Record<string, Libelle>;
