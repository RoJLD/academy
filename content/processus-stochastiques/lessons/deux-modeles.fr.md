Deux équations couvrent la plupart des questions : l'une pour les prix, l'autre pour ce qui revient vers une moyenne.

## Le brownien géométrique

dS = μS dt + σS dW

Les rendements ont une moyenne et une volatilité constantes. Pour le résoudre, applique Itô au logarithme :

d(ln S) = (μ − σ²/2) dt + σ dW

Le membre de droite ne dépend plus de S. On intègre :

**S(t) = S(0) × exp((μ − σ²/2)t + σW(t))**

S suit une loi lognormale et reste positif.

## Moyenne et médiane

- Moyenne : E[S(t)] = S(0) exp(μt)
- Médiane : S(0) exp((μ − σ²/2)t)

**Exemple.** μ = 8 % et σ = 40 %. La moyenne monte d'environ 8,3 % en un an. La médiane ne bouge pas, car σ²/2 = 8 %. Une trajectoire sur deux finit donc sous son point de départ, malgré une espérance positive : quelques très bonnes trajectoires tirent la moyenne.

C'est la même différence qu'entre moyenne arithmétique et moyenne géométrique des rendements.

## Le retour à la moyenne

Le processus d'Ornstein-Uhlenbeck, ou modèle de Vasicek pour les taux :

dX = κ(θ − X) dt + σ dW

θ est le niveau d'équilibre et κ la vitesse de rappel. Plus X est loin de θ, plus il est ramené fort.

- Moyenne : E[X(t)] = θ + (X(0) − θ) exp(−κt)
- Demi-vie d'un écart : **ln 2 / κ**
- Variance à long terme : **σ²/(2κ)**

**Exemple.** κ = 2 par an et σ = 0,4 : la demi-vie est d'environ 0,35 an, soit 4 mois. L'écart-type à long terme est √(0,16/4) = 0,2.

La variance d'un brownien grandit sans fin. Celle-ci plafonne : c'est ce qui rend le modèle adapté à un taux, à une volatilité ou à un écart entre deux prix.

## Choisir

- Un prix d'action : brownien géométrique, au moins en première approximation.
- Un spread, un taux, un logarithme de volatilité : retour à la moyenne.

Dis aussi ce que chacun rate. Le premier ignore les sauts et suppose une volatilité constante. Le second peut devenir négatif.
