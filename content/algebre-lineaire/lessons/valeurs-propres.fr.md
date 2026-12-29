Un vecteur propre garde sa direction quand on lui applique la matrice : Av = λv. Le nombre λ, la valeur propre, dit de combien il est étiré.

## Les trouver vite en dimension 2

Deux raccourcis valent pour toute matrice carrée :

- la **somme** des valeurs propres est la trace, la somme de la diagonale ;
- leur **produit** est le déterminant.

**Exemple.** A = [[2, 1], [1, 2]]. Trace 4, déterminant 3 : deux nombres de somme 4 et de produit 3, donc **3 et 1**.

Les vecteurs propres : (1, 1) est envoyé sur (3, 3), et (1, −1) sur (1, −1).

En général, λ est racine de λ² − trace × λ + déterminant = 0.

## Les matrices symétriques

Une matrice symétrique réelle a des valeurs propres **réelles** et des vecteurs propres qu'on peut choisir **perpendiculaires**. C'est le théorème spectral :

A = QDQᵀ, avec D diagonale et Q orthogonale (QᵀQ = I).

Géométriquement : on tourne, on étire le long des axes, on tourne en sens inverse.

## Pourquoi c'est utile

**Les puissances.** Aᵏ a les mêmes vecteurs propres, avec les valeurs λᵏ. Pour l'exemple, A¹⁰ a pour valeurs propres 3¹⁰ = 59 049 et 1.

**La stabilité.** Un système x(t + 1) = Ax(t) revient vers 0, quel que soit son départ, quand toutes les valeurs propres sont de module inférieur à 1.

**L'inverse.** A⁻¹ a pour valeurs propres 1/λ. Une valeur propre proche de 0 rend donc l'inverse énorme et instable.

## Un cas à connaître

La matrice n × n qui porte 1 sur la diagonale et ρ partout ailleurs a pour valeurs propres :

- 1 + (n − 1)ρ, une fois ;
- 1 − ρ, n − 1 fois.

Elle décrit n actifs également corrélés. Comme aucune valeur propre ne peut être négative dans une corrélation, il faut **ρ ≥ −1/(n − 1)**. Trois actifs ne peuvent pas avoir deux à deux une corrélation de −0,9.
