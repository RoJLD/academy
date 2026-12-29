L'espérance est la moyenne pondérée par les probabilités. Sa force tient en une ligne : **E[X + Y] = E[X] + E[Y], même si X et Y sont dépendantes.**

## Découper en indicatrices

Une indicatrice vaut 1 si un événement arrive, 0 sinon. Son espérance est la probabilité de l'événement. Pour compter combien de choses arrivent en moyenne, on additionne des probabilités.

**Exemple.** On distribue au hasard n chapeaux à leurs n propriétaires. Chacun reçoit le sien avec la probabilité 1/n. Le nombre moyen de chapeaux bien rendus est n × 1/n = **1**, quel que soit n. Les événements sont dépendants, et cela ne change rien.

## Trois lois à connaître

- **Binomiale** (n essais, succès p) : espérance np, variance np(1 − p).
- **Géométrique** (nombre d'essais jusqu'au premier succès, celui-ci compris) : espérance 1/p.
- **Uniforme sur [0, 1]** : espérance 1/2, variance 1/12.

**Exemple.** Il faut en moyenne 6 lancers pour voir un six.

**Exemple : le collectionneur.** Combien de lancers pour voir les six faces ? Quand il en manque k, un lancer en apporte une nouvelle avec la probabilité k/6, donc il faut 6/k lancers en moyenne. Total : 6 × (1/6 + 1/5 + 1/4 + 1/3 + 1/2 + 1) = **14,7**.

## La variance

Var(X) = E[X²] − E[X]², et Var(aX + b) = a² Var(X).

Var(X + Y) = Var(X) + Var(Y) + 2 Cov(X, Y). Contrairement à l'espérance, la variance ne s'additionne que si la covariance est nulle.

**Exemple.** L'écart-type de la moyenne de n observations indépendantes est σ/√n. Pour diviser l'erreur par deux, il faut quatre fois plus de données.

## Une espérance pour décider

**Exemple.** Tu lances un dé et tu gagnes sa valeur. Tu peux le relancer une fois, mais tu dois alors garder le second résultat. Le second lancer vaut 3,5 en moyenne : garde 4, 5 ou 6, relance sinon.

Valeur du jeu : 1/2 × 5 + 1/2 × 3,5 = **4,25**.

On part toujours de la fin : la valeur de la dernière étape fixe le seuil de la précédente.
