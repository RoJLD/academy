import { describe, expect, it } from "vitest";
import type { CoursePack, Lab, LabPlatform, LabFlag } from "./types";
import { blockingCycles, validatePack, type Known } from "./validate";

const KNOWN: Known = {
  components: ["demo/intro"],
  widgets: ["Trellis"],
  videos: [],
  courses: { demo: "public", "demo-prive": "private", socle: "public" },
  collections: ["base-col"],
  humanTests: { "ht-ok": { skeleton: false }, "ht-squelette": { skeleton: true } },
  competences: { "ely.topologie.situer": {}, "qf.proba.conditionnelle": {}, "ely.vieux.retire": { deprecated: true } },
};

function pack(): CoursePack {
  return {
    dir: "demo",
    visibility: "public",
    manifest: {
      id: "demo", format: 1, lang: "en",
      title: { fr: "Démo", en: "Demo" }, description: "A demo course",
      categories: [{ id: "base", title: "Basics" }],
      lessons: [
        { id: "intro", category: "base", order: 1, minutes: 5, difficulty: "Beginner", status: "published",
          title: "Intro", summary: "First", kind: "component", component: "demo/intro" },
        { id: "notes", category: "base", order: 2, minutes: 8, difficulty: "Intermediate", status: "published",
          title: "Notes", summary: "Second", kind: "markdown" },
      ],
    },
    lessonBodies: { notes: { en: "Text\n::widget[Trellis]\n" } },
    quizzes: {
      notes: {
        flashcards: [{ level: "Recall", front: "F", back: "B" }],
        questions: [{ level: "Apply", prompt: "P", options: ["a", "b"], correct: 1, concept: "c", explanation: "e" }],
      },
    },
    interview: [
      { id: "q1", type: "technique", theme: "t", prompt: "p", evaluates: ["x"], structure: "s",
        pitfalls: ["y"], model_answer: "m", level: "Apply" },
    ],
  };
}

const errs = (mutate: (p: CoursePack) => void) => {
  const p = pack();
  mutate(p);
  return validatePack(p, KNOWN);
};
const has = (list: string[], fragment: string) => list.some((m) => m.includes(fragment));

