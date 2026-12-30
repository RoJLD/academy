import { entier, parmi, type Hasard } from "./hasard";
import { environ, environPourcent, type Paliers } from "./modele";
import { ecrire as n } from "./nombres";

const SWAP = "cpp/pricer-swap";
/** Un taux entre a et b %, au quart de point. */
const taux = (h: Hasard, a: number, b: number) => entier(h, a * 4, b * 4) / 4;

/** Des facteurs d'actualisation annuels décroissants, à trois décimales. */
function facteurs(h: Hasard, combien: number): number[] {
  const f: number[] = [];
  let x = 1000;
  for (let i = 0; i < combien; i++) { x -= entier(h, 15, 45); f.push(x / 1000); }
  return f;
}
const somme = (l: number[]) => l.reduce((a, b) => a + b, 0);
const liste = (f: number[]) => f.map((x) => n(x)).join(" ; ");

export const TAUX: Paliers = {
  1: [
    { type: "taux.actualisation", titre: "Valeur actuelle", cible: 40, tirer: (h) => {
      const r = taux(h, 1, 8), a = entier(h, 2, 6), x = 1000 / (1 + r / 100) ** a;
      return { enonce: `Combien valent aujourd'hui 1 000 € reçus dans ${a} ans, au taux annuel composé de ${n(r)} %, à 1 € près ?`, ...environ(x, 1, 1),
               explication: `1 000 / ${n(1 + r / 100)}^${a} ≈ ${n(x, 1)} €.` };
    } },
    { type: "taux.interets-simples", titre: "Intérêts simples", cible: 40, tirer: (h) => {
      const m = entier(h, 1, 20), r = taux(h, 1, 6), j = parmi(h, [30, 60, 90, 120, 180]), x = (m * 1e6 * r * j) / 36000;
      return { enonce: `${m} M€ placés à ${n(r)} % pendant ${j} jours, en intérêts simples, base Exact/360. Intérêts, en €, à 10 € près ?`, ...environ(x, 10, 0),
               explication: `${m} M€ × ${n(r)} % × ${j}/360 ≈ ${n(x, 0)} €.` };
    } },
    { type: "taux.zero-coupon", titre: "Taux d'un zéro-coupon", cible: 50, tirer: (h) => {
      const a = entier(h, 1, 4), p = 100 - entier(h, 2 * a, 5 * a), x = 100 * ((100 / p) ** (1 / a) - 1);
      return { enonce: `Un zéro-coupon qui rembourse 100 dans ${a} an${a > 1 ? "s" : ""} vaut ${p}. Son taux annuel composé, en %, à 0,05 près ?`, ...environPourcent(x, 0.05, 2),
               explication: `(100/${p})^(1/${a}) − 1 ≈ ${n(x, 2)} %.` };
    } },
    { type: "taux.prix-obligation", titre: "Prix d'une obligation", cible: 70, tirer: (h) => {
      const c = entier(h, 1, 6), a = entier(h, 2, 3);
      let y = taux(h, 1, 7);
      while (y === c) y = taux(h, 1, 7);
      let x = 100 / (1 + y / 100) ** a;
      for (let i = 1; i <= a; i++) x += c / (1 + y / 100) ** i;
      return { enonce: `Une obligation de nominal 100 paie un coupon annuel de ${c} % pendant ${a} ans. Au taux de ${n(y)} %, quel est son prix, à 0,05 près ?`, ...environ(x, 0.05, 2),
               explication: `On actualise chaque flux à ${n(y)} %. Le coupon est ${c > y ? "au-dessus" : "au-dessous"} du taux : le prix passe ${c > y ? "au-dessus" : "au-dessous"} de 100.` };
    } },
  ],
  2: [
    { type: "taux.forward", titre: "Taux à terme", cible: 60, tirer: (h) => {
      const a = taux(h, 1, 5), b = a + entier(h, 1, 6) / 4, x = 100 * ((1 + b / 100) ** 2 / (1 + a / 100) - 1);
      return { enonce: `Taux zéro-coupon composés : ${n(a)} % à 1 an, ${n(b)} % à 2 ans. Taux à terme à 1 an dans 1 an, en %, à 0,03 près ?`, ...environPourcent(x, 0.03, 2),
               explication: `${n(1 + b / 100)}²/${n(1 + a / 100)} − 1 ≈ ${n(x, 2)} %. De tête : 2 × ${n(b)} − ${n(a)} = ${n(2 * b - a)}.` };
    } },
    { type: "taux.sensibilite", titre: "Sensibilité d'un portefeuille", cible: 45, tirer: (h) => {
      const m = entier(h, 2, 50), d = entier(h, 4, 30) / 2, pb = entier(h, 1, 10) * 5, x = m * 100 * d * pb;
      return { enonce: `Un portefeuille obligataire vaut ${m} M€, avec une sensibilité (duration modifiée) de ${n(d)}. Les taux montent de ${pb} pb. Perte au premier ordre, en € ?`, valeur: x,
               explication: `${m} M€ × ${n(d)} × ${n(pb / 100)} % = ${n(x)} €.` };
    } },
    { type: "taux.duration", titre: "Duration de Macaulay", cible: 90, tirer: (h) => {
      const c = entier(h, 1, 10), y = entier(h, 1, 8), a = c / (1 + y / 100), b = (100 + c) / (1 + y / 100) ** 2, x = (a + 2 * b) / (a + b);
      return { enonce: `Une obligation à 2 ans paie un coupon annuel de ${c} % et se valorise au taux de ${y} %. Sa duration de Macaulay, en années, à 0,01 près ?`, ...environ(x, 0.01, 3),
               explication: `Moyenne des dates, pesée par les flux actualisés ${n(a, 2)} et ${n(b, 2)} : ${n(x, 3)} ans.` };
    } },
    { type: "taux.swap-pair", titre: "Taux de swap au pair", cible: 75, lecon: SWAP, tirer: (h) => {
      const f = facteurs(h, entier(h, 2, 4)), x = (100 * (1 - f[f.length - 1])) / somme(f);
      return { enonce: `Facteurs d'actualisation annuels : ${liste(f)}. Taux au pair du swap à ${f.length} ans, jambe fixe annuelle, en %, à 0,02 près ?`, ...environPourcent(x, 0.02, 3),
               explication: `(1 − ${n(f[f.length - 1])}) / ${n(somme(f))} ≈ ${n(x, 3)} %.` };
    } },
  ],
  3: [
    { type: "taux.dv01", titre: "DV01 d'un swap", cible: 75, lecon: SWAP, tirer: (h) => {
      const m = entier(h, 1, 20) * 10, f = facteurs(h, entier(h, 3, 5)), x = m * 100 * somme(f);
      return { enonce: `Swap de nominal ${m} M€, jambe fixe annuelle, facteurs ${liste(f)}. De combien sa valeur change-t-elle, en €, pour 1 pb de plus sur le taux fixe, à 10 € près ?`, ...environ(x, 10, 0),
               explication: `${m} M€ × 0,0001 × ${n(somme(f))} ≈ ${n(x, 0)} €.` };
    } },
    { type: "taux.valeur-swap", titre: "Valeur d'un swap", cible: 75, lecon: SWAP, tirer: (h) => {
      const m = entier(h, 1, 20) * 5, k = entier(h, 100, 400) / 100, a = entier(h, 18, 88) / 10, payeur = h() < 0.5;
      let s = entier(h, 100, 400) / 100;
      while (s === k) s = entier(h, 100, 400) / 100;
      const x = (payeur ? 1 : -1) * m * 1e4 * (s - k) * a;
      return { enonce: `Tu ${payeur ? "paies" : "reçois"} le taux fixe de ${n(k)} % sur un swap de ${m} M€. Le taux au pair est maintenant ${n(s)} %, et l'annuité vaut ${n(a)}. Valeur pour toi, en €, avec son signe, à 10 € près ?`, ...environ(x, 10, 0),
               explication: `${m} M€ × (${payeur ? `${n(s)} % − ${n(k)} %` : `${n(k)} % − ${n(s)} %`}) × ${n(a)} ≈ ${n(x, 0)} €.` };
    } },
    { type: "taux.bootstrap", titre: "Construire la courbe", cible: 90, lecon: SWAP, tirer: (h) => {
      const a = taux(h, 1, 5), b = a + entier(h, -3, 5) / 4 || a + 0.25, d1 = 1 / (1 + a / 100), x = (1 - (b / 100) * d1) / (1 + b / 100);
      return { enonce: `Taux de swap au pair, jambe fixe annuelle : ${n(a)} % à 1 an, ${n(b)} % à 2 ans. Facteur d'actualisation à 2 ans, à 0,0005 près ?`, ...environ(x, 0.0005, 5),
               explication: `D₁ = 1/${n(1 + a / 100)} ≈ ${n(d1, 4)}, puis D₂ = (1 − ${n(b / 100)} × D₁)/${n(1 + b / 100)} ≈ ${n(x, 5)}.` };
    } },
    { type: "taux.convexite", titre: "Convexité", cible: 60, tirer: (h) => {
      const d = entier(h, 6, 36) / 2, c = entier(h, 2, 40) * 10, y = parmi(h, [-2, -1.5, -1, 1, 1.5, 2]), x = -d * y + (c * y * y) / 200;
      return { enonce: `Sensibilité ${n(d)}, convexité ${c}. Les taux ${y > 0 ? "montent" : "baissent"} de ${n(Math.abs(y) * 100)} pb. Variation du prix au second ordre, en %, avec son signe, à 0,02 près ?`, ...environPourcent(x, 0.02, 3),
               explication: `−${n(d)} × (${n(y)} %) + ½ × ${c} × (${n(y)} %)² ≈ ${n(x, 3)} %.` };
    } },
  ],
  4: [
    { type: "taux.caplet", titre: "Caplet à la monnaie", cible: 120, tirer: (h) => {
      const m = entier(h, 1, 10) * 10, v = entier(h, 10, 24) * 5, t = entier(h, 1, 5), tau = parmi(h, [0.25, 0.5]), d = entier(h, 850, 970) / 1000;
      const x = m * 1e6 * d * tau * v * 1e-4 * Math.sqrt(t / (2 * Math.PI));
      return { enonce: `Modèle normal (Bachelier). Caplet à la monnaie de nominal ${m} M€ sur un taux à ${tau * 12} mois (fraction ${n(tau)}), fixé dans ${t} an${t > 1 ? "s" : ""}. Volatilité ${v} pb par an, facteur d'actualisation ${n(d)}. Prix, en €, à 1 % près ?`,
               ...environ(x, x / 100, 0), explication: `N × τ × D × σ × √(T/2π) ≈ ${n(x, 0)} €.` };
    } },
    { type: "taux.swaption", titre: "Swaption à la monnaie", cible: 120, tirer: (h) => {
      const m = entier(h, 1, 10) * 10, v = entier(h, 10, 24) * 5, t = entier(h, 1, 10), a = entier(h, 18, 88) / 10, x = m * 1e2 * a * v * Math.sqrt(t / (2 * Math.PI));
      return { enonce: `Modèle normal (Bachelier). Swaption à la monnaie, nominal ${m} M€, exercice dans ${t} an${t > 1 ? "s" : ""}, annuité ${n(a)}, volatilité ${v} pb par an. Prix, en €, à 1 % près ?`,
               ...environ(x, x / 100, 0), explication: `N × A × σ × √(T/2π) ≈ ${n(x, 0)} €. L'annuité joue le rôle du numéraire.` };
    } },
    { type: "taux.hull-white-ecart", titre: "Écart-type en Hull-White", cible: 120, tirer: (h) => {
      const a = entier(h, 1, 20) / 100, s = entier(h, 10, 30) * 5, t = entier(h, 1, 20), x = s * Math.sqrt((1 - Math.exp(-2 * a * t)) / (2 * a));
      return { enonce: `Modèle de Hull-White : retour à la moyenne ${n(a)}, volatilité ${s} pb par an. Écart-type du taux court dans ${t} an${t > 1 ? "s" : ""}, en pb, à 1 pb près ?`, ...environ(x, 1, 1),
               explication: `σ × √((1 − e^(−2aT))/(2a)) ≈ ${n(x, 1)} pb. Sans retour à la moyenne, ce serait σ√T.` };
    } },
    { type: "taux.vasicek", titre: "Espérance en Vasicek", cible: 90, tirer: (h) => {
      const a = entier(h, 1, 10) / 10, r = taux(h, 0, 6), b = taux(h, 1, 5), t = entier(h, 1, 8), x = b + (r - b) * Math.exp(-a * t);
      return { enonce: `Modèle de Vasicek : dr = ${n(a)} × (${n(b)} % − r) dt + σ dW, avec r₀ = ${n(r)} %. Espérance du taux dans ${t} an${t > 1 ? "s" : ""}, en %, à 0,02 près ?`, ...environPourcent(x, 0.02, 3),
               explication: `b + (r₀ − b) × e^(−aT) ≈ ${n(x, 3)} %.` };
    } },
    { type: "taux.futures", titre: "Ajustement de convexité", cible: 90, tirer: (h) => {
      const s = entier(h, 12, 30) * 5, t = entier(h, 2, 10), x = 0.5 * (s * 1e-4) ** 2 * t * (t + 0.25) * 1e4;
      return { enonce: `Modèle de Ho-Lee, volatilité ${s} pb par an. Contrat à terme sur un taux à 3 mois qui commence dans ${t} ans. De combien son taux dépasse-t-il le taux forward, en pb, à 0,1 près ?`, ...environ(x, 0.1, 2),
               explication: `½ × σ² × T₁ × T₂, avec T₂ = ${n(t + 0.25)} : ${n(x, 2)} pb.` };
    } },
  ],
};
