Tester, c'est supposer qu'il ne se passe rien, puis demander si les données restent plausibles.

## La p-valeur

La p-valeur est la probabilité d'observer un résultat au moins aussi extrême, **si l'hypothèse nulle est vraie**.

Ce n'est pas la probabilité que l'hypothèse nulle soit vraie. La confusion est la même que dans Bayes : P(données | H₀) n'est pas P(H₀ | données).

**Exemple.** On lance 100 fois une pièce et on obtient 60 piles. Sous l'hypothèse d'une pièce équilibrée, l'écart-type est √(100 × 0,25) = 5. L'écart observé vaut 10, soit 2 écarts-types. La p-valeur est d'environ 5 % : à la limite, pas une preuve.

## Deux façons de se tromper

- **Première espèce** : rejeter à tort. Sa probabilité est le seuil choisi, souvent 5 %.
- **Seconde espèce** : passer à côté d'un effet réel. La **puissance** est la probabilité de ne pas le manquer.

Avec peu de données, la puissance est faible. « Non significatif » veut alors dire « on ne sait pas », et non « pas d'effet ».

À l'inverse, avec beaucoup de données, un effet minuscule devient significatif. Donne toujours la taille de l'effet avec la p-valeur.

## Tester beaucoup, trouver toujours

Teste 20 idées sans valeur au seuil de 5 %. La probabilité qu'au moins une paraisse bonne est 1 − 0,95²⁰ ≈ **64 %**.

C'est le problème central d'un backtest : la meilleure de cent stratégies est bonne surtout parce qu'on en a essayé cent.

Deux corrections :

- **Bonferroni** : diviser le seuil par le nombre de tests. Simple et sévère.
- **Benjamini-Hochberg** : contrôler la part de fausses découvertes parmi celles qu'on retient. Moins sévère.

Dans tous les cas, il faut compter les essais, y compris ceux qu'on a abandonnés.

## À l'oral

Annonce dans l'ordre : l'hypothèse nulle, la statistique, sa loi sous cette hypothèse, puis la conclusion avec la taille de l'effet.
