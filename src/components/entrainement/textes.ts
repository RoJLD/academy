import type { Lang } from "../../content/types";
import type { Etat } from "../../entrainement/fraicheur";
import type { Raison } from "../../entrainement/methode";
import type { Methode, Palier, SerieId } from "../../entrainement/types";

/** Libellés de l'entraîneur. Les questions, elles, sont en français. */
export const TEXTE = {
  titre: { fr: "Entraînement chronométré", en: "Timed practice" },
  intro: {
    fr: "Des questions courtes contre la montre, comme dans un test d'entretien. La correction vient à la fin.",
    en: "Short questions against the clock, as in an interview test. Answers come at the end. The questions are in French.",
  },
  titreSansChrono: { fr: "Entraînement", en: "Practice" },
  introSansChrono: {
    fr: "Des questions courtes, à ton rythme. La correction vient à la fin.",
    en: "Short questions, at your own pace. Answers come at the end. The questions are in French.",
  },
  selonBesoins: { fr: "Sans chronomètre, comme coché dans", en: "No clock, as ticked in" },
  epreuveChrono: { fr: "L'épreuve garde sa limite de temps : le grade en dépend.", en: "The test keeps its time limit: the grade depends on it." },
  exempleDabord: { fr: "Un exemple corrigé ouvre la séance, selon tes besoins.", en: "A worked example opens the session, as you asked." },
  nombre: { fr: "Nombre de questions", en: "Number of questions" },
  series: { fr: "Séries", en: "Topics" },
  calculatrice: {
    fr: "Papier et calculatrice bienvenus pour les taux, les options et le risque.",
    en: "Paper and a calculator are welcome for rates, options and risk.",
  },
  lireNonEcrire: {
    fr: "L'épreuve de C++ mesure la lecture d'un programme, pas l'écriture en direct : les exercices du cours s'en chargent.",
    en: "The C++ test measures reading a program, not live coding: the course exercises do that.",
  },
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
  perso: { fr: "Mes questions d'entretien", en: "My interview questions" },
  persoIntro: {
    fr: "Charge les questions qu'on t'a posées, avec leur réponse : elles deviennent des exercices et reviennent dans « Surprends-moi ». Elles restent dans ce navigateur, rien n'est envoyé.",
    en: "Load the questions you were asked, with their answers: they become exercises and come back in \"Surprise me\". They stay in this browser, nothing is sent.",
  },
  persoNombre: { fr: "Questions chargées : ", en: "Questions loaded: " },
  persoCharger: { fr: "Charger un fichier de questions", en: "Load a question file" },
  persoExercer: { fr: "M'exercer", en: "Practise" },
  persoRetirer: { fr: "Retirer mes questions", en: "Remove my questions" },
  persoConfirmer: { fr: "Retirer tes questions de ce navigateur ? Tes réponses passées restent comptées.", en: "Remove your questions from this browser? Your past answers still count." },
  persoLues: { fr: "Questions lues : ", en: "Questions read: " },
  persoIllisible: { fr: "Ce fichier ne contient pas de questions lisibles (format academy.questions/v1).", en: "This file holds no readable questions (academy.questions/v1 format)." },
  voixHaute: { fr: "Réponds à voix haute, puis compare.", en: "Answer out loud, then compare." },
  voirReponse: { fr: "Voir la réponse", en: "Show the answer" },
  savais: { fr: "Je savais", en: "I knew it" },
  savaisPas: { fr: "Pas encore", en: "Not yet" },
  nonSue: { fr: "pas encore sue", en: "not known yet" },
  travail: { fr: "Travailler une notion", en: "Work on one topic" },
  travailIntro: {
    fr: "La méthode change selon ce que tu as déjà répondu. Chaque réponse est corrigée aussitôt, sans chrono.",
    en: "The method depends on your past answers. Each answer is marked at once, with no clock.",
  },
  notion: { fr: "Notion", en: "Topic" },
  methode: { fr: "Méthode", en: "Method" },
  conseillee: { fr: "conseillée", en: "suggested" },
  travailler: { fr: "Travailler cette notion", en: "Work on this topic" },
  exemple: { fr: "Un exemple corrigé", en: "A worked example" },
  aMoi: { fr: "À moi", en: "My turn" },
  cestJuste: { fr: "C'est juste.", en: "Right." },
  pasEncore: { fr: "Pas encore.", en: "Not yet." },
  suivante: { fr: "Continuer", en: "Continue" },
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
  confirmer: { fr: "Effacer toutes tes réponses et tes grades ? C'est définitif.", en: "Erase all your answers and your grades? This cannot be undone." },
  fraicheur: { fr: "Ce qui te reste aujourd'hui", en: "What you still know today" },
  fraicheurIntro: {
    fr: "La fraîcheur estime ta chance de répondre juste maintenant. Elle baisse avec le temps et remonte quand tu révises. C'est une estimation.",
    en: "Freshness estimates your chance of answering right now. It drops over time and comes back when you revise. It is an estimate.",
  },
  rienMesure: { fr: "Rien n'est encore mesuré. « Surprends-moi » donne un premier état.", en: "Nothing is measured yet. \"Surprise me\" gives a first picture." },
  domaine: { fr: "Domaine", en: "Field" },
  fraicheurMot: { fr: "Fraîcheur", en: "Freshness" },
  mesurees: { fr: "Notions mesurées", en: "Notions measured" },
  aMesurer: { fr: "À mesurer : ", en: "Not measured yet: " },
  aRafraichir: { fr: "À rafraîchir d'abord", en: "Refresh first" },
  grades: { fr: "Tes grades", en: "Your grades" },
  gradesIntro: {
    fr: "Une épreuve : vingt questions, seize justes, dans le temps donné. Réussis-la deux jours différents, et le grade est acquis pour de bon.",
    en: "A test: twenty questions, sixteen right, within the time given. Pass it on two different days and the grade is yours for good.",
  },
  sansGrade: { fr: "pas encore de grade", en: "no grade yet" },
  palier: { fr: "Grade visé", en: "Grade aimed at" },
  passerEpreuve: { fr: "Passer l'épreuve", en: "Take the test" },
  auPlus: { fr: "au plus", en: "at most" },
  encoreUnJour: { fr: "réussi une fois. Repasse l'épreuve un autre jour.", en: "passed once. Take the test again on another day." },
  metier: { fr: "Ce grade suit ta compétence indispensable la plus faible.", en: "This grade follows your weakest essential skill." },
  sansEpreuve: { fr: "Pas encore d'épreuve pour : ", en: "No test yet for: " },
  reussie: { fr: "épreuve réussie.", en: "test passed." },
  manquee: { fr: "épreuve manquée.", en: "test failed." },
  ilFaut: { fr: "Il en faut 16. Rien n'est perdu : tu peux recommencer quand tu veux.", en: "You need 16. Nothing is lost: try again whenever you like." },
  acquis: { fr: "Ce grade est acquis pour de bon.", en: "This grade is yours for good." },
  revenir: { fr: "Réussis-la encore un autre jour, et le grade est acquis.", en: "Pass it again on another day and the grade is yours." },
} satisfies Record<string, Record<Lang, string>>;