describe("validatePack", () => {
  it("un paquet correct ne rend aucune erreur", () => {
    expect(validatePack(pack(), KNOWN)).toEqual([]);
  });
  it("une leçon sans kind est une leçon markdown", () => {
    expect(errs((p) => { delete p.manifest.lessons[1].kind; })).toEqual([]);
    expect(has(errs((p) => { delete p.manifest.lessons[1].kind; p.lessonBodies = {}; }), "aucun corps")).toBe(true);
  });
  it("le dossier doit porter l'id du cours", () => {
    expect(has(errs((p) => { p.dir = "autre"; }), "dossier")).toBe(true);
  });
  it("les ids réservés aux futures routes de l'Academy sont refusés", () => {
    for (const id of ["parcours", "competences", "tags", "studio"]) {
      expect(has(errs((p) => { p.dir = id; p.manifest.id = id; }), `id réservé "${id}"`)).toBe(true);
    }
    expect(errs((p) => { p.dir = "parcours-quant"; p.manifest.id = "parcours-quant"; })).toEqual([]);
  });
  it("id, format et textes du cours", () => {
    expect(has(errs((p) => { p.manifest.id = "Demo X"; }), "id invalide")).toBe(true);
    expect(has(errs((p) => { (p.manifest as { format: number }).format = 3; }), "format")).toBe(true);
    expect(has(errs((p) => { p.manifest.title = ""; }), "title vide")).toBe(true);
  });
  it("catégories : doublon et titre vide", () => {
    expect(has(errs((p) => { p.manifest.categories.push({ id: "base", title: "x" }); }), "catégorie en double")).toBe(true);
    expect(has(errs((p) => { p.manifest.categories[0].title = " "; }), "categories[0].title vide")).toBe(true);
  });
  it("leçons : catégorie inconnue, doublon, difficulté, kind, composant inconnu", () => {
    expect(has(errs((p) => { p.manifest.lessons[0].category = "zzz"; }), "catégorie inconnue")).toBe(true);
    expect(has(errs((p) => { p.manifest.lessons[1].id = "intro"; }), "leçon en double")).toBe(true);
    expect(has(errs((p) => { (p.manifest.lessons[0] as { difficulty: string }).difficulty = "Hard"; }), "difficulty")).toBe(true);
    expect(has(errs((p) => { (p.manifest.lessons[0] as { kind: string }).kind = "video"; }), "kind")).toBe(true);
    expect(has(errs((p) => { p.manifest.lessons[0].component = "demo/absent"; }), "composant inconnu")).toBe(true);
  });
  it("un fichier de corps vide ou blanc est signalé", () => {
    const e = errs((p) => { p.lessonBodies = { notes: { en: "Text", fr: "\n" } }; });
    expect(e).toEqual(["demo : lessons[notes] : lessons/notes.fr.md vide"]);
    expect(has(errs((p) => { p.lessonBodies = { notes: { en: "" } }; }), "lessons/notes.en.md vide")).toBe(true);
  });
  it("leçon markdown publiée sans corps, widget inconnu", () => {
    expect(has(errs((p) => { p.lessonBodies = {}; }), "aucun corps")).toBe(true);
    expect(has(errs((p) => { p.lessonBodies.notes = { en: "::widget[Absent]" }; }), "widget inconnu")).toBe(true);
    expect(has(errs((p) => { p.lessonBodies.notes = { en: "```python tests\nx\n```" }; }), "hors d'un exercice")).toBe(true);
    expect(has(errs((p) => { p.lessonBodies.notes = { en: "```video absente\nT\nTexte\n```" }; }), "vidéo introuvable")).toBe(true);
  });
  it("fichiers orphelins de quiz ou de leçon", () => {
    expect(has(errs((p) => { p.quizzes.zzz = p.quizzes.notes; }), "quiz/zzz.json")).toBe(true);
    expect(has(errs((p) => { p.lessonBodies.zzz = { fr: "x" }; }), "lessons/zzz")).toBe(true);
  });
  it("quiz : bonne réponse hors bornes, trop peu d'options, niveau inconnu", () => {
    expect(has(errs((p) => { p.quizzes.notes.questions[0].correct = 2; }), "correct")).toBe(true);
    expect(has(errs((p) => { p.quizzes.notes.questions[0].options = ["a"]; }), "options")).toBe(true);
    expect(has(errs((p) => { (p.quizzes.notes.flashcards[0] as { level: string }).level = "Expert"; }), "level")).toBe(true);
  });
  it("questions d'entretien : réponse modèle hors technique, evaluates vide, doublon, type inconnu", () => {
    expect(has(errs((p) => { p.interview![0].type = "rh"; }), "model_answer")).toBe(true);
    expect(has(errs((p) => { p.interview![0].evaluates = []; }), "evaluates")).toBe(true);
    expect(has(errs((p) => { p.interview!.push({ ...p.interview![0] }); }), "question en double")).toBe(true);
    expect(has(errs((p) => { (p.interview![0] as { type: string }).type = "fun"; }), "type")).toBe(true);
  });
});


function pack2(): CoursePack {
  const p = pack();
  p.visibility = "public";
  p.manifest = {
    ...p.manifest, format: 2, visibility: "public", level: "fondamental", collection: "base-col",
    prerequisites: { blocking: [], recommended: ["socle"] },
    competences: { targets: ["ely.topologie.situer"], assesses: [] },
    tags: ["carte", "cap:p1"],
  };
  return p;
}
const errs2 = (mutate: (p: CoursePack) => void) => { const p = pack2(); mutate(p); return validatePack(p, KNOWN); };

