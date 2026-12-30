import { describe, expect, it } from "vitest";
import { graine } from "./hasard";
import { METIER, METIER_IDS, questionMetier } from "./metier";
import { PALIERS } from "./grades";
import type { Question } from "./types";

// Chaque réponse est refaite à partir des nombres de l'énoncé, par un autre chemin que le modèle quand il y en a un :
// flux un par un, dichotomie, intégration numérique, simulation pas à pas.

const TIRAGES = 120;
const QUESTIONS = new Map<string, Question[]>();
for (const id of METIER_IDS) for (const p of PALIERS) for (const m of METIER[id].paliers[p]) {
  const h = graine(21);
  QUESTIONS.set(m.type, Array.from({ length: TIRAGES }, () => questionMetier(id, m, h)));
}

const nombre = (q: Question) => {
  if (q.reponse.genre !== "nombre") throw new Error("nombre attendu");
  return q.reponse;
};
const nombres = (q: Question): number[] => (q.enonce.replace(/[₀₁₂²³]/g, "").replace(/(\d) (?=\d{3})/g, "$1").replace(/(\d),(\d)/g, "$1.$2")
  .replace(/−/g, "-").match(/(?<![\d\p{L}])-?\d+(\.\d+)?/gu) ?? []).map(Number);

const faits = new Set<string>();
/** `attendu` reçoit les nombres de l'énoncé, dans l'ordre, et la question ; l'accord est demandé à 1e-6 près, en relatif. */
const refaire = (type: string, attendu: (n: number[], q: Question) => number, precision = 1e-6) => {
  faits.add(type);
  it(type, () => {
    for (const q of QUESTIONS.get(type)!) {
      const v = nombre(q).valeur, a = attendu(nombres(q), q);
      expect(Math.abs(v - a), `${q.enonce} : ${v}, refait ${a}`).toBeLessThanOrEqual(precision * Math.max(1, Math.abs(a)));
    }
  });
};

/** Racine d'une fonction croissante, par dichotomie. */
function racine(f: (x: number) => number, a: number, b: number): number {
  for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; }
  return (a + b) / 2;
}
/** Espérance d'une fonction d'une loi normale réduite, par la règle du point milieu. */
function esperance(f: (z: number) => number, pas = 1e-3): number {
  let s = 0;
  for (let z = -10 + pas / 2; z < 10; z += pas) s += f(z) * Math.exp((-z * z) / 2) * pas;
  return s / Math.sqrt(2 * Math.PI);
}
const fois = <T,>(n: number, x: T, f: (x: T, i: number) => T): T => { for (let i = 0; i < n; i++) x = f(x, i); return x; };

describe("taux", () => {
  refaire("taux.actualisation", ([m, a, r]) => fois(a, m, (x) => x / (1 + r / 100)));
  refaire("taux.interets-simples", ([m, r, j]) => m * 1e6 * (r / 100) * (j / 360));
  refaire("taux.zero-coupon", ([, a, p]) => racine((x) => p * fois(a, 1, (y) => y * (1 + x / 100)) - 100, 0, 50));
  refaire("taux.prix-obligation", ([, c, a, y]) => fois(a, 100, (v) => (v + c) / (1 + y / 100)));
  refaire("taux.forward", ([a, , b]) => racine((f) => (1 + a / 100) * (1 + f / 100) - (1 + b / 100) ** 2, -5, 30));
  refaire("taux.sensibilite", ([m, d, pb]) => m * 1e6 * d * (pb / 1e4));
  refaire("taux.duration", ([, c, y]) => {
    // La duration est aussi moins l'élasticité du prix au taux continu.
    const prix = (z: number) => c * Math.exp(-z) + (100 + c) * Math.exp(-2 * z), z = Math.log(1 + y / 100), e = 1e-5;
    return -(Math.log(prix(z + e)) - Math.log(prix(z - e))) / (2 * e);
  });
  refaire("taux.swap-pair", (n) => {
    // Le taux qui rend la jambe fixe égale à la jambe variable, flux par flux.
    const f = n.slice(0, -2), dn = f[f.length - 1];
    return racine((s) => f.reduce((x, d) => x + (d * s) / 100, 0) - (1 - dn), 0, 30);
  });
  refaire("taux.dv01", ([m, ...n]) => n.slice(0, -2).reduce((s, d) => s + m * 1e6 * 1e-4 * d, 0));
  refaire("taux.valeur-swap", ([k, m, s, a], q) => (q.enonce.includes("Tu paies") ? s - k : k - s) / 100 * m * 1e6 * a);
  refaire("taux.bootstrap", ([a, , b]) => {
    const d1 = 1 / (1 + a / 100);
    return racine((d2) => (b / 100) * (d1 + d2) + d2 - 1, 0, 2);
  });
  refaire("taux.convexite", ([d, c, pb], q) => { const y = (q.enonce.includes("montent") ? pb : -pb) / 1e4; return 100 * (-d * y + 0.5 * c * y * y); });
  refaire("taux.caplet", ([m, , tau, t, v, d]) => m * 1e6 * tau * d * esperance((z) => Math.max(z, 0)) * v * 1e-4 * Math.sqrt(t), 1e-5);
  refaire("taux.swaption", ([m, t, a, v]) => m * 1e6 * a * esperance((z) => Math.max(z, 0)) * v * 1e-4 * Math.sqrt(t), 1e-5);
  refaire("taux.hull-white-ecart", ([a, v, t]) => {
    let s = 0;
    const pas = 1e-3;
    for (let u = pas / 2; u < t; u += pas) s += v * v * Math.exp(-2 * a * (t - u)) * pas;
    return Math.sqrt(s);
  }, 1e-5);
  refaire("taux.vasicek", ([a, b, r, t]) => fois(200_000, r, (x) => x + a * (b - x) * (t / 200_000)), 2e-4);
  refaire("taux.futures", ([v, , t]) => {
    // HJM : la dérive du taux forward d'échéance u est σ² × (u − s). On l'intègre jusqu'à t, puis on moyenne sur [t, t + 1/4].
    const pas = 400;
    let x = 0;
    for (let i = 0; i < pas; i++) for (let j = 0; j < pas; j++) x += (t + (0.25 * (j + 0.5)) / pas - (t * (i + 0.5)) / pas) * (t / pas) / pas;
    return (v * 1e-4) ** 2 * x * 1e4;
  });
});

