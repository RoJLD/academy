Deux séries de prix sans aucun rapport peuvent donner une régression superbe. C'est le piège le plus courant en finance quantitative.

## Stationnaire ou non

Une série est stationnaire (au sens faible) quand sa moyenne et sa variance ne changent pas avec le temps, et que le lien entre deux dates ne dépend que de leur écart.

Un prix ressemble à une **marche aléatoire** : P(t) = P(t − 1) + choc. Sa variance grandit avec le temps, il n'est pas stationnaire. Ses variations, elles, le sont à peu près.

On travaille donc sur les rendements, pas sur les prix.

## La régression fallacieuse

Régresse une marche aléatoire sur une autre, indépendante. Le R² est souvent élevé et la pente paraît très significative, alors qu'il n'y a aucun lien. Le test est faux, car il suppose des erreurs qui ne s'accumulent pas.

**Le signe d'alerte** : un R² élevé avec des résidus qui dérivent lentement au lieu d'osciller autour de zéro.

## Tester

- **ADF** : l'hypothèse nulle est la racine unitaire, donc la non-stationnarité. Rejeter plaide pour la stationnarité.
- **KPSS** : l'hypothèse nulle est la stationnarité. Rejeter plaide contre elle.

Les deux se complètent, car leurs hypothèses nulles sont opposées. Si aucun ne rejette, les données ne permettent pas de trancher.

## La cointégration

Deux séries non stationnaires sont cointégrées quand une combinaison des deux est stationnaire. L'image classique est celle d'une personne et de son chien en laisse : chacun erre, mais l'écart reste borné.

C'est le fondement du trading de paires. Régresser un prix sur l'autre a alors un sens, et ce sont les **résidus** qu'on teste. Les valeurs critiques ne sont pas celles de l'ADF ordinaire, car les résidus viennent d'une régression : c'est le test d'Engle et Granger.

Corrélation et cointégration sont deux choses différentes. Deux titres peuvent avoir des rendements très corrélés et des prix qui s'éloignent sans fin.

## Le retour à la moyenne

Si l'écart suit X(t) = φ X(t − 1) + choc, avec φ entre 0 et 1, un écart se réduit de moitié en ln(0,5)/ln(φ) périodes. Avec φ = 0,9, la demi-vie est d'environ **6,6** jours.
