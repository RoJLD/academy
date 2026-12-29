import { blockErrors, videoNames, widgetNames } from "./markdown";
import { hasText } from "./text";
import type {
  CourseManifest, CoursePack, InterviewQuestion, Lab, LessonEntry, Level, QuizFile, Visibility,
} from "./types";

const ID = /^[a-z0-9][a-z0-9-]*$/;
const COG_LEVELS = ["Recall", "Apply", "Analyze"];
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced", "Expert"];
const STATUSES = ["published", "planned"];
const KINDS = ["markdown", "component"];
const TYPES = ["rh", "technique", "cas"];
/** Segments d'URL réservés aux pages de l'Academy, présentes (entraînement, studios) ou futures (parcours,
 *  compétences, tags) : la route `/academy/<cours>` les capturerait si un cours portait ce nom. */
const RESERVED_COURSE_IDS = ["entrainement", "studio", "parcours", "competences", "tags"];

const LEVELS = ["fondamental", "intermediaire", "avance", "expert"] as const;
const TAG_RE = /^[a-z0-9][a-z0-9:._-]*$/;
export { LEVELS, TAG_RE };
export const LAB_PLATFORMS = ["pc", "serveur-ssh", "ssh-edge", "telephone", "physique",
                              "labo-jetable", "worktree", "papier"] as const;
export const LAB_FLAGS = ["lecture", "mute", "destructif", "irreversible", "message", "squelette", "a-verifier"] as const;
export const PUBLIC_LAB_PLATFORMS = ["papier", "labo-jetable", "worktree"] as const;
export const LAB_FLAGS_NEEDING_REF = ["mute", "destructif", "irreversible", "message"] as const;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface Known {
  components: string[];
  widgets: string[];
  /** Vidéos présentes dans public/videos/, sans extension. */
  videos: string[];
  /** Tous les cours chargés, par id, avec leur visibilité. */
  courses: Record<string, Visibility>;
  /** Ids de collection visibles depuis le cours validé. */
  collections: string[];
  /** Référentiel visible, par id. */
  /** Fiches de test manuel citées par les `ref` de lab, par nom. */
  humanTests: Record<string, { skeleton: boolean }>;
  competences: Record<string, { deprecated?: boolean }>;
}

/** Erreurs d'un paquet de cours ; [] s'il est valide. Chaque message nomme le cours et le champ. */
export function validatePack(pack: CoursePack, known: Known): string[] {
  const m = pack.manifest;
  const p = m && typeof m.id === "string" && m.id ? m.id : `(cours ${pack.dir})`;
  if (!m || typeof m !== "object") return [`${p} : course.json absent ou illisible`];
  const e: string[] = [];
  if (!ID.test(String(m.id))) e.push(`${p} : id invalide ${JSON.stringify(m.id)} (minuscules, chiffres, tirets)`);
  if (RESERVED_COURSE_IDS.includes(m.id)) e.push(`${p} : id réservé ${JSON.stringify(m.id)} (route future de l'Academy)`);
  if (pack.dir !== m.id) e.push(`${p} : le dossier content/${pack.dir} doit porter l'id du cours`);
  if (m.format !== 1 && m.format !== 2) e.push(`${p} : format ${JSON.stringify(m.format)} inconnu (attendu 1 ou 2)`);
  if (m.format === 2) e.push(...validateFormat2(p, pack, m, known));
  else if (pack.visibility === "private") {
    e.push(`${p} : un cours privé doit être au format 2 (visibilité, prérequis, compétences)`);
  }
  if (m.lang !== undefined && m.lang !== "fr" && m.lang !== "en") e.push(`${p} : lang ${JSON.stringify(m.lang)} inconnue`);
  if (!hasText(m.title)) e.push(`${p} : title vide`);
  if (!hasText(m.description)) e.push(`${p} : description vide`);

  const cats = Array.isArray(m.categories) ? m.categories : [];
  if (!cats.length) e.push(`${p} : aucune catégorie`);
  const catIds = new Set<string>();
  cats.forEach((c, i) => {
    if (!c || !ID.test(String(c.id))) e.push(`${p} : categories[${i}].id invalide`);
    else if (catIds.has(c.id)) e.push(`${p} : catégorie en double ${c.id}`);
    else catIds.add(c.id);
    if (!hasText(c?.title)) e.push(`${p} : categories[${i}].title vide`);
  });

  const lessons = Array.isArray(m.lessons) ? m.lessons : [];
  if (!lessons.length) e.push(`${p} : aucune leçon`);
  const lessonIds = new Set<string>();
  lessons.forEach((l, i) => e.push(...validateLesson(p, l, i, catIds, lessonIds, pack, known)));

  for (const [lessonId, quiz] of Object.entries(pack.quizzes)) {
    if (!lessonIds.has(lessonId)) e.push(`${p} : quiz/${lessonId}.json ne correspond à aucune leçon`);
    e.push(...validateQuiz(`${p} : quiz/${lessonId}.json`, quiz));
  }
  for (const lessonId of Object.keys(pack.lessonBodies)) {
    if (!lessonIds.has(lessonId)) e.push(`${p} : lessons/${lessonId}.*.md ne correspond à aucune leçon`);
  }
  if (pack.interview !== undefined) e.push(...validateInterview(p, pack.interview));
  return e;
}

