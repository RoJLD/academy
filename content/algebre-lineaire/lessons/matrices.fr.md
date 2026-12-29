Une matrice est une transformation : elle prend un vecteur et en rend un autre. Ses colonnes sont les images des vecteurs de base.

On note ici une matrice ligne par ligne : [[a, b], [c, d]] a pour première ligne a, b et pour seconde ligne c, d.

## Le produit

Le coefficient (i, j) de AB est la ligne i de A fois la colonne j de B. Appliquer AB à un vecteur, c'est appliquer B, puis A.

L'ordre compte : en général, AB ≠ BA. Et (AB)ᵀ = BᵀAᵀ : l'ordre s'inverse.

## Le déterminant

Pour [[a, b], [c, d]], le déterminant est **ad − bc**.

Il mesure le facteur par lequel la transformation multiplie les surfaces. S'il est nul, le plan est écrasé sur une droite : l'information est perdue, la matrice n'a pas d'inverse.

- det(AB) = det(A) × det(B)
- det(A⁻¹) = 1/det(A)
- det(kA) = kⁿ det(A) pour une matrice n × n

## L'inverse

En dimension 2, on échange la diagonale, on change le signe du reste et on divise par le déterminant :

[[a, b], [c, d]]⁻¹ = 1/(ad − bc) × [[d, −b], [−c, a]]

**Exemple.** A = [[2, 1], [1, 1]] a pour déterminant 1. Son inverse est [[1, −1], [−1, 2]]. Vérifie toujours en multipliant.

Et (AB)⁻¹ = B⁻¹A⁻¹ : on défait dans l'ordre inverse.

## Le rang

Le rang est le nombre de colonnes indépendantes. Une matrice n × n est inversible quand son rang vaut n.

**Exemple.** [[1, 2], [2, 4]] a pour rang 1 : la seconde colonne est le double de la première. Son déterminant est 4 − 4 = 0.

## En pratique

Pour résoudre Ax = b, un programme ne calcule pas A⁻¹. Il factorise A, ce qui est plus rapide et plus précis. C'est une bonne chose à dire en entretien.