export const ETATS: Record<Etat, Record<Lang, string>> = {
  fraiche: { fr: "fraîche", en: "fresh" },
  tiede: { fr: "tiède", en: "fading" },
  rafraichir: { fr: "à rafraîchir", en: "to refresh" },
};

export const GRADES: Record<Palier, Record<Lang, string>> = {
  1: { fr: "Apprenti", en: "Apprentice" },
  2: { fr: "Junior", en: "Junior" },
  3: { fr: "Confirmé", en: "Experienced" },
  4: { fr: "Senior", en: "Senior" },
};

export const METHODES: Record<Methode, Record<Lang, string>> = {
  exemple: { fr: "Un exemple, puis à toi", en: "An example, then your turn" },
  questions: { fr: "Des questions", en: "Questions" },
  melange: { fr: "Un mélange avec d'autres notions", en: "Mixed with other topics" },
};

/** Pourquoi cette méthode est conseillée. */
export const RAISONS: Record<Raison, Record<Lang, string>> = {
  "jamais-reussie": { fr: "Tu n'as pas encore réussi cette notion : on part d'un exemple.", en: "You have not got this topic right yet: start from an example." },
  "ratee-deux-fois": { fr: "Ratée deux fois de suite : un exemple aide plus qu'une question de plus.", en: "Missed twice in a row: an example helps more than another question." },
  fragile: { fr: "Déjà réussie, mais encore fragile : la retrouver de mémoire la consolide.", en: "Right before, but still fragile: recalling it makes it last." },
  solide: { fr: "Réussie sur plusieurs jours : la mélanger apprend à la reconnaître.", en: "Right on several days: mixing it teaches you to recognise it." },
};

export const NOMS: Record<SerieId, Record<Lang, string>> = {
  calcul: { fr: "Calcul mental", en: "Mental arithmetic" },
  probabilites: { fr: "Probabilités", en: "Probability" },
  cours: { fr: "Maths d'entretien (quiz des cours)", en: "Interview maths (course quizzes)" },
  python: { fr: "Python", en: "Python" },
  sql: { fr: "SQL", en: "SQL" },
  perso: { fr: "Mes questions d'entretien", en: "My interview questions" },
  cpp: { fr: "C++", en: "C++" },
  taux: { fr: "Produits de taux", en: "Rates products" },
  valorisation: { fr: "Valorisation d'options", en: "Option pricing" },
  risque: { fr: "Mesure du risque", en: "Risk measurement" },
};

export const bouton = "px-4 py-2 rounded text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed";
export const discret = "px-4 py-2 rounded text-sm font-medium bg-slate-200 text-slate-700 hover:bg-slate-300";
