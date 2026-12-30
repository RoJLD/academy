import { entier, parmi, type Hasard } from "./hasard";
import { environ, environPourcent, type Paliers } from "./modele";
import { ecrire as n } from "./nombres";

/** Seuil, et quantile de la loi normale rappelé dans l'énoncé. */
const NIVEAUX = [[95, 1.645], [99, 2.326]] as const;
const RACINE_2PI = Math.sqrt(2 * Math.PI);

/** Des pertes en k€, de la plus grande à la plus petite, toutes différentes. */
function pertes(h: Hasard, combien: number): number[] {
  const l = [entier(h, 40, 60)];
  while (l.length < combien) l.unshift(l[0] + entier(h, 2, 25));
  return l;
}

/** Rapport de vraisemblance de Kupiec : x dépassements en n jours, pour une probabilité annoncée p. */
export function kupiec(x: number, jours: number, p: number): number {
  const f = x / jours, terme = (k: number, q: number) => (k ? k * Math.log(q) : 0);
  return -2 * (terme(jours - x, 1 - p) + terme(x, p) - terme(jours - x, 1 - f) - terme(x, f));
}

export const RISQUE: Paliers = {
  1: [
    { type: "risque.var-normale", titre: "VaR normale", cible: 45, tirer: (h) => {
      const m = entier(h, 1, 50), v = entier(h, 5, 30) / 10, [a, z] = parmi(h, NIVEAUX), x = m * 10 * v * z;
      return { enonce: `Un portefeuille de ${m} M€ a une volatilité de ${n(v)} % par jour, sans dérive, en loi normale. VaR à ${a} % sur un jour, en k€, à 1 % près ? (quantile ${n(z)})`, ...environ(x, x / 100, 1),
               explication: `${m} M€ × ${n(v)} % × ${n(z)} ≈ ${n(x, 1)} k€.` };
    } },
    { type: "risque.horizon", titre: "Changer d'horizon", cible: 35, tirer: (h) => {
      const v = entier(h, 10, 400), j = parmi(h, [4, 5, 9, 10, 16, 20, 25]), x = v * Math.sqrt(j);
      return { enonce: `La VaR sur un jour est de ${v} k€. Rendements indépendants, de même loi normale centrée. VaR sur ${j} jours, en k€, à 1 % près ?`, ...environ(x, x / 100, 1),
               explication: `${v} × √${j} ≈ ${n(x, 1)} k€.` };
    } },
    { type: "risque.var-historique", titre: "VaR historique", cible: 45, tirer: (h) => {
      const [jours, k] = parmi(h, [[100, 5], [200, 2], [300, 3], [500, 5]] as const), a = 100 - (100 * k) / jours, l = pertes(h, k + 2);
      return { enonce: `Sur ${jours} jours, les plus grandes pertes, en k€, sont : ${l.join(" ; ")}. La VaR à ${n(a)} % est la perte dépassée exactement ${k} fois. Que vaut-elle, en k€ ?`, valeur: l[k],
               explication: `${n(100 - a)} % de ${jours} jours font ${k} dépassements : on lit la perte de rang ${k + 1}, ${l[k]} k€.` };
    } },
    { type: "risque.perte-attendue", titre: "Perte attendue", cible: 35, tirer: (h) => {
      const e = entier(h, 1, 50), p = entier(h, 1, 20) / 4, l = parmi(h, [40, 45, 60, 75]), x = (e * p * l) / 10;
      return { enonce: `Prêt de ${e} M€, probabilité de défaut ${n(p)} %, perte en cas de défaut ${l} %. Perte attendue, en k€ ?`, valeur: x,
               explication: `${e} M€ × ${n(p)} % × ${l} % = ${n(x)} k€.` };
    } },
  ],
  2: [
    { type: "risque.es-historique", titre: "Expected shortfall historique", cible: 60, tirer: (h) => {
      const k = entier(h, 3, 5), l = pertes(h, k + 2), x = l.slice(0, k).reduce((a, b) => a + b, 0) / k;
      return { enonce: `Les plus grandes pertes, en k€, sur ${k * 40} jours : ${l.join(" ; ")}. Expected shortfall à 97,5 %, moyenne des ${k} pires pertes, en k€, à 0,1 près ?`, ...environ(x, 0.1, 2),
               explication: `Moyenne de ${l.slice(0, k).join(", ")} : ${n(x, 2)} k€.` };
    } },
    { type: "risque.agregation", titre: "Agréger deux VaR", cible: 50, tirer: (h) => {
      const a = entier(h, 3, 40) * 10, b = entier(h, 3, 40) * 10, r = entier(h, -5, 9) / 10, x = Math.sqrt(a * a + b * b + 2 * r * a * b);
      return { enonce: `Deux positions, en loi normale jointe centrée, ont des VaR de ${a} et ${b} k€. Leur corrélation vaut ${n(r)}. VaR de l'ensemble, en k€, à 1 % près ?`, ...environ(x, x / 100, 1),
               explication: `√(${a}² + ${b}² + 2 × (${n(r)}) × ${a} × ${b}) ≈ ${n(x, 1)} k€.` };
    } },
    { type: "risque.var-delta", titre: "VaR delta d'options", cible: 70, tirer: (h) => {
      const q = entier(h, 1, 20) * 1000, s = entier(h, 4, 30) * 5, d = entier(h, 10, 90) / 100, v = entier(h, 10, 40) / 10, [a, z] = parmi(h, NIVEAUX), x = (q * d * s * v * z) / 100;
      return { enonce: `${n(q)} calls de delta ${n(d)}, sur une action à ${s} de volatilité ${n(v)} % par jour. VaR delta à ${a} % sur un jour, en €, à 1 % près ? (quantile ${n(z)})`, ...environ(x, x / 100, 0),
               explication: `${n(q)} × ${n(d)} × ${s} × ${n(v)} % × ${n(z)} ≈ ${n(x, 0)} €.` };
    } },
    { type: "risque.choc-gamma", titre: "Choc sur delta et gamma", cible: 60, tirer: (h) => {
      const d = entier(h, 1, 20) * 100, g = entier(h, 1, 20) * 10, c = entier(h, 2, 10), x = d * c + 0.5 * g * c * c;
      return { enonce: `Un livre a un delta de ${n(d)} et un gamma de −${g}, par euro de sous-jacent. Le sous-jacent perd ${c} €. Perte au second ordre, en €, en valeur positive ?`, valeur: x,
               explication: `${n(d)} × ${c} + ½ × ${g} × ${c}² = ${n(x)} €. Le gamma négatif aggrave la perte.` };
    } },
  ],
  3: [
    { type: "risque.es-normale", titre: "Expected shortfall normale", cible: 75, tirer: (h) => {
      const v = entier(h, 5, 80) * 10, [a, z] = parmi(h, [[95, 1.645], [97.5, 1.96], [99, 2.326]] as const), x = (v * Math.exp((-z * z) / 2)) / RACINE_2PI / (1 - a / 100);
      return { enonce: `Le résultat d'un jour est normal, centré, d'écart-type ${v} k€. Expected shortfall à ${n(a)} %, en k€, à 1 % près ? (quantile ${n(z)})`, ...environ(x, x / 100, 1),
               explication: `σ × φ(${n(z)})/${n(1 - a / 100, 3)} ≈ ${n(x, 1)} k€, plus que la VaR de ${n(v * z, 1)} k€.` };
    } },
    { type: "risque.contribution", titre: "Contribution à la VaR", cible: 90, tirer: (h) => {
      const a = entier(h, 3, 40) * 10, b = entier(h, 3, 40) * 10, r = entier(h, -3, 9) / 10, x = (a * a + r * a * b) / Math.sqrt(a * a + b * b + 2 * r * a * b);
      return { enonce: `Positions A et B en loi normale jointe centrée : VaR ${a} et ${b} k€, corrélation ${n(r)}. Contribution de A à la VaR totale (celles de A et B s'additionnent), en k€, avec son signe, à 1 k€ près ?`, ...environ(x, 1, 1),
               explication: `(${a}² + (${n(r)}) × ${a} × ${b})/VaR totale ≈ ${n(x, 1)} k€.` };
    } },
    { type: "risque.sans-depassement", titre: "Aucun dépassement", cible: 50, tirer: (h) => {
      const j = entier(h, 2, 25) * 10, a = parmi(h, [97.5, 99, 99.5]), x = (a / 100) ** j;
      return { enonce: `Une VaR à ${n(a)} % est juste, et les jours sont indépendants. Probabilité de ne voir aucun dépassement en ${j} jours, à 0,01 près ?`, ...environ(x, 0.01, 3),
               explication: `${n(a / 100)}^${j} ≈ ${n(x, 3)}.` };
    } },
    { type: "risque.defaut-spread", titre: "Défaut lu dans un spread", cible: 75, tirer: (h) => {
      const s = entier(h, 4, 60) * 10, l = parmi(h, [40, 60, 75]), t = entier(h, 1, 10), x = 100 * (1 - Math.exp((-s * t) / (100 * l)));
      return { enonce: `Un CDS cote ${s} pb, avec une perte en cas de défaut de ${l} %. Intensité de défaut constante, égale au spread divisé par cette perte. Probabilité de défaut en ${t} an${t > 1 ? "s" : ""}, en %, à 0,1 près ?`, ...environPourcent(x, 0.1, 2),
               explication: `λ = ${n(s / l, 3)} %, puis 1 − e^(−λ × ${t}) ≈ ${n(x, 2)} %.` };
    } },
  ],
  4: [
    { type: "risque.cva", titre: "CVA", cible: 120, tirer: (h) => {
      const e = entier(h, 1, 40) / 2, s = entier(h, 5, 40) * 10, l = parmi(h, [40, 60]), t = entier(h, 2, 10), x = e * 1e4 * l * (1 - Math.exp((-s * t) / (100 * l)));
      return { enonce: `Exposition positive attendue constante de ${n(e)} M€ pendant ${t} ans, spread de la contrepartie ${s} pb, perte en cas de défaut ${l} %. Taux nuls, intensité constante (spread divisé par la perte), sans lien entre défaut et exposition. CVA, en €, à 1 % près ?`, ...environ(x, x / 100, 0),
               explication: `${n(e)} M€ × ${l} % × (1 − e^(−${n(s / 1e4)} × ${t}/${n(l / 100)})) ≈ ${n(x, 0)} €.` };
    } },
    { type: "risque.frtb", titre: "Horizons de liquidité (FRTB)", cible: 120, tirer: (h) => {
      const a = entier(h, 20, 60), b = entier(h, 10, a - 5), c = entier(h, 3, b - 3), x = Math.sqrt(a * a + b * b + 2 * c * c);
      return { enonce: `FRTB, modèle interne, horizon de base 10 jours. ES de tous les facteurs : ${a} M€. ES des facteurs d'horizon 20 jours ou plus : ${b} M€. ES de ceux de 40 jours ou plus : ${c} M€ ; aucun au-delà. ES ajustée de la liquidité, en M€, à 0,2 près ?`, ...environ(x, 0.2, 2),
               explication: `√(${a}² + ${b}² × (20 − 10)/10 + ${c}² × (40 − 20)/10) ≈ ${n(x, 2)} M€.` };
    } },
    { type: "risque.ewma", titre: "Volatilité EWMA", cible: 75, tirer: (h) => {
      const v = entier(h, 5, 30) / 10, r = entier(h, 10, 80) / 10, l = parmi(h, [0.94, 0.97]), x = Math.sqrt(l * v * v + (1 - l) * r * r);
      return { enonce: `Volatilité EWMA de ${n(v)} % par jour, λ = ${n(l)}. Le rendement du jour est de −${n(r)} %. Nouvelle volatilité, en %, à 0,02 près ?`, ...environPourcent(x, 0.02, 3),
               explication: `√(${n(l)} × ${n(v)}² + ${n(1 - l)} × ${n(r)}²) ≈ ${n(x, 3)} %. Le signe du rendement ne compte pas.` };
    } },
    { type: "risque.kupiec", titre: "Test de Kupiec", cible: 180, tirer: (h) => {
      const j = parmi(h, [250, 400, 500, 750, 1000]), a = parmi(h, [97.5, 99]), p = (100 - a) / 100, x = Math.max(1, Math.round(j * p) + entier(h, -4, 10)), lr = kupiec(x, j, p);
      return { enonce: `VaR à ${n(a)} % : ${x} dépassement${x > 1 ? "s" : ""} en ${j} jours. Statistique du test de couverture de Kupiec, à 0,05 près ?`, ...environ(lr, 0.05, 3),
               explication: `−2 × ln(${n(1 - p)}^${j - x} × ${n(p)}^${x} / ((1 − f)^${j - x} × f^${x})), avec f = ${x}/${j} : ${n(lr, 3)}. On rejette à 5 % au-dessus de 3,84.` };
    } },
  ],
};