describe("valorisation", () => {
  refaire("valo.resultat", ([k, p, fin], q) => (q.enonce.includes("call") ? (fin > k ? fin - k : 0) : fin < k ? k - fin : 0) - p);
  refaire("valo.parite", ([s, k, p, d]) => racine((c) => c + k * d - p - s, -50, 300));
  refaire("valo.terme", ([s, r, q, t], x) => s * fois(20_000, 1, (y) => y * (1 + ((r - q) * (x.enonce.includes("6 mois") ? 0.5 : t)) / 100 / 20_000)), 1e-4);
  refaire("valo.call-spread", ([q, k1, , k2, fin]) => { let x = 0; for (let k = k1; k < k2; k++) if (fin > k) x += q; return x; });
  refaire("valo.proba-neutre", ([u, d, r]) => racine((p) => p * (1 + u / 100) + (1 - p) * (1 - d / 100) - (1 + r / 100), 0, 1));
  refaire("valo.arbre", ([s, u, d, r]) => {
    // Par réplication : des actions et du cash, sans probabilité.
    const haut = s * (1 + u / 100), bas = s * (1 - d / 100), delta = (haut - s) / (haut - bas);
    return delta * s - (delta * bas) / (1 + r / 100);
  });
  refaire("valo.replication", ([haut, bas, k], q) => {
    const g = (x: number) => (q.enonce.includes("call") ? Math.max(x - k, 0) : Math.max(k - x, 0));
    return racine((d) => d * (haut - bas) - (g(haut) - g(bas)), -2, 2);
  });
  refaire("valo.d1", ([s, k, v, t, r]) => {
    const e = v / 100 * Math.sqrt(t), d2 = (Math.log((s * Math.exp((r / 100) * t)) / k) - (e * e) / 2) / e;
    return d2 + e;
  });
  refaire("valo.gamma-theta", ([q, g, th, m]) => { let x = 0; const pas = 1000; for (let i = 0; i < pas; i++) x += g * ((i + 0.5) / pas) * m * (m / pas); return q * (x + th); });
  refaire("valo.seuil", ([v, s]) => Math.sqrt((s * s * (v / 100) ** 2) / 252));
  refaire("valo.vega", ([s, v, t]) => {
    const call = (x: number) => { const e = (x / 100) * Math.sqrt(t); return esperance((z) => Math.max(s * Math.exp(e * z - (e * e) / 2) - s, 0), 2e-3); };
    return (call(v + 0.5) - call(v - 0.5));
  }, 2e-3);
  refaire("valo.monte-carlo", ([m, e]) => 1.96 * Math.sqrt((e * e) / m));
  refaire("valo.put-americain", ([s, m, r, k]) => {
    // Les six états écrits un par un.
    const u = 1 + m / 100, d = 1 - m / 100, a = 1 + r / 100, p = (a - d) / (u - d), g = (x: number) => Math.max(k - x, 0);
    const haut = Math.max(g(s * u), (p * g(s * u * u) + (1 - p) * g(s * u * d)) / a), bas = Math.max(g(s * d), (p * g(s * u * d) + (1 - p) * g(s * d * d)) / a);
    return Math.max(g(s), (p * haut + (1 - p) * bas) / a);
  });
  refaire("valo.vol-terme", ([a, t, b, u]) => racine((x) => a * a * t + x * x * (u - t) - b * b * u, 0, 500));
  refaire("valo.margrabe", ([a, b, r]) => Math.sqrt((a - r * b) ** 2 + (1 - r * r) * b * b));
  refaire("valo.ito", ([m, v], q) => {
    // ln E[S^k] est linéaire en temps : sa pente est la dérive.
    const k = q.enonce.includes("1/S") ? -1 : q.enonce.includes("S²") ? 2 : 3, s = v / 100, mu = m / 100, t = 0.5;
    return (100 * Math.log(esperance((z) => Math.exp(k * ((mu - (s * s) / 2) * t + s * Math.sqrt(t) * z))))) / t;
  }, 1e-5);
  refaire("valo.swap-variance", ([k, v, r]) => (v / (2 * k)) * (r - k) * (r + k));
  refaire("valo.reflexion", ([, s, b, t]) => 2 * esperance((z) => (z * s * Math.sqrt(t) >= b ? 1 : 0), 1e-4), 2e-4);
});