function validateLesson(p: string, l: LessonEntry, i: number, catIds: Set<string>, ids: Set<string>,
                        pack: CoursePack, known: Known): string[] {
  const e: string[] = [];
  if (!l || !ID.test(String(l.id))) {
    e.push(`${p} : lessons[${i}].id invalide`);
    return e;
  }
  const where = `${p} : lessons[${l.id}]`;
  if (ids.has(l.id)) e.push(`${p} : leçon en double ${l.id}`);
  ids.add(l.id);
  const kind = l.kind ?? "markdown";
  if (!catIds.has(l.category)) e.push(`${where} : catégorie inconnue ${JSON.stringify(l.category)}`);
  if (!Number.isInteger(l.order) || l.order < 1) e.push(`${where} : order entier ≥ 1 attendu`);
  if (!Number.isInteger(l.minutes) || l.minutes < 1) e.push(`${where} : minutes entier ≥ 1 attendu`);
  if (!DIFFICULTIES.includes(l.difficulty)) e.push(`${where} : difficulty ${JSON.stringify(l.difficulty)} inconnue`);
  if (!STATUSES.includes(l.status)) e.push(`${where} : status ${JSON.stringify(l.status)} inconnu`);
  if (!KINDS.includes(kind)) e.push(`${where} : kind ${JSON.stringify(l.kind)} inconnu`);
  if (!hasText(l.title)) e.push(`${where} : title vide`);
  if (!hasText(l.summary)) e.push(`${where} : summary vide`);
  if (kind === "component" && !known.components.includes(String(l.component))) {
    e.push(`${where} : composant inconnu ${JSON.stringify(l.component)} (registre COMPONENT_LESSONS)`);
  }
  if (kind === "markdown") {
    const bodies = pack.lessonBodies[l.id] ?? {};
    for (const lang of ["fr", "en"] as const) {
      const t = bodies[lang];
      if (typeof t === "string" && !t.trim()) e.push(`${where} : lessons/${l.id}.${lang}.md vide`);
    }
    const texts = [bodies.fr, bodies.en].filter((t): t is string => typeof t === "string" && t.trim().length > 0);
    if (l.status === "published" && !texts.length) e.push(`${where} : aucun corps lessons/${l.id}.fr.md ni .en.md`);
    for (const t of texts) {
      for (const name of widgetNames(t)) {
        if (!known.widgets.includes(name)) e.push(`${where} : widget inconnu ${name} (registre WIDGETS)`);
      }
      for (const x of blockErrors(t)) e.push(`${where} : ${x}`);
      for (const name of videoNames(t)) {
        if (!known.videos.includes(name)) e.push(`${where} : vidéo introuvable, public/videos/${name}.mp4 et .jpg`);
      }
    }
  }
  return e;
}

