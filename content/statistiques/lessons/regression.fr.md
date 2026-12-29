La régression linéaire cherche la droite Y = α + βX qui rend la somme des carrés des erreurs la plus petite.

## Les trois formules à savoir

- Pente : **β = Cov(X, Y) / Var(X)**
- Ordonnée : α = moyenne(Y) − β × moyenne(X). La droite passe par le point moyen.
- Avec une seule variable : **R² = ρ²**

La pente et la corrélation sont liées : β = ρ × σ(Y)/σ(X). La corrélation n'a pas d'unité ; la pente en a une.

**Exemple.** Un titre a une volatilité de 30 %, l'indice de 15 %, et leur corrélation est de 0,6. Le bêta vaut 0,6 × 30/15 = **1,2**. Le R² vaut 0,36 : l'indice explique 36 % de la variance du titre.

## Le piège des deux régressions

Régresser Y sur X puis X sur Y ne donne pas deux droites inverses. Le produit des deux pentes vaut ρ², et non 1.

**Exemple.** Avec des variables de même variance et ρ = 0,5, les deux pentes valent 0,5. Ce n'est pas 0,5 et 2.

## Ce que la corrélation ne dit pas

- Elle ne mesure que le lien **linéaire**. Si X est symétrique autour de 0 et Y = X², la corrélation est nulle alors que Y est entièrement déterminé par X.
- Elle ne dit rien de la cause.
- Elle est sensible à quelques points extrêmes.

## Les hypothèses, et ce qui casse

- **Variable oubliée, liée à X** : la pente est biaisée. C'est le problème le plus grave.
- **Erreurs de variance inégale ou liées entre elles** : la pente reste sans biais si X n'est pas lié aux erreurs, mais les erreurs-types habituelles sont fausses. On utilise des erreurs-types robustes.
- **Variables presque colinéaires** : les prévisions tiennent, mais chaque coefficient devient instable.

Ajouter une variable ne fait jamais baisser le R² sur l'échantillon. Un R² qui monte ne prouve donc rien : regarde les données que le modèle n'a pas vues.
