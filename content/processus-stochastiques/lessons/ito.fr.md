La règle de dérivation habituelle ne suffit plus quand la trajectoire est aussi irrégulière qu'un brownien. La formule d'Itô ajoute le terme qui manque.

## D'où vient le terme en plus

Développe f(W + dW) à l'ordre 2 : f'(W) dW + ½ f''(W) (dW)². D'habitude, le carré est négligeable. Ici (dW)² = dt : il est du même ordre que la dérive, il faut le garder.

**df(W) = f'(W) dW + ½ f''(W) dt**

## La forme générale

Si dX = a dt + b dW et si f dépend de t et de X :

df = (∂f/∂t + a ∂f/∂x + ½ b² ∂²f/∂x²) dt + b ∂f/∂x dW

Pour calculer, retiens la table : dt × dt = 0, dt × dW = 0, dW × dW = dt.

## Deux exemples à savoir refaire

**Le carré.** f(x) = x² donne d(W²) = 2W dW + dt. En prenant l'espérance, E[W(t)²] = t. On retrouve la variance.

En intégrant : ∫ W dW de 0 à T vaut **(W(T)² − T)/2**, et non W(T)²/2.

**L'exponentielle.** Pour f(x) = exp(σx), df = σ f dW + ½ σ² f dt. L'espérance de exp(σW(t)) vaut donc **exp(σ²t/2)**, et non 1.

C'est l'inégalité de Jensen : la moyenne d'une fonction convexe dépasse la fonction de la moyenne.

## L'intégrale d'Itô

∫ f dW a une espérance nulle, sous des conditions d'intégrabilité, car on multiplie chaque accroissement par une valeur connue **avant** lui. En finance, c'est naturel : on choisit sa position avant le mouvement du prix.

Sa variance est donnée par l'isométrie d'Itô : **Var(∫ f dW) = E[∫ f² dt]**.

**Exemple.** ∫ t dW de 0 à 1 est normale, de moyenne 0 et de variance ∫ t² dt = **1/3**.

## Le produit

d(XY) = X dY + Y dX + dX dY. Le dernier terme est nul si l'un des deux n'a pas de partie en dW.