function validateQuiz(where: string, q: QuizFile): string[] {
  const e: string[] = [];
  if (!q || !Array.isArray(q.flashcards) || !Array.isArray(q.questions)) {
    return [`${where} : {flashcards: [...], questions: [...]} attendu`];
  }
  q.flashcards.forEach((f, i) => {
    if (!COG_LEVELS.includes(f?.level)) e.push(`${where} : flashcards[${i}].level inconnu`);
    if (!hasText(f?.front) || !hasText(f?.back)) e.push(`${where} : flashcards[${i}] recto ou verso vide`);
  });
  q.questions.forEach((x, i) => {
    if (!COG_LEVELS.includes(x?.level)) e.push(`${where} : questions[${i}].level inconnu`);
    if (!hasText(x?.prompt)) e.push(`${where} : questions[${i}].prompt vide`);
    const opts = Array.isArray(x?.options) ? x.options : [];
    if (opts.length < 2 || !opts.every((o) => hasText(o))) e.push(`${where} : questions[${i}].options : au moins 2 textes non vides`);
    if (!Number.isInteger(x?.correct) || x.correct < 0 || x.correct >= opts.length) {
      e.push(`${where} : questions[${i}].correct hors des options`);
    }
    if (!hasText(x?.concept)) e.push(`${where} : questions[${i}].concept vide`);
    if (!hasText(x?.explanation)) e.push(`${where} : questions[${i}].explanation vide`);
  });
  return e;
}

function validateInterview(p: string, list: InterviewQuestion[]): string[] {
  if (!Array.isArray(list)) return [`${p} : interview.json : liste attendue`];
  const e: string[] = [];
  const ids = new Set<string>();
  list.forEach((q, i) => {
    const where = `${p} : interview[${q && q.id ? q.id : i}]`;
    if (!q || !ID.test(String(q.id))) e.push(`${p} : interview[${i}].id invalide`);
    else if (ids.has(q.id)) e.push(`${p} : question en double ${q.id}`);
    else ids.add(q.id);
    if (!TYPES.includes(q?.type)) e.push(`${where} : type ${JSON.stringify(q?.type)} inconnu (rh, technique, cas)`);
    for (const champ of ["theme", "prompt", "structure"] as const) {
      if (!hasText(q?.[champ])) e.push(`${where} : ${champ} vide`);
    }
    if (!Array.isArray(q?.evaluates) || !q.evaluates.length || !q.evaluates.every((x) => hasText(x))) {
      e.push(`${where} : evaluates : au moins un texte non vide`);
    }
    if (!Array.isArray(q?.pitfalls) || !q.pitfalls.every((x) => hasText(x))) e.push(`${where} : pitfalls : textes non vides`);
    if (q?.model_answer !== undefined) {
      if (q.type !== "technique") e.push(`${where} : model_answer réservé aux questions techniques`);
      else if (!hasText(q.model_answer)) e.push(`${where} : model_answer vide`);
    }
    if (!COG_LEVELS.includes(q?.level)) e.push(`${where} : level inconnu`);
  });
  return e;
}

