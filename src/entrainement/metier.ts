import { CPP } from "./cpp";
import type { Hasard } from "./hasard";
import { questionDe, type Modele, type Paliers } from "./modele";
import { RISQUE } from "./risque";
import { TAUX } from "./taux";
import type { MetierId, Question } from "./types";
import { VALORISATION } from "./valorisation";

/** Les expertises du quant développeur : leurs questions, et la compétence du référentiel qu'elles mesurent. */
export const METIER: Record<MetierId, { competence: string; paliers: Paliers }> = {
  cpp: { competence: "qf.prog.cpp", paliers: CPP },
  taux: { competence: "qf.taux.courbes-instruments", paliers: TAUX },
  valorisation: { competence: "qf.options.valoriser", paliers: VALORISATION },
  risque: { competence: "qf.risque.mesurer", paliers: RISQUE },
};

export const METIER_IDS = Object.keys(METIER) as MetierId[];

export const questionMetier = (id: MetierId, m: Modele, h: Hasard): Question => questionDe(m, id, METIER[id].competence, h);

/** Les modèles posés hors épreuve : ceux de l'apprenti et du junior. */
export const courants = (id: MetierId): Modele[] => [...METIER[id].paliers[1], ...METIER[id].paliers[2]];
export const difficiles = (id: MetierId): Modele[] => [...METIER[id].paliers[3], ...METIER[id].paliers[4]];
export const tousLesModeles = (): Modele[] => METIER_IDS.flatMap((id) => [...courants(id), ...difficiles(id)]);
