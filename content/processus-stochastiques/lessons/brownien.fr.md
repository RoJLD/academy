Le mouvement brownien est la limite d'une marche aléatoire dont les pas deviennent très petits et très nombreux.

## La définition

W est un mouvement brownien standard si :

- W(0) = 0 ;
- ses accroissements sur des intervalles disjoints sont indépendants ;
- W(t) − W(s) suit une loi normale de moyenne 0 et de variance t − s ;
- ses trajectoires sont continues.

## Les moments à connaître

- E[W(t)] = 0 et Var(W(t)) = t
- Cov(W(s), W(t)) = **min(s, t)**

**Pourquoi le minimum ?** Pour s < t, écris W(t) = W(s) + un accroissement indépendant. Il ne reste que Var(W(s)) = s.

**Exemple.** Var(W(1) + W(2)) = 1 + 2 + 2 × 1 = **5**.

L'écart-type croît comme √t. C'est pour cela qu'on multiplie une volatilité par la racine du temps.

## Des trajectoires très irrégulières

Une trajectoire est continue, mais presque sûrement dérivable nulle part. Sur un pas dt, W bouge d'environ √dt, bien plus que dt.

En additionnant les carrés des petits mouvements entre 0 et t, on obtient t, sans hasard à la limite. C'est la **variation quadratique**, et on la résume par (dW)² = dt.

## Sortir d'un couloir

On part de 0 et on s'arrête en a ou en −b.

- Probabilité de toucher a d'abord : **b/(a + b)**
- Durée moyenne : **a × b**

**Exemple.** Avec a = 1 et b = 3, on touche 1 d'abord trois fois sur quatre, en 3 unités de temps en moyenne. C'est la ruine du joueur en temps continu.

## Le maximum

Par symétrie autour du premier passage en a, on obtient le principe de réflexion :

P(le maximum sur [0, t] dépasse a) = **2 × P(W(t) > a)**

**Exemple.** La probabilité de toucher 1 avant la date 1 est 2 × 0,159 ≈ 0,32. C'est l'idée derrière le prix des options à barrière.
