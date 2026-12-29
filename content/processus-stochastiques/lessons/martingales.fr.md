Une martingale est un jeu équitable : la meilleure prévision de demain est la valeur d'aujourd'hui.

E[M(t) | tout ce qu'on sait à la date s] = M(s), pour s < t

## Trois exemples

- W(t)
- W(t)² − t
- exp(σW(t) − σ²t/2)

Dans les deux derniers, on retire exactement la tendance qu'Itô a fait apparaître. En pratique, un processus sans terme en dt est une martingale, sous des conditions d'intégrabilité.

## S'arrêter ne change rien

On ne bat pas un jeu équitable en choisissant bien le moment d'arrêter, tant que l'arrêt et les gains restent bornés : E[M(arrêt)] = M(0).

**Exemple.** On part de 0 et on s'arrête en a ou −b. Avec p la probabilité d'atteindre a :

- W est une martingale : p × a − (1 − p) × b = 0, donc p = b/(a + b).
- W² − t aussi : la durée moyenne est E[W²] à l'arrêt, soit p a² + (1 − p) b² = a × b.

Deux lignes remplacent une équation différentielle.

**Pourquoi la condition compte.** « Je m'arrête dès que je gagne 1 » finit presque sûrement par arriver, et le gain vaut alors 1, pas 0. Mais il faut un temps d'attente d'espérance infinie et accepter des pertes sans limite.

## Le lien avec les prix

Sans opportunité d'arbitrage, il existe une probabilité, dite **risque-neutre**, sous laquelle les prix actualisés sont des martingales. Le prix d'un produit est l'espérance actualisée de son paiement :

Prix = exp(−rT) × E*[paiement]

Sous cette probabilité, une action sans dividende a pour rendement moyen le taux sans risque r, pas μ. C'est pourquoi μ n'apparaît pas dans Black-Scholes : la couverture élimine l'exposition à la tendance.

**Exemple.** Une option qui paie 1 si S(T) > K vaut exp(−rT) × N(d₂). Avec S = K = 100, r = 0, σ = 20 % et T = 1 an, d₂ = −0,1 et le prix est d'environ **0,46**. Il est sous 0,5, car la médiane de S est sous 100.

## Changer de probabilité

Le théorème de Girsanov dit ce que ce changement fait à un brownien : il modifie sa **dérive**, pas sa volatilité. La volatilité est la même dans les deux mondes ; c'est elle qu'on peut lire dans les trajectoires.

La probabilité risque-neutre n'est pas une prévision. Elle mélange les chances réelles et le prix que le marché attache au risque.
