#!/usr/bin/env node
/** Choisir, cours par cours, ce qui est partagé.
 *
 * L'original vit dans `content-private/` ; partager en écrit une copie dans `content/`. Un nouveau cours
 * est privé. Sans `--apply`, rien n'est écrit. Avec, les cours sont validés juste après, et tout est remis
 * en place si la validation échoue. Aucune commande ne pousse ni ne publie.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { versionPartagee } from "../src/content/partage.ts";
import { porteRefus } from "../src/content/porte.ts";
import { refusTexte } from "./check-public.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ID = /^[a-z0-9][a-z0-9-]*$/;
const ADMIS = /^(?:course\.json|interview\.json|lessons\/[^/]+\.(?:fr|en)\.md|quiz\/[^/]+\.json)$/;
const CATALOGUES = ["_collections.json", "_competences.json"];

export class Refus extends Error {}

const enJson = (v) => `${JSON.stringify(v, null, 2)}\n`;
const lireJson = (chemin, defaut) => {
  if (!existsSync(chemin)) {
    if (defaut !== undefined) return defaut;
    throw new Refus(`${chemin} : absent`);
  }
  try { return JSON.parse(readFileSync(chemin, "utf-8")); } catch { throw new Refus(`${chemin} : JSON illisible`); }
};

/** Les fichiers d'un cours, `{chemin relatif: texte}`, fins de ligne unifiées. */
function lireCours(dir) {
  const out = {};
  const visite = (rel) => {
    for (const nom of readdirSync(join(dir, rel)).sort()) {
      const r = rel ? `${rel}/${nom}` : nom;
      const st = lstatSync(join(dir, r));
      if (st.isSymbolicLink()) throw new Refus(`${r} : un lien n'a pas sa place dans un cours`);
      if (st.isDirectory()) { visite(r); continue; }
      if (!ADMIS.test(r)) throw new Refus(`${r} : fichier inattendu dans un cours`);
      out[r] = readFileSync(join(dir, r), "utf-8").replace(/\r\n/g, "\n");
    }
  };
  visite("");
  return out;
}

const manifeste = (fichiers, id) => {
  let m;
  try { m = JSON.parse(fichiers["course.json"]); } catch { throw new Refus(`${id} : course.json absent ou illisible`); }
  if (m?.id !== id) throw new Refus(`${id} : course.json porte l'id ${JSON.stringify(m?.id)}`);
  return m;
};
const copiePublique = (fichiers, id) => ({ ...fichiers, "course.json": enJson(versionPartagee(manifeste(fichiers, id))) });
/** Le JSON est comparé par son sens, pas par sa mise en forme. */
const empreinte = (fichiers) => createHash("sha256").update(JSON.stringify(Object.keys(fichiers).sort()
  .map((f) => [f, f.endsWith(".json") ? JSON.stringify(JSON.parse(fichiers[f])) : fichiers[f]]))).digest("hex");