describe("risque", () => {
  refaire("risque.var-normale", (n) => n[0] * 1000 * (n[1] / 100) * n[n.length - 1]);
  refaire("risque.horizon", ([v, j]) => Math.sqrt(Array.from({ length: j }, () => v * v).reduce((a, b) => a + b, 0)));
  refaire("risque.var-historique", ([, ...n], q) => {
    const k = Number(/exactement (\d+) fois/.exec(q.enonce)![1]), l = n.slice(0, k + 2);
    expect(n[k + 2]).toBeCloseTo(100 - (100 * k) / nombres(q)[0], 9);
    return l.find((x) => l.filter((y) => y > x).length === k)!;
  });
  refaire("risque.perte-attendue", ([e, p, l]) => e * 1000 * (p / 100) * (l / 100));
  refaire("risque.es-historique", ([jours, ...n]) => { const k = jours * 0.025; return n.slice(0, k).reduce((a, b) => a + b, 0) / k; });
  refaire("risque.agregation", ([a, b, r]) => Math.sqrt((a + r * b) ** 2 + (1 - r * r) * b * b));
  refaire("risque.var-delta", (n) => n[0] * n[1] * ((n[2] * n[3]) / 100) * n[n.length - 1]);
  refaire("risque.choc-gamma", ([d, g, c]) => { let x = 0; const pas = 1000; for (let i = 0; i < pas; i++) x += (d - g * ((i + 0.5) / pas) * c) * (c / pas); return x; });
  refaire("risque.es-normale", (n) => {
    // Moyenne des pertes au-delà du quantile, par intégration.
    const s = n[0], a = n[1], z = n[n.length - 1];
    let x = 0;
    const pas = 1e-4;
    for (let y = z + pas / 2; y < 10; y += pas) x += y * Math.exp((-y * y) / 2) * pas;
    return (s * x) / Math.sqrt(2 * Math.PI) / (1 - a / 100);
  }, 1e-5);
  refaire("risque.contribution", ([a, b, r]) => {
    // Euler : la dérivée de la VaR totale quand A grossit.
    const v = (x: number) => Math.sqrt((x * a) ** 2 + b * b + 2 * r * x * a * b), e = 1e-4;
    return (v(1 + e) - v(1 - e)) / (2 * e);
  });
  refaire("risque.sans-depassement", ([a, j]) => fois(j, 1, (x) => (x * a) / 100));
  refaire("risque.defaut-spread", ([s, l, t]) => 100 * (1 - fois(100_000, 1, (x) => x * (1 - (((s / 1e4) / (l / 100)) * t) / 100_000))), 1e-4);
  refaire("risque.cva", ([e, t, s, l]) => {
    let x = 0;
    const lambda = s / 1e4 / (l / 100), pas = t / 10_000;
    for (let u = pas / 2; u < t; u += pas) x += (l / 100) * e * 1e6 * lambda * Math.exp(-lambda * u) * pas;
    return x;
  }, 1e-5);
  refaire("risque.frtb", ([, a, , b, , c]) => Math.hypot(a, b, c, c));
  refaire("risque.ewma", ([v, l, r]) => Math.sqrt(v * v + (1 - l) * (r * r - v * v)));
  refaire("risque.kupiec", ([a, x, j]) => { const f = x / j, p = 1 - a / 100; return 2 * j * (f * Math.log(f / p) + (1 - f) * Math.log((1 - f) / (1 - p))); });
});

it("chaque modèle de taux, de valorisation et de risque est refait", () => {
  const attendus = (["taux", "valorisation", "risque"] as const).flatMap((id) => PALIERS.flatMap((p) => METIER[id].paliers[p].map((m) => m.type)));
  expect([...faits].sort()).toEqual(attendus.sort());
});

it("chaque modèle donne des questions variées : on ne peut pas les retenir", () => {
  for (const [type, qs] of QUESTIONS) expect(new Set(qs.map((q) => q.enonce + (q.code ?? ""))).size, type).toBeGreaterThan(25);
});
