import { entier, parmi, type Hasard } from "./hasard";
import { environ, environPourcent, type Paliers } from "./modele";
import { ecrire as n } from "./nombres";

const BS = "quant/bs-pricing", COUVRIR = "quant/hedging", MC = "quant/monte-carlo", ITO = "processus-stochastiques/ito";
const RACINE_2PI = Math.sqrt(2 * Math.PI);

/** Un arbre à un pas : hausse, baisse et taux en %, sans arbitrage. */
function arbre(h: Hasard) {
  const s = entier(h, 5, 20) * 10, u = entier(h, 2, 6) * 5, d = entier(h, 1, 6) * 5, r = entier(h, 0, 4);
  return { s, u, d, r, p: (r + d) / (u + d) };
}

/** Fonction de répartition de la loi normale : intégrale de la densité par la règle de Simpson. */
export function repartition(x: number): number {
  const pas = 200, dx = x / pas, f = (t: number) => Math.exp((-t * t) / 2) / RACINE_2PI;
  let s = f(0) + f(x);
  for (let i = 1; i < pas; i++) s += f(i * dx) * (i % 2 ? 4 : 2);
  return 0.5 + (s * dx) / 3;
}

export const VALORISATION: Paliers = {
  1: [
    { type: "valo.resultat", titre: "Résultat d'une option achetée", cible: 25, tirer: (h) => {
      const k = entier(h, 8, 20) * 10, p = entier(h, 2, 24) / 2, fin = k + entier(h, -40, 40), call = h() < 0.5, x = Math.max(call ? fin - k : k - fin, 0) - p;
      return { enonce: `Tu achètes un ${call ? "call" : "put"} de strike ${k} pour ${n(p)}. À l'échéance, le sous-jacent vaut ${fin}. Résultat, avec son signe ?`, valeur: x,
               explication: `max(${call ? `${fin} − ${k}` : `${k} − ${fin}`}, 0) − ${n(p)} = ${n(x)}.` };
    } },
    { type: "valo.parite", titre: "Parité call-put", cible: 45, lecon: BS, tirer: (h) => {
      const s = entier(h, 80, 120), k = entier(h, 80, 120), d = entier(h, 90, 100) / 100;
      let p = entier(h, 4, 40) / 2;
      while (p + s - k * d <= 0) p += 5;
      const x = p + s - k * d;
      return { enonce: `Sans dividende : action à ${s}, put de strike ${k} à ${n(p)}, facteur d'actualisation ${n(d)} jusqu'à l'échéance. Prix du call de même strike et même échéance, à 0,01 près ?`, ...environ(x, 0.01, 2),
               explication: `C = P + S − K × D = ${n(p)} + ${s} − ${n(k * d)} = ${n(x)}.` };
    } },
    { type: "valo.terme", titre: "Prix à terme d'une action", cible: 45, tirer: (h) => {
      const s = entier(h, 5, 30) * 10, r = entier(h, 1, 6), q = entier(h, 0, 4), t = parmi(h, [0.5, 1, 2, 3]), x = s * Math.exp(((r - q) * t) / 100);
      return { enonce: `Action à ${s}, taux continu ${r} %, dividende continu ${q} %. Prix à terme à ${t === 0.5 ? "6 mois" : `${t} an${t > 1 ? "s" : ""}`}, à 0,1 près ?`, ...environ(x, 0.1, 2),
               explication: `${s} × e^((${r} % − ${q} %) × ${n(t)}) ≈ ${n(x, 2)}.` };
    } },
    { type: "valo.call-spread", titre: "Écart de calls", cible: 30, tirer: (h) => {
      const k = entier(h, 8, 15) * 10, e = entier(h, 1, 4) * 5, q = entier(h, 1, 9) * 10, fin = k + entier(h, -10, 35), x = q * Math.min(Math.max(fin - k, 0), e);
      return { enonce: `Tu détiens ${q} calls de strike ${k} et tu en as vendu ${q} de strike ${k + e}. Le sous-jacent finit à ${fin}. Que reçois-tu à l'échéance ?`, valeur: x,
               explication: `${q} × (max(${fin} − ${k}, 0) − max(${fin} − ${k + e}, 0)) = ${n(x)}. Le gain est plafonné à ${n(q * e)}.` };
    } },
  ],
  2: [
    { type: "valo.proba-neutre", titre: "Probabilité risque-neutre", cible: 45, lecon: BS, tirer: (h) => {
      const { u, d, r, p } = arbre(h);
      return { enonce: `En un pas, une action monte de ${u} % ou baisse de ${d} %. Le taux sur le pas est de ${r} %. Probabilité risque-neutre de la hausse, à 0,005 près ?`, ...environ(p, 0.005, 3),
               explication: `(${r} + ${d})/(${u} + ${d}) ≈ ${n(p, 3)}. La probabilité réelle n'intervient pas.` };
    } },
    { type: "valo.arbre", titre: "Arbre à un pas", cible: 75, lecon: BS, tirer: (h) => {
      const { s, u, d, r, p } = arbre(h), haut = s * (1 + u / 100), x = (p * (haut - s)) / (1 + r / 100);
      return { enonce: `Action à ${s}. En un pas, elle monte de ${u} % ou baisse de ${d} %, au taux de ${r} % sur le pas. Prix du call à la monnaie, à 0,02 près ?`, ...environ(x, 0.02, 3),
               explication: `Probabilité neutre ${n(p, 3)}, gain ${n(haut - s)} en cas de hausse, actualisé : ${n(x, 3)}.` };
    } },
    { type: "valo.replication", titre: "Delta de réplication", cible: 45, lecon: COUVRIR, tirer: (h) => {
      const bas = entier(h, 60, 95), haut = entier(h, 105, 150), k = entier(h, bas, haut - 5), call = h() < 0.5;
      const x = (Math.max(call ? haut - k : k - haut, 0) - Math.max(call ? bas - k : k - bas, 0)) / (haut - bas);
      return { enonce: `Demain, une action vaudra ${haut} ou ${bas}. Combien d'actions faut-il pour répliquer un ${call ? "call" : "put"} de strike ${k}, avec le signe, à 0,01 près ?`, ...environ(x, 0.01, 3),
               explication: `Écart des gains de l'option, divisé par l'écart des cours ${haut - bas} : ${n(x, 3)}.` };
    } },
    { type: "valo.d1", titre: "Calculer d₁", cible: 75, lecon: BS, tirer: (h) => {
      const k = entier(h, 85, 115), v = entier(h, 3, 10) * 5, t = parmi(h, [0.25, 0.5, 1, 2]), r = entier(h, 0, 4), s = v / 100, x = (Math.log(100 / k) + (r / 100 + (s * s) / 2) * t) / (s * Math.sqrt(t));
      return { enonce: `Black-Scholes : S = 100, K = ${k}, σ = ${v} %, T = ${n(t)} an, r = ${r} %. Que vaut d₁, à 0,01 près ?`, ...environ(x, 0.01, 3),
               explication: `(ln(100/${k}) + (r + σ²/2) × T)/(σ√T) ≈ ${n(x, 3)}.` };
    } },
  ],
  3: [
    { type: "valo.gamma-theta", titre: "Résultat d'une option couverte", cible: 60, lecon: COUVRIR, tirer: (h) => {
      const g = entier(h, 2, 12) / 100, q = entier(h, 1, 10) * 100, m = entier(h, 1, 8), th = entier(h, 5, 60) / 100, x = q * (0.5 * g * m * m - th);
      return { enonce: `Tu détiens ${q} options, couvertes en delta. Par option, gamma ${n(g)} et theta −${n(th)} par jour. Le sous-jacent bouge de ${m} dans la journée. Résultat au second ordre, avec son signe ?`, valeur: x,
               explication: `${q} × (½ × ${n(g)} × ${m}² − ${n(th)}) = ${n(x)}.` };
    } },
    { type: "valo.seuil", titre: "Mouvement qui paie le theta", cible: 45, lecon: COUVRIR, tirer: (h) => {
      const s = entier(h, 5, 40) * 10, v = entier(h, 10, 60), x = (s * v) / 100 / Math.sqrt(252);
      return { enonce: `Une option couverte en delta est valorisée à ${v} % de volatilité, sur une action à ${s}, taux nul. De combien l'action doit-elle bouger en un jour pour que le gamma paie le theta, à 1 % près ? (252 jours)`, ...environ(x, x / 100, 3),
               explication: `S × σ/√252 ≈ ${n(x, 3)} : le theta vaut −½ × Γ × S² × σ²/252.` };
    } },
    { type: "valo.vega", titre: "Vega à la monnaie", cible: 75, lecon: COUVRIR, tirer: (h) => {
      const s = entier(h, 5, 30) * 10, v = entier(h, 10, 50), t = parmi(h, [0.25, 0.5, 1, 2]), d = ((v / 100) * Math.sqrt(t)) / 2, x = (s * Math.sqrt(t) * Math.exp((-d * d) / 2)) / RACINE_2PI / 100;
      return { enonce: `Black-Scholes, taux nul : option à la monnaie sur une action à ${s}, volatilité ${v} %, échéance ${n(t)} an. Gain pour un point de volatilité en plus, à 2 % près ?`, ...environ(x, x / 50, 3),
               explication: `S × √T × φ(d₁)/100 ≈ ${n(x, 3)}. De tête, 0,4 × S × √T/100.` };
    } },
    { type: "valo.monte-carlo", titre: "Erreur d'un Monte-Carlo", cible: 60, lecon: MC, tirer: (h) => {
      const e = entier(h, 5, 40), q = entier(h, 1, 20) ** 2 * 100, x = (1.96 * e) / Math.sqrt(q);
      return { enonce: `Un Monte-Carlo de ${n(q)} tirages donne des gains actualisés d'écart-type ${e}. Demi-largeur de l'intervalle de confiance à 95 % sur le prix, à 1 % près ?`, ...environ(x, x / 100, 4),
               explication: `1,96 × ${e}/√${n(q)} ≈ ${n(x, 4)}. Pour diviser l'erreur par deux, il faut quatre fois plus de tirages.` };
    } },
    { type: "valo.put-americain", titre: "Put américain à deux pas", cible: 180, lecon: BS, tirer: (h) => {
      const m = parmi(h, [10, 20, 25]), r = entier(h, 1, 5), k = entier(h, 95, 115), x = putAmericain(100, k, m, r);
      return { enonce: `Arbre à deux pas : une action à 100 monte ou baisse de ${m} % à chaque pas, au taux de ${r} % par pas. Prix du put américain de strike ${k}, à 0,03 près ?`, ...environ(x, 0.03, 3),
               explication: `Probabilité neutre ${n((r + m) / (2 * m), 3)}. À chaque nœud, on garde le plus grand entre exercer et attendre : ${n(x, 3)}.` };
    } },
  ],
  4: [
    { type: "valo.vol-terme", titre: "Volatilité à terme", cible: 90, tirer: (h) => {
      const a = entier(h, 12, 40), t = entier(h, 1, 3), u = t + entier(h, 1, 3);
      let b = a + entier(h, -4, 6);
      while (b * b * u <= a * a * t) b++;
      const x = Math.sqrt((b * b * u - a * a * t) / (u - t));
      return { enonce: `Volatilités implicites à la monnaie : ${a} % à ${t} an${t > 1 ? "s" : ""}, ${b} % à ${u} ans. Volatilité à terme entre les deux dates, en %, à 0,1 près ?`, ...environPourcent(x, 0.1, 2),
               explication: `Les variances totales se soustraient : √((${b}² × ${u} − ${a}² × ${t})/${u - t}) ≈ ${n(x, 2)} %.` };
    } },
    { type: "valo.margrabe", titre: "Volatilité d'un échange", cible: 60, tirer: (h) => {
      const a = entier(h, 10, 50), b = entier(h, 10, 50), r = entier(h, -5, 9) / 10, x = Math.sqrt(a * a + b * b - 2 * r * a * b);
      return { enonce: `Option d'échanger une action contre une autre, volatilités ${a} % et ${b} %, corrélation ${n(r)}. Volatilité à mettre dans la formule de Margrabe, en %, à 0,1 près ?`, ...environPourcent(x, 0.1, 2),
               explication: `√(${a}² + ${b}² − 2 × (${n(r)}) × ${a} × ${b}) ≈ ${n(x, 2)} %, la volatilité du rapport des deux cours.` };
    } },
    { type: "valo.ito", titre: "Dérive d'une puissance", cible: 60, lecon: ITO, tirer: (h) => {
      const m = entier(h, 0, 10), v = entier(h, 2, 10) * 5, k = parmi(h, [-1, 2, 3]), x = k * m + (k * (k - 1) * v * v) / 200;
      return { enonce: `dS = ${m} % × S dt + ${v} % × S dW. Dérive de ${k === -1 ? "1/S" : `S${k === 2 ? "²" : "³"}`}, en % par an, à 0,1 près ?`, ...environPourcent(x, 0.1, 3),
               explication: `Itô sur S^k : k × μ + ½ × k(k − 1) × σ², avec k = ${n(k)}, donne ${n(x, 3)} %.` };
    } },
    { type: "valo.swap-variance", titre: "Swap de variance", cible: 75, tirer: (h) => {
      const v = entier(h, 1, 20) * 10, k = entier(h, 12, 40);
      let r = entier(h, 10, 60);
      while (r === k) r = entier(h, 10, 60);
      const x = (v * 1000 * (r * r - k * k)) / (2 * k);
      return { enonce: `Tu achètes un swap de variance de strike ${k} %, pour un notionnel vega de ${v} 000 € par point. La volatilité réalisée est de ${r} %. Résultat, en €, avec son signe, à 1 % près ?`, ...environ(x, Math.abs(x) / 100, 0),
               explication: `${v} 000 × (${r}² − ${k}²)/(2 × ${k}) ≈ ${n(x, 0)} €.` };
    } },
    { type: "valo.reflexion", titre: "Toucher une barrière", cible: 90, lecon: "processus-stochastiques/brownien", tirer: (h) => {
      const t = parmi(h, [1, 4, 9]), s = entier(h, 1, 5), z = entier(h, 2, 10) / 4, b = z * s * Math.sqrt(t), x = 2 * (1 - repartition(z));
      return { enonce: `X est un brownien sans dérive, parti de 0, de volatilité ${s} par √an. Probabilité qu'il touche ${n(b)} avant ${t} an${t > 1 ? "s" : ""}, à 0,01 près ?`, ...environ(x, 0.01, 3),
               explication: `Principe de réflexion : 2 × P(X_T ≥ ${n(b)}) = 2 × (1 − N(${n(z)})) ≈ ${n(x, 3)}.` };
    } },
  ],
};

/** Put américain dans un arbre à deux pas, hausse et baisse de m %, taux de r % par pas. */
export function putAmericain(s: number, k: number, m: number, r: number): number {
  const u = 1 + m / 100, d = 1 - m / 100, p = (r + m) / (2 * m), a = 1 + r / 100;
  const noeud = (cours: number, pas: number): number => {
    const exercice = Math.max(k - cours, 0);
    return pas === 0 ? exercice : Math.max(exercice, (p * noeud(cours * u, pas - 1) + (1 - p) * noeud(cours * d, pas - 1)) / a);
  };
  return noeud(s, 2);
}
