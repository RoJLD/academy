La variance d'un portefeuille de poids w est **wᵀΣw**, où Σ est la matrice de covariance. Une variance ne peut pas être négative : tout part de là.

## Semi-définie positive

Σ est symétrique et wᵀΣw ≥ 0 pour tout w. On dit qu'elle est **semi-définie positive**. C'est équivalent à : toutes ses valeurs propres sont positives ou nulles.

**Exemple.** [[1, 2], [2, 1]] peut-elle être une covariance ? Trace 2, déterminant −3 : les valeurs propres sont 3 et −1. **Non.** Le portefeuille (1, −1) aurait une variance de 1 + 1 − 4 = −2.

**Exemple.** [[1, 0,9], [0,9, 1]] a pour valeurs propres 1,9 et 0,1. **Oui.**

En dimension 2, il suffit que les variances soient positives ou nulles et que le déterminant le soit aussi, ce qui revient à |ρ| ≤ 1.

## La variance d'un portefeuille

**Exemple.** Deux actifs de volatilité 20 %, corrélés à 0,5, à parts égales.

Variance = 0,25 × 0,04 + 0,25 × 0,04 + 2 × 0,25 × 0,5 × 0,04 = 0,03. La volatilité est √0,03 ≈ **17,3 %**, au lieu de 20 %.

Une valeur propre nulle signale un portefeuille sans risque : des actifs redondants.

## L'analyse en composantes principales

Les vecteurs propres de Σ sont des portefeuilles non corrélés entre eux. Chaque valeur propre est la variance du sien. La première composante est la direction, de norme 1, qui varie le plus.

La part expliquée est λ / somme des λ. Sur une courbe de taux, les trois premières composantes se lisent d'ordinaire comme niveau, pente et courbure.

## Simuler des variables corrélées

On écrit Σ = LLᵀ, avec L triangulaire inférieure : c'est la **factorisation de Cholesky**. Si Z est un vecteur de normales indépendantes de variance 1, alors LZ a pour covariance Σ.

**Exemple.** Pour deux variables de variance 1 et de corrélation ρ :

- X₁ = Z₁
- X₂ = ρZ₁ + √(1 − ρ²) Z₂

La variance de X₂ est ρ² + 1 − ρ² = 1, et sa covariance avec X₁ est ρ.

## Quand il y a trop d'actifs

Avec T observations et n actifs, la covariance empirique, calculée autour de la moyenne, a un rang d'au plus T − 1. Si n dépasse ce nombre, elle n'est pas inversible, et l'optimisation de portefeuille échoue. Même avant ce seuil, ses petites valeurs propres sont sous-estimées et l'optimiseur se jette dessus. On la **rétracte** vers une matrice plus simple.