export function atelier({ root = ROOT, valider = validerCours, aujourdhui = new Date().toISOString().slice(0, 10) } = {}) {
  const prive = join(root, "content-private");
  const pub = join(root, "content");
  if (!existsSync(prive)) throw new Refus("content-private/ absent : clone d'abord ton dépôt de cours privés (voir README.md)");
  const registre = join(prive, "_partages.json");
  const partages = () => lireJson(registre, {});
  const verifierId = (id) => { if (!ID.test(id ?? "")) throw new Refus(`identifiant de cours invalide : ${JSON.stringify(id)}`); };
  const cours = (base) => (existsSync(base) ? readdirSync(base, { withFileTypes: true }) : [])
    .filter((e) => e.isDirectory() && ID.test(e.name)).map((e) => e.name).sort();
  const lire = (base, id) => (existsSync(join(base, id)) ? lireCours(join(base, id)) : null);

  function etat(id) {
    const original = lire(prive, id);
    const copie = lire(pub, id);
    const inscrit = Object.hasOwn(partages(), id) ? partages()[id] : null;
    if (!original) return copie ? "public, sans original dans tes données" : "inconnu";
    if (!copie) return inscrit ? "inscrit comme partagé, mais sa copie manque" : "privé";
    if (!inscrit) return "deux versions sans lien";
    if (empreinte(copie) === empreinte(copiePublique(original, id))) return "partagé";
    if (empreinte(copie) !== inscrit.empreinte) return "copie publique modifiée ailleurs";
    return "partagé, original modifié depuis";
  }

  /** Écrit `{chemin: texte | null}` (null supprime), valide, et remet tout en place au premier échec. */
  function ecrire(changements) {
    const sauvegarde = mkdtempSync(join(tmpdir(), "academy-cours-"));
    const touches = Object.keys(changements);
    try {
      touches.forEach((c, i) => { if (existsSync(c)) cpSync(c, join(sauvegarde, String(i)), { recursive: true }); });
      try {
        // Les suppressions d'abord : un dossier remplacé est vidé avant d'être réécrit.
        for (const c of touches) if (changements[c] === null || typeof changements[c] === "object") rmSync(c, { recursive: true, force: true });
        for (const c of touches) {
          const v = changements[c];
          for (const [f, t] of v === null ? [] : typeof v === "string" ? [[c, v]] : Object.entries(v).map(([r, x]) => [join(c, r), x])) {
            mkdirSync(dirname(f), { recursive: true });
            writeFileSync(f, t);
          }
        }
        valider(root);
      } catch (e) {
        touches.forEach((c, i) => {
          rmSync(c, { recursive: true, force: true });
          if (existsSync(join(sauvegarde, String(i)))) cpSync(join(sauvegarde, String(i)), c, { recursive: true });
        });
        throw new Refus(`validation refusée, tout est remis en place :\n${e.message}`);
      }
    } finally {
      rmSync(sauvegarde, { recursive: true, force: true });
    }
  }

  const liens = (m) => [...(m.prerequisites?.blocking ?? []), ...(m.prerequisites?.recommended ?? [])];
  const competences = (m, fichiers) => [...(m.competences?.targets ?? []), ...(m.competences?.assesses ?? []),
    ...Object.keys(fichiers).filter((f) => f.startsWith("quiz/")).flatMap((f) => (JSON.parse(fichiers[f]).questions ?? []).map((q) => q.competence))].filter(Boolean);

  /** Les entrées de catalogue qu'un cours cite et que le public n'a pas encore. */
  function catalogueManquant(m, fichiers) {
    const ajouts = {};
    for (const [nom, ids] of [["_collections.json", [m.collection]], ["_competences.json", competences(m, fichiers)]]) {
      const publiques = lireJson(join(pub, nom), []);
      const privees = lireJson(join(prive, nom), []);
      for (const id of new Set(ids)) {
        if (publiques.some((o) => o.id === id)) continue;
        const o = privees.find((x) => x.id === id);
        if (!o) throw new Refus(`${m.id} : ${JSON.stringify(id)} n'est dans aucun ${nom}`);
        (ajouts[nom] ??= []).push(o);
      }
    }
    return ajouts;
  }

  return {
    liste: () => [...new Set([...cours(prive), ...cours(pub)])].sort().map((id) => ({ id, etat: etat(id) })),

    nouveau(id, { titre, collection, competence, apply = false } = {}) {
      verifierId(id);
      if (existsSync(join(prive, id)) || existsSync(join(pub, id))) throw new Refus(`${id} existe déjà`);
      if (!titre?.trim()) throw new Refus("--titre manque");
      for (const [nom, v, opt] of [["_collections.json", collection, "--collection"], ["_competences.json", competence, "--competence"]]) {
        const connus = [pub, prive].flatMap((b) => lireJson(join(b, nom), [])).map((o) => o.id);
        if (!connus.includes(v)) throw new Refus(`${opt} : choisir parmi ${[...new Set(connus)].join(", ")}`);
      }
      const m = {
        id, format: 2, visibility: "private", lang: "fr", title: titre, description: titre, level: "fondamental", collection,
        prerequisites: { blocking: [], recommended: [] }, competences: { targets: [competence], assesses: [] },
        categories: [{ id: "lecons", title: "Leçons" }],
        lessons: [{ id: "lecon-1", category: "lecons", order: 1, minutes: 10, difficulty: "Beginner", status: "planned", title: "Leçon 1", summary: "À écrire." }],
      };
      if (apply) ecrire({ [join(prive, id)]: { "course.json": enJson(m) } });
      return [`${id} : nouveau cours privé, dans content-private/${id}/`];
    },

    partager(id, { apply = false } = {}) {
      verifierId(id);
      const original = lire(prive, id);
      if (!original) throw new Refus(`${id} n'est pas dans content-private/`);
      const avant = etat(id);
      if (avant === "partagé") return [`${id} : déjà partagé, rien à changer`];
      if (avant === "copie publique modifiée ailleurs" || avant === "deux versions sans lien") {
        throw new Refus(`${id} : ${avant}. Lance d'abord « reprendre », sinon ces changements seraient perdus`);
      }
      const accord = lireJson(join(prive, "_accords.json"), {})[id];
      if (accord && !accord.donne) throw new Refus(`${id} : accord à obtenir d'abord (${accord.requis}), puis à noter dans content-private/_accords.json`);

      const copie = copiePublique(original, id);
      const m = JSON.parse(copie["course.json"]);
      const ajouts = catalogueManquant(m, copie);
      const publics = new Set(cours(pub));
      const refus = liens(m).filter((x) => !publics.has(x)).map((x) => `cite le cours ${x}, qui n'est pas partagé`);
      const porte = lireJson(join(prive, "_porte.json"));
      const textes = Object.fromEntries(Object.entries(copie).map(([f, t]) => [`content/${id}/${f}`, t]));
      for (const [nom, l] of Object.entries(ajouts)) textes[`content/${nom}`] = enJson(l);
      refus.push(...porteRefus(textes, porte));
      for (const [f, t] of Object.entries(textes)) refus.push(...refusTexte(f, t));   // les secrets
      if (refus.length) throw new Refus(`${id} ne peut pas être partagé :\n${[...new Set(refus)].map((r) => `  - ${r}`).join("\n")}`);

      if (apply) {
        const changements = { [join(pub, id)]: copie, [registre]: enJson({ ...partages(), [id]: { le: aujourdhui, empreinte: empreinte(copie) } }) };
        for (const [nom, l] of Object.entries(ajouts)) changements[join(pub, nom)] = enJson([...lireJson(join(pub, nom), []), ...l]);
        ecrire(changements);
      }
      return [
        `${id} : ${avant === "privé" ? "devient public" : "copie publique mise à jour"} (${m.lessons.length} leçons, ${Object.keys(copie).length} fichiers)`,
        ...Object.keys(copie).map((f) => `  content/${id}/${f}`),
        ...Object.entries(ajouts).flatMap(([nom, l]) => l.map((o) => `  content/${nom} : ajoute ${o.id}`)),
        ...(accord ? [`  accord noté : ${accord.donne}`] : []),
      ];
    },

    retirer(id, { apply = false } = {}) {
      verifierId(id);
      if (!lire(prive, id)) throw new Refus(`${id} n'a pas d'original dans tes données : « reprendre » d'abord, sinon il serait perdu`);
      if (!existsSync(join(pub, id))) return [`${id} : n'est pas partagé, rien à changer`];
      if (["copie publique modifiée ailleurs", "deux versions sans lien"].includes(etat(id))) {
        throw new Refus(`${id} : ${etat(id)}. Lance d'abord « reprendre », sinon ces changements seraient perdus`);
      }
      const restants = cours(pub).filter((x) => x !== id).map((x) => { const f = lire(pub, x); return { f, m: manifeste(f, x) }; });
      const dependants = restants.filter(({ m }) => liens(m).includes(id)).map(({ m }) => m.id);
      if (dependants.length) throw new Refus(`${id} : des cours partagés le citent (${dependants.join(", ")})`);
      const changements = { [join(pub, id)]: null };
      const { [id]: _, ...reste } = partages();
      changements[registre] = enJson(reste);
      // La catégorie ou la compétence venue avec lui repart, si plus aucun cours public ne s'en sert.
      const utiles = new Set(restants.flatMap(({ f, m }) => [m.collection, ...competences(m, f)]));
      const parties = [];
      for (const nom of CATALOGUES) {
        const privees = new Set(lireJson(join(prive, nom), []).map((o) => o.id));
        const publiques = lireJson(join(pub, nom), []);
        const garde = publiques.filter((o) => utiles.has(o.id) || !privees.has(o.id));
        if (garde.length < publiques.length) {
          changements[join(pub, nom)] = enJson(garde);
          parties.push(...publiques.filter((o) => !garde.includes(o)).map((o) => `  content/${nom} : enlève ${o.id}`));
        }
      }
      if (apply) ecrire(changements);
      return [`${id} : redevient privé, l'original ne change pas`, ...parties,
        "  les copies déjà faites et l'historique git, eux, ne se reprennent pas"];
    },

    reprendre(id, { apply = false } = {}) {
      verifierId(id);
      const copie = lire(pub, id);
      if (!copie) throw new Refus(`${id} n'est pas dans content/`);
      const avant = etat(id);
      if (avant === "partagé") return [`${id} : ton original est déjà à jour`];
      const original = lire(prive, id);
      const inscrit = partages()[id];
      if (original && (!inscrit || empreinte(copiePublique(original, id)) !== inscrit.empreinte)) {
        throw new Refus(`${id} : ton original a aussi changé. Les deux versions sont à rapprocher à la main`);
      }
      const m = { ...manifeste(copie, id), visibility: "private" };
      const sources = original ? manifeste(original, id).sources : undefined;
      if (sources) m.sources = sources;
      if (apply) {
        ecrire({ [join(prive, id)]: { ...copie, "course.json": enJson(m) },
          [registre]: enJson({ ...partages(), [id]: { le: inscrit?.le ?? aujourdhui, empreinte: empreinte(copie) } }) });
      }
      return [`${id} : la copie publique ${original ? "remplace ton original" : "entre dans tes données"} ; le cours reste partagé`];
    },
  };
}

