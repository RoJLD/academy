Une bonne approximation vaut une réponse, à condition de dire dans quel sens elle se trompe.

## Racines carrées

Pars du carré le plus proche : √(a² + d) ≈ a + d/(2a).

- √50 ≈ 7 + 1/14 ≈ **7,07** (valeur exacte 7,0711)
- √27 ≈ 5 + 2/10 = **5,2** (valeur exacte 5,196)

L'approximation est toujours un peu trop grande.

À connaître : √2 ≈ 1,414, √3 ≈ 1,732, √252 ≈ 15,87.

## Exponentielle et logarithme

Pour x petit, e^x ≈ 1 + x + x²/2, et ln(1 + x) ≈ x − x²/2.

- e^0,1 ≈ 1 + 0,1 + 0,005 = **1,105**
- ln(1,05) ≈ 0,05 − 0,00125 = **0,0488**

À connaître : ln 2 ≈ 0,693, e ≈ 2,718.

## Intérêts composés

**Règle de 72.** Un capital placé à r % double en 72/r années environ. À 6 %, il faut 12 ans (valeur exacte 11,9).

1,05¹⁰ : dix fois ln(1,05) donne 0,488, et e^0,488 ≈ **1,63**. Répondre 1,50 oublierait les intérêts des intérêts.

## Volatilité

La volatilité croît comme la racine du temps. Avec 252 jours de bourse, on divise la volatilité annuelle par √252, soit environ 16.

- 16 % par an ≈ **1 % par jour**
- 32 % par an ≈ 2 % par jour

Cette règle suppose des rendements indépendants, de même variance.

## Une option à la monnaie

Sans taux ni dividende, un call à la monnaie vaut environ 0,4 × S × σ × √T.

Avec S = 100, σ = 20 % et T = 1 an : 0,4 × 100 × 0,2 = **8** (Black-Scholes donne 7,97). Le 0,4 vient de 1/√(2π) ≈ 0,399. La formule reste bonne tant que σ√T est petit.
