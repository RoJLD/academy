La bibliothèque standard fournit des conteneurs et des algorithmes déjà testés. Les templates permettent d'écrire les tiens, pour tous les types à la fois.

## Choisir un conteneur

- `std::vector` : un bloc de mémoire continu. **C'est le choix par défaut.** Accès direct immédiat, ajout à la fin rapide en moyenne.
- `std::map` : un arbre trié par clé. Recherche en O(log n), parcours dans l'ordre.
- `std::unordered_map` : une table de hachage. Recherche en O(1) en moyenne, sans ordre.
- `std::array` : une taille fixe connue à la compilation, sans allocation.

**Les invalidations.** Quand un `vector` manque de place, il déménage : tes références et itérateurs vers ses éléments ne valent plus rien.

```cpp
std::vector<double> prix{100.0};
double& premier = prix[0];
prix.push_back(101.0);  // peut déménager
// lire « premier » ici serait un comportement indéfini
```

Si tu connais la taille d'avance, `prix.reserve(n)` évite ces déménagements.

## Préférer un algorithme à une boucle

```cpp
std::vector<double> dates{1.0, 2.0, 5.0, 10.0};

// première date qui n'est pas avant 3 ans
auto it = std::lower_bound(dates.begin(), dates.end(), 3.0);

double somme = std::accumulate(dates.begin(), dates.end(), 0.0);

std::sort(dates.begin(), dates.end(),
          [](double a, double b) { return a > b; });
```

Un intervalle va de `begin()` **inclus** à `end()` **exclu**. Si `lower_bound` ne trouve rien, il rend `end()`, qu'il ne faut pas lire.

**Le piège d'`accumulate` :** le type de la somme est celui de la valeur de départ. Avec `0` au lieu de `0.0`, elle est entière, et tes décimales disparaissent.

`lower_bound` cherche par dichotomie, en O(log n), à condition que la liste soit triée. C'est la bonne réponse à « comment trouver les deux dates qui encadrent t ? ».

## Une lambda

`[](double x) { return x * x; }` est une fonction sans nom. Entre les crochets, on dit ce qu'elle emporte : `[taux]` en prend une copie, `[&taux]` une référence. Une lambda gardée plus longtemps que la variable qu'elle référence lira une variable morte.

## Un template

```cpp
template <class Fonction>
double racine(Fonction f, double a, double b) {
    double fa = f(a);
    for (int i = 0; i < 100; ++i) {
        const double m = 0.5 * (a + b);
        const double fm = f(m);
        if (fa * fm <= 0.0) { b = m; }
        else { a = m; fa = fm; }
    }
    return 0.5 * (a + b);
}
```

Cette dichotomie marche avec n'importe quelle fonction, par exemple pour trouver une volatilité implicite. Le compilateur écrit une version par type utilisé.

## Template ou virtuel

- **Template** : le choix est fait à la compilation. L'appel peut être recopié sur place, donc très rapide. En échange, la compilation est plus longue et le code vit dans l'en-tête.
- **Virtuel** : le choix est fait à l'exécution. On peut mélanger des types différents dans une même liste, comme un portefeuille.

Dans un moteur Monte-Carlo, le gain calculé des millions de fois est un bon candidat pour un template. Le choix du produit, fait une fois, peut rester virtuel.

**En entretien**, on aime entendre que `vector` bat souvent `list`, même pour insérer au milieu : la mémoire continue se lit bien plus vite.