/** Champs propres au format 2 (hors règles croisées entre cours : tâche 2). */
function validateFormat2(p: string, pack: CoursePack, m: CourseManifest, known: Known): string[] {
  const e: string[] = [];
  if (m.visibility !== "public" && m.visibility !== "private") {
    e.push(`${p} : visibility ${JSON.stringify(m.visibility)} inconnue (public ou private)`);
  } else if (m.visibility !== pack.visibility) {
    e.push(`${p} : visibility ${m.visibility} ne correspond pas à sa racine (${pack.visibility})`);
  }
  if (!LEVELS.includes(m.level as Level)) {
    e.push(`${p} : level ${JSON.stringify(m.level)} inconnu (${LEVELS.join(", ")})`);
  }
  if (typeof m.collection !== "string" || !m.collection) e.push(`${p} : collection obligatoire`);
  else if (!known.collections.includes(m.collection)) {
    e.push(`${p} : collection inconnue ${JSON.stringify(m.collection)}`);
  }
  const tags = m.tags ?? [];
  if (!Array.isArray(tags)) e.push(`${p} : tags : liste attendue`);
  else {
    tags.forEach((t, i) => { if (typeof t !== "string" || !TAG_RE.test(t)) e.push(`${p} : tags[${i}] invalide ${JSON.stringify(t)}`); });
    if (new Set(tags).size !== tags.length) e.push(`${p} : tags en doublon`);
  }
  if (pack.visibility === "public" && m.sources !== undefined) {
    e.push(`${p} : sources interdites dans un cours public (elles nomment l'intérieur du dépôt)`);
  }
  if (m.sources !== undefined && (!Array.isArray(m.sources) || !m.sources.every((s) => typeof s === "string" && s.trim()))) {
    e.push(`${p} : sources : liste de chemins non vides attendue`);
  }
  if (pack.visibility === "private") {
    for (const l of m.lessons ?? []) {
      if ((l?.kind ?? "markdown") === "component") {
        e.push(`${p} : lessons[${l.id}] : un composant est du code du bundle public — interdit dans un cours privé`);
      }
    }
  }
  const aujourdhui = new Date().toISOString().slice(0, 10);
  for (const l of m.lessons ?? []) {
    const ou = `${p} : lessons[${l?.id}]`;
    if (l?.measured_at !== undefined) {
      if (typeof l.measured_at !== "string" || !DATE_RE.test(l.measured_at)) {
        e.push(`${ou} : measured_at ${JSON.stringify(l.measured_at)} : date AAAA-MM-JJ attendue`);
      } else if (l.measured_at > aujourdhui) {
        e.push(`${ou} : measured_at ${l.measured_at} est dans le futur`);
      }
    }
    for (const [i, lab] of (l?.labs ?? []).entries()) {
      e.push(...validateLab(`${ou}.labs[${i}]`, lab, pack.visibility, known));
    }
  }
  for (const [lessonId, quiz] of Object.entries(pack.quizzes)) {
    (quiz?.questions ?? []).forEach((q, i) => {
      if (q?.competence !== undefined && known.competences[q.competence] === undefined) {
        e.push(`${p} : quiz/${lessonId}.json : questions[${i}] : compétence inconnue ${JSON.stringify(q.competence)}`);
      }
    });
  }
  e.push(...validatePrerequisites(p, pack, m, known));
  e.push(...validateCompetences(p, m, known));
  return e;
}

function validatePrerequisites(p: string, pack: CoursePack, m: CourseManifest, known: Known): string[] {
  const e: string[] = [];
  const pre = m.prerequisites ?? { blocking: [], recommended: [] };
  for (const champ of ["blocking", "recommended"] as const) {
    const list = pre[champ];
    if (!Array.isArray(list)) { e.push(`${p} : prerequisites.${champ} : liste attendue`); continue; }
    if (new Set(list).size !== list.length) e.push(`${p} : prerequisites.${champ} : doublon`);
    for (const id of list) {
      if (id === m.id) { e.push(`${p} : prerequisites.${champ} : un cours ne peut pas être son prérequis à lui-même`); continue; }
      const vis = known.courses[id];
      if (vis === undefined) { e.push(`${p} : prerequisites.${champ} : prérequis inconnu ${JSON.stringify(id)}`); continue; }
      if (pack.visibility === "public" && vis === "private") {
        e.push(`${p} : prerequisites.${champ} : un cours public ne peut pas citer le cours privé ${JSON.stringify(id)}`);
      }
    }
  }
  const deux = (pre.blocking ?? []).filter((id) => (pre.recommended ?? []).includes(id));
  if (deux.length) e.push(`${p} : prérequis à la fois bloquants et recommandés : ${deux.join(", ")}`);
  return e;
}

function validateCompetences(p: string, m: CourseManifest, known: Known): string[] {
  const e: string[] = [];
  const c = m.competences ?? { targets: [], assesses: [] };
  for (const champ of ["targets", "assesses"] as const) {
    if (!Array.isArray(c[champ])) { e.push(`${p} : competences.${champ} : liste attendue`); continue; }
    if (new Set(c[champ]).size !== c[champ].length) e.push(`${p} : competences.${champ} : doublon`);
    for (const id of c[champ]) {
      const ref = known.competences[id];
      if (ref === undefined) { e.push(`${p} : competences.${champ} : compétence inconnue ${JSON.stringify(id)}`); continue; }
      if (champ === "targets" && ref.deprecated) {
        e.push(`${p} : competences.targets : compétence dépréciée ${JSON.stringify(id)} — une nouvelle cible ne l'utilise pas`);
      }
    }
  }
  if ((c.targets ?? []).length > 3) e.push(`${p} : competences.targets : au plus 3 compétences visées`);
  if (!(c.targets ?? []).length && !(c.assesses ?? []).length) {
    e.push(`${p} : competences : au moins une compétence visée ou évaluée`);
  }
  return e;
}