describe("format 2 — champs du cours", () => {
  it("un cours format 2 complet ne rend aucune erreur", () => {
    expect(validatePack(pack2(), KNOWN)).toEqual([]);
  });
  it("un cours format 1 reste valide et public", () => {
    expect(validatePack(pack(), KNOWN)).toEqual([]);
  });
  it("format inconnu refusé", () => {
    expect(has(errs2((p) => { (p.manifest as { format: number }).format = 3; }), "format")).toBe(true);
  });
  it("visibility obligatoire au format 2 et accordée à la racine", () => {
    expect(has(errs2((p) => { delete p.manifest.visibility; }), "visibility")).toBe(true);
    expect(has(errs2((p) => { p.manifest.visibility = "private"; }), "racine")).toBe(true);
    expect(has(errs2((p) => { p.visibility = "private"; }), "racine")).toBe(true);
  });
  it("un cours format 1 sous la racine privée est refusé", () => {
    expect(has(errs2((p) => { p.manifest.format = 1; p.visibility = "private"; delete p.manifest.visibility; }),
               "format 2")).toBe(true);
  });
  it("level obligatoire et fermé", () => {
    expect(has(errs2((p) => { delete p.manifest.level; }), "level")).toBe(true);
    expect(has(errs2((p) => { (p.manifest as { level: string }).level = "intermédiaire"; }), "level")).toBe(true);
  });
  it("collection obligatoire et connue", () => {
    expect(has(errs2((p) => { delete p.manifest.collection; }), "collection")).toBe(true);
    expect(has(errs2((p) => { p.manifest.collection = "inconnue"; }), "collection inconnue")).toBe(true);
  });
  it("tags : forme, doublon", () => {
    expect(has(errs2((p) => { p.manifest.tags = ["Carte"]; }), "tag")).toBe(true);
    expect(has(errs2((p) => { p.manifest.tags = ["carte", "carte"]; }), "doublon")).toBe(true);
  });
  it("sources refusées dans un cours public, admises dans un privé", () => {
    expect(has(errs2((p) => { p.manifest.sources = ["docs/x.md"]; }), "sources")).toBe(true);
    const prive = pack2();
    prive.visibility = "private";
    prive.manifest.visibility = "private";
    prive.manifest.sources = ["docs/governance/x.md"];
    prive.manifest.lessons = prive.manifest.lessons.filter((l) => (l.kind ?? "markdown") === "markdown");
    expect(validatePack(prive, KNOWN)).toEqual([]);
  });
  it("une leçon composant est refusée dans un cours privé", () => {
    const prive = pack2();
    prive.visibility = "private";
    prive.manifest.visibility = "private";
    expect(has(validatePack(prive, KNOWN), "composant")).toBe(true);
  });
  it("difficulty Expert admise", () => {
    expect(errs2((p) => { p.manifest.lessons[1].difficulty = "Expert"; })).toEqual([]);
  });
});

describe("format 2 — prérequis et compétences", () => {
  it("prérequis : cours inconnu, soi-même, doublon", () => {
    expect(has(errs2((p) => { p.manifest.prerequisites = { blocking: ["absent"], recommended: [] }; }), "prérequis inconnu")).toBe(true);
    expect(has(errs2((p) => { p.manifest.prerequisites = { blocking: ["demo"], recommended: [] }; }), "lui-même")).toBe(true);
    expect(has(errs2((p) => { p.manifest.prerequisites = { blocking: ["socle", "socle"], recommended: [] }; }), "doublon")).toBe(true);
    expect(has(errs2((p) => { p.manifest.prerequisites = { blocking: ["socle"], recommended: ["socle"] }; }), "à la fois")).toBe(true);
  });
  it("un cours public ne cite que des cours publics", () => {
    expect(has(errs2((p) => { p.manifest.prerequisites = { blocking: ["demo-prive"], recommended: [] }; }), "privé")).toBe(true);
  });
  it("un cours privé peut citer un cours public", () => {
    const prive = pack2();
    prive.visibility = "private"; prive.manifest.visibility = "private";
    prive.manifest.lessons = prive.manifest.lessons.filter((l) => (l.kind ?? "markdown") === "markdown");
    prive.manifest.prerequisites = { blocking: ["socle"], recommended: [] };
    expect(validatePack(prive, KNOWN)).toEqual([]);
  });
  it("compétences : au moins une cible ou une évaluation, au plus 3 cibles", () => {
    expect(has(errs2((p) => { p.manifest.competences = { targets: [], assesses: [] }; }), "au moins une")).toBe(true);
    expect(has(errs2((p) => { p.manifest.competences = { targets: ["a.b.c", "d.e.f", "g.h.i", "j.k.l"], assesses: [] }; }), "au plus 3")).toBe(true);
  });
  it("compétence inconnue ou dépréciée en cible", () => {
    expect(has(errs2((p) => { p.manifest.competences = { targets: ["ely.inconnue.faire"], assesses: [] }; }), "compétence inconnue")).toBe(true);
    expect(has(errs2((p) => { p.manifest.competences = { targets: ["ely.vieux.retire"], assesses: [] }; }), "dépréciée")).toBe(true);
  });
  it("une compétence dépréciée reste admise en évaluation", () => {
    expect(errs2((p) => { p.manifest.competences = { targets: ["ely.topologie.situer"], assesses: ["ely.vieux.retire"] }; })).toEqual([]);
  });
});