function validerCours(root) {
  try {
    execFileSync(process.execPath, [join(root, "node_modules", "vitest", "vitest.mjs"), "run", "src/content"], { cwd: root, encoding: "utf-8", stdio: "pipe", env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" } });
  } catch (e) {
    const lignes = String(e.stdout ?? "").split("\n");
    const fautes = lignes.map((l) => /^\+\s+"(.*)",?$/.exec(l)?.[1]).filter(Boolean);
    throw new Error((fautes.length ? fautes : lignes.filter((l) => /FAIL|Error/.test(l))).map((l) => `  - ${l.trim()}`).join("\n") || e.message);
  }
}

if (process.argv[1] && process.argv[1].endsWith("cours.mjs")) {
  const [verbe, ...reste] = process.argv.slice(2);
  const option = (nom) => { const i = reste.indexOf(`--${nom}`); return i >= 0 ? reste[i + 1] : undefined; };
  const apply = reste.includes("--apply");
  try {
    const a = atelier();
    if (verbe === "liste") {
      for (const { id, etat } of a.liste()) console.log(`${id.padEnd(28)} ${etat}`);
    } else if (["nouveau", "partager", "retirer", "reprendre"].includes(verbe)) {
      const lignes = a[verbe](reste[0], { apply, titre: option("titre"), collection: option("collection"), competence: option("competence") });
      for (const l of lignes) console.log(l);
      console.log(apply ? "Fait sur cette machine. Rien n'est poussé ni publié." : "Essai : rien n'est écrit (ajouter --apply pour le faire).");
    } else {
      console.error("npm run cours -- liste | nouveau <id> --titre T --collection C --competence K | partager <id> | retirer <id> | reprendre <id>  [--apply]");
      process.exitCode = 2;
    }
  } catch (e) {
    if (!(e instanceof Refus)) throw e;
    console.error(`REFUS : ${e.message}`);
    process.exitCode = 1;
  }
}