/** Cycles du graphe des prérequis BLOQUANTS. Chaque cycle est rendu une fois, ids triés. */
export function blockingCycles(courses: Record<string, string[]>): string[][] {
  const etat = new Map<string, 0 | 1 | 2>();  // 0 inconnu, 1 en cours, 2 fini
  const pile: string[] = [];
  const vus = new Set<string>();
  const cycles: string[][] = [];
  const visite = (id: string): void => {
    if (etat.get(id) === 2) return;
    if (etat.get(id) === 1) {
      const cycle = pile.slice(pile.indexOf(id)).sort();
      const cle = cycle.join(">");
      if (!vus.has(cle)) { vus.add(cle); cycles.push(cycle); }
      return;
    }
    etat.set(id, 1);
    pile.push(id);
    for (const suivant of courses[id] ?? []) if (suivant in courses || suivant === id) visite(suivant);
    pile.pop();
    etat.set(id, 2);
  };
  for (const id of Object.keys(courses).sort()) visite(id);
  return cycles;
}

function validateLab(ou: string, lab: Lab, visibility: Visibility, known: Known): string[] {
  const e: string[] = [];
  if (!lab || typeof lab !== "object") return [`${ou} : objet attendu`];
  if (!hasText(lab.title)) e.push(`${ou} : title vide`);
  if (!LAB_PLATFORMS.includes(lab.platform)) {
    e.push(`${ou} : platform ${JSON.stringify(lab.platform)} inconnue (${LAB_PLATFORMS.join(", ")})`);
  } else if (visibility === "public" && !PUBLIC_LAB_PLATFORMS.includes(lab.platform as (typeof PUBLIC_LAB_PLATFORMS)[number])) {
    e.push(`${ou} : plateforme ${lab.platform} réservée aux cours privés (public : ${PUBLIC_LAB_PLATFORMS.join(", ")})`);
  }
  const flags = Array.isArray(lab.flags) ? lab.flags : [];
  if (!flags.length) e.push(`${ou} : au moins un drapeau (${LAB_FLAGS.join(", ")})`);
  for (const f of flags) if (!LAB_FLAGS.includes(f)) e.push(`${ou} : flags : drapeau inconnu ${JSON.stringify(f)}`);
  if (new Set(flags).size !== flags.length) e.push(`${ou} : flags en doublon`);
  if (visibility === "public") {
    const risques = flags.filter((f) => f !== "lecture");
    if (risques.length) e.push(`${ou} : drapeau ${risques.join(", ")} réservé aux cours privés`);
    if (lab.ref !== undefined) e.push(`${ou} : ref interdit dans un cours public (il nomme un human-test interne)`);
  }
  const exigeRef = flags.some((f) => LAB_FLAGS_NEEDING_REF.includes(f as (typeof LAB_FLAGS_NEEDING_REF)[number]));
  if (exigeRef && lab.ref === undefined) {
    e.push(`${ou} : ref obligatoire : un lab ${flags.join("/")} renvoie à son human-test`);
  }
  if (lab.ref !== undefined) {
    const ht = known.humanTests[lab.ref];
    if (ht === undefined) e.push(`${ou} : human-test inconnu ${JSON.stringify(lab.ref)}`);
    else if (ht.skeleton && !flags.includes("squelette")) {
      e.push(`${ou} : ${lab.ref} est encore un squelette — le drapeau squelette est obligatoire`);
    } else if (!ht.skeleton && flags.includes("squelette")) {
      e.push(`${ou} : ${lab.ref} n'est plus un squelette — retirer le drapeau squelette`);
    }
  }
  return e;
}