describe("blockingCycles", () => {
  it("aucun cycle sur un graphe en arbre", () => {
    expect(blockingCycles({ a: [], b: ["a"], c: ["b"] })).toEqual([]);
  });
  it("trouve un cycle et le cite", () => {
    const cycles = blockingCycles({ a: ["c"], b: ["a"], c: ["b"] });
    expect(cycles).toHaveLength(1);
    expect(cycles[0].sort()).toEqual(["a", "b", "c"]);
  });
  it("trouve une boucle sur soi-même", () => {
    expect(blockingCycles({ a: ["a"] })).toEqual([["a"]]);
  });
});

describe("format 2 — labs, date de mesure, compétence de question", () => {
  const lab = (over: Partial<Lab> = {}): Lab => ({ title: "Lire l'état", platform: "papier", flags: ["lecture"], ...over });
  const avecLab = (l: Lab, prive = false) => {
    const p = pack2();
    if (prive) {
      p.visibility = "private"; p.manifest.visibility = "private";
      p.manifest.lessons = p.manifest.lessons.filter((x) => (x.kind ?? "markdown") === "markdown");
    }
    p.manifest.lessons[p.manifest.lessons.length - 1].labs = [l];
    return validatePack(p, KNOWN);
  };

  it("un lab de lecture sur papier passe, public comme privé", () => {
    expect(avecLab(lab())).toEqual([]);
    expect(avecLab(lab(), true)).toEqual([]);
  });
  it("plateforme et drapeau fermés", () => {
    expect(has(avecLab(lab({ platform: "cloud" as LabPlatform })), "platform")).toBe(true);
    expect(has(avecLab(lab({ flags: ["dangereux" as LabFlag] })), "flags")).toBe(true);
    expect(has(avecLab(lab({ flags: [] })), "au moins un drapeau")).toBe(true);
  });
  it("un drapeau qui mute exige un ref de human-test", () => {
    expect(has(avecLab(lab({ platform: "pc", flags: ["mute"] }), true), "ref")).toBe(true);
    expect(avecLab(lab({ platform: "pc", flags: ["mute"], ref: "ht-ok" }), true)).toEqual([]);
  });
  it("un ref vers un human-test absent est refusé", () => {
    expect(has(avecLab(lab({ platform: "pc", flags: ["mute"], ref: "absent" }), true), "human-test inconnu")).toBe(true);
  });
  it("le drapeau squelette suit l'état réel du human-test", () => {
    expect(has(avecLab(lab({ platform: "pc", flags: ["mute"], ref: "ht-squelette" }), true), "squelette")).toBe(true);
    expect(avecLab(lab({ platform: "pc", flags: ["mute", "squelette"], ref: "ht-squelette" }), true)).toEqual([]);
    expect(has(avecLab(lab({ platform: "pc", flags: ["mute", "squelette"], ref: "ht-ok" }), true), "plus un squelette")).toBe(true);
  });
  it("un cours public n'a que des labs sans risque et sans ref", () => {
    expect(has(avecLab(lab({ platform: "pc" })), "plateforme")).toBe(true);
    expect(has(avecLab(lab({ flags: ["mute"], ref: "ht-ok" })), "drapeau")).toBe(true);
    expect(has(avecLab(lab({ ref: "ht-ok" })), "ref")).toBe(true);
    for (const platform of ["papier", "labo-jetable", "worktree"] as LabPlatform[]) {
      expect(avecLab(lab({ platform }))).toEqual([]);
    }
  });
  it("measured_at : forme de date, jamais dans le futur", () => {
    const avecDate = (d: string) => errs2((p) => { p.manifest.lessons[1].measured_at = d; });
    expect(avecDate("2026-10-14")).toEqual([]);
    expect(has(avecDate("14/10/2026"), "measured_at")).toBe(true);
    expect(has(avecDate("2126-01-01"), "futur")).toBe(true);
  });
  it("une question peut porter une compétence connue", () => {
    expect(errs2((p) => { p.quizzes.notes.questions[0].competence = "qf.proba.conditionnelle"; })).toEqual([]);
    expect(has(errs2((p) => { p.quizzes.notes.questions[0].competence = "ely.inconnue.faire"; }), "compétence inconnue")).toBe(true);
  });
});
