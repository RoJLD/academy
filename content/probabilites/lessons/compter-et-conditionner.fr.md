Avant tout calcul, pose deux questions : quels sont les cas possibles, et sont-ils équiprobables ? La plupart des erreurs viennent de la seconde.

## Compter les cas

Quand tous les cas ont la même chance, la probabilité est le nombre de cas favorables divisé par le nombre de cas possibles.

**Exemple.** On lance deux dés. La somme 7 s'obtient de 6 façons sur 36 : (1,6), (2,5), (3,4) et leurs symétriques. La probabilité est 6/36 = 1/6.

Le piège serait de compter les sommes, de 2 à 12, et de répondre 1/11. Les sommes ne sont pas équiprobables ; les couples de dés le sont.

Deux outils suffisent presque toujours :

- **L'ordre compte** : n × (n − 1) × … pour k tirages sans remise.
- **L'ordre ne compte pas** : on divise par k!. Choisir 2 cartes parmi 52 donne 52 × 51 / 2 = 1 326 mains.

## Passer par le contraire

« Au moins un » se calcule par « aucun ».

**Exemple.** Probabilité d'avoir au moins un six en quatre lancers : 1 − (5/6)⁴ = 1 − 625/1296 ≈ 0,518. Un peu plus d'une chance sur deux.

**Exemple.** Dans un groupe de 23 personnes, la probabilité que deux aient le même anniversaire dépasse 1/2 (environ 0,507). On calcule la probabilité que toutes les dates diffèrent : 365/365 × 364/365 × … × 343/365. Il y a 253 paires de personnes, c'est pour cela que 23 suffisent.

## Conditionner

P(A | B) = P(A et B) / P(B). Savoir que B est arrivé réduit l'univers à B ; on y compte de nouveau.

**Exemple.** On tire deux cartes sans remise. Probabilité qu'elles soient de la même couleur, rouge ou noire ? La première est quelconque. Il reste 51 cartes, dont 25 de sa couleur : 25/51.

**Exemple des trois cartes.** L'une a deux faces rouges, l'autre deux faces blanches, la dernière une de chaque. On en pose une au hasard et on voit du rouge. L'autre face est rouge avec la probabilité 2/3, et non 1/2 : on a vu l'une des trois faces rouges, à égalité de chances, et deux d'entre elles sont sur la carte rouge-rouge.

## À l'oral

1. Dis ce que tu comptes : « mes cas sont les couples ordonnés, tous équiprobables ».
2. Donne la fraction exacte avant l'approximation.
3. Vérifie l'ordre de grandeur sur un cas extrême.
