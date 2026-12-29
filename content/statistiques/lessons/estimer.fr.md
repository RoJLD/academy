Un chiffre calculé sur un échantillon est lui-même aléatoire. Un autre échantillon en aurait donné un autre. La première question est donc toujours : de combien pourrait-il bouger ?

## L'erreur-type

Pour n observations indépendantes d'écart-type σ, l'écart-type de la moyenne est **σ/√n**.

**Exemple.** n = 100 et σ = 2 : l'erreur-type vaut 2/10 = 0,2.

Pour diviser l'erreur par 2, il faut 4 fois plus de données. Pour la diviser par 10, 100 fois plus.

## L'intervalle de confiance

Pour un grand échantillon, l'intervalle à 95 % est la moyenne ± 1,96 erreur-type. Dans l'exemple : ± 0,39.

**Ce qu'il veut dire.** Si on répétait l'expérience, environ 95 % des intervalles ainsi construits contiendraient la vraie valeur.

**Ce qu'il ne veut pas dire.** « La vraie valeur a 95 % de chances d'être dans cet intervalle-ci. » La vraie valeur est fixe ; c'est l'intervalle qui varie.

## Biais et variance

Un estimateur se trompe de deux façons : à côté en moyenne (biais), ou dispersé (variance).

Erreur quadratique moyenne = biais² + variance.

Un estimateur un peu biaisé peut donc être meilleur qu'un estimateur sans biais. C'est l'idée de la régularisation.

**Pourquoi n − 1 ?** La variance d'échantillon divise par n − 1, car les écarts sont mesurés autour de la moyenne de l'échantillon, qui est plus proche des données que la vraie moyenne. Diviser par n sous-estimerait la variance.

## Un ordre de grandeur utile en finance

Un ratio de Sharpe annuel estimé sur T années a une erreur-type d'environ 1/√T, quand il est faible et que les rendements sont indépendants.

Avec 4 ans d'historique, l'erreur-type est de 0,5. Un Sharpe mesuré de 0,8 n'est donc pas distinguable de zéro à 95 %, car 0,8 < 1,96 × 0,5 = 0,98.
