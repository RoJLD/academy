Un programme C++ faux peut sembler marcher pendant des mois. Cette leçon donne les pièges qu'on cherche en entretien, et les outils qui les trouvent.

## Le comportement indéfini

Certaines erreurs n'ont aucun résultat prévu par le langage. Le compilateur a le droit de supposer qu'elles n'arrivent jamais. Le programme peut planter, donner un faux prix, ou marcher jusqu'au changement d'option de compilation.

- Lire hors d'un tableau : `v[v.size()]`.
- Lire une variable jamais initialisée : `double x;` puis `x + 1`.
- Garder une référence vers un objet détruit.
- Dépasser la capacité d'un `int`.

```cpp
const std::string& nom() {
    std::string s = "swap";
    return s;  // s meurt ici : la référence ne vaut rien
}
```

**L'outil :** compile tes tests avec les détecteurs. Ils arrêtent le programme sur la ligne fautive.

```sh
g++ -std=c++20 -g -fsanitize=address,undefined tests.cpp -o tests
```

Ils existent sous Linux et macOS. Le `g++` de Windows ne les fournit en général pas.

## Mettre const partout où c'est vrai

`const` sert au lecteur autant qu'au compilateur : ce qui ne change pas n'est plus à surveiller. Mets-le sur les références reçues, sur les méthodes qui ne modifient rien, et sur les variables calculées une seule fois.

## La mémoire proche va plus vite

Le processeur ne lit pas un nombre, mais une ligne de cache entière, souvent 64 octets, soit huit `double`. Parcourir des données qui se suivent est donc bien plus rapide que sauter d'un endroit à l'autre.

```cpp
// matrice n × m rangée ligne par ligne dans un seul vector
for (std::size_t i = 0; i < n; ++i)
    for (std::size_t j = 0; j < m; ++j)
        somme += a[i * m + j];
```

Inverser les deux boucles donne le même résultat. Mais, sur une grande matrice, chaque lecture saute une ligne entière.

**Mesure avant d'optimiser**, et compile en `-O2` pour mesurer. Sans cette option, tes chiffres ne veulent rien dire.

## Plusieurs fils à la fois

Une **course de données** arrive quand deux fils touchent la même case mémoire en même temps, qu'au moins un écrit, et que rien ne les synchronise. C'est aussi un comportement indéfini.

```cpp
double total = 0.0;
// deux fils font chacun : total += gain;   -> course de données
```

Trois réponses, de la meilleure à la plus coûteuse :

1. **Ne rien partager.** Chaque fil garde sa somme, et on additionne à la fin. C'est la bonne réponse pour un Monte-Carlo, avec un générateur aléatoire par fil.
2. **`std::atomic`**, pour un compteur ou un drapeau.
3. **`std::mutex`**, pour protéger plusieurs données ensemble :

```cpp
std::mutex verrou;
{
    std::lock_guard<std::mutex> garde(verrou);  // RAII : rendu à la fin du bloc
    total += gain;
}
```

Deux fils qui prennent les deux mêmes verrous dans un ordre différent peuvent s'attendre pour toujours. `std::scoped_lock` prend plusieurs verrous d'un coup, sans ce risque.

## Un relecteur dans la tête

Devant un code inconnu, passe ces questions dans l'ordre :

1. Qui possède chaque objet, et qui le détruit ?
2. Une référence peut-elle survivre à ce qu'elle désigne ?
3. Y a-t-il une division entière, un indice hors limite, une variable non initialisée ?
4. La classe de base a-t-elle un destructeur virtuel ?
5. Qu'est-ce qui est copié sans raison ?

**En entretien**, on te donnera souvent un court programme fautif. Annonce cette liste à voix haute et déroule-la : la méthode compte autant que le bug trouvé.
