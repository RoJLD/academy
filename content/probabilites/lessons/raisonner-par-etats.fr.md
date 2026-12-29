Quand une expérience se répète jusqu'à un événement, ne somme pas une série infinie. Nomme les situations possibles, puis regarde ce que fait **un seul pas**.

## La méthode

1. Liste les états qui résument tout ce qui compte.
2. Écris une équation par état : 1 pas, plus la moyenne de la suite.
3. Résous depuis l'état de départ.

**Exemple : le premier pile.** Soit E le nombre moyen de lancers. On lance une fois, puis on recommence avec la probabilité 1/2 : E = 1 + E/2, donc E = **2**.

## Attendre un motif

**Deux piles de suite.** Deux états : rien d'acquis (E₀), un pile acquis (E₁).

- E₀ = 1 + ½ E₁ + ½ E₀
- E₁ = 1 + ½ × 0 + ½ E₀

La première donne E₀ = 2 + E₁, la seconde E₁ = 1 + E₀/2. D'où E₀ = **6**.

**Pile puis face.** Une fois le pile obtenu, un nouveau pile ne fait rien perdre : on garde un pile acquis. On attend 2 lancers pour le pile, puis 2 pour la face, soit **4**.

Les deux motifs ont la même probabilité sur deux lancers donnés, 1/4. Leur attente diffère, car un échec sur « pile, pile » remet à zéro.

## La ruine du joueur

Tu as k euros et tu joues 1 euro à pile ou face, jusqu'à 0 ou N euros. Soit p(k) la probabilité d'atteindre N.

p(k) = ½ p(k − 1) + ½ p(k + 1), avec p(0) = 0 et p(N) = 1. Chaque valeur est la moyenne de ses voisines, donc p est une droite : p(k) = **k/N**.

La durée moyenne de la partie est **k(N − k)**. Avec 10 euros et un objectif de 20, on gagne une fois sur deux, après 100 parties en moyenne.

Le résultat k/N se retrouve sans calcul : le jeu est équitable, donc ta fortune moyenne à la fin vaut ta fortune de départ. N × p(k) = k.

## À l'oral

Dessine les états et les flèches avant d'écrire les équations. Un état oublié se voit sur le dessin.
