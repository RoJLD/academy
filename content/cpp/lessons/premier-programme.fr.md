Le C++ est traduit en langage machine avant de tourner. C'est ce qui le rend rapide, et c'est pourquoi tant de librairies de pricing sont écrites avec lui.

## Compiler

Voici un programme complet, dans un fichier `actualise.cpp` :

```cpp
#include <cmath>
#include <iostream>

// Valeur aujourd'hui d'un montant reçu dans t années.
double actualise(double montant, double taux, double t) {
    return montant * std::exp(-taux * t);
}

int main() {
    std::cout << actualise(100.0, 0.03, 5.0) << '\n';
}
```

On le compile, puis on le lance :

```sh
g++ -std=c++20 -Wall -Wextra actualise.cpp -o actualise
./actualise
```

Il affiche 86.0708.

`-Wall -Wextra` demande au compilateur de signaler ce qui est louche. Garde toujours ces deux options et corrige chaque alerte : beaucoup de bugs y sont déjà écrits.

**Pas de compilateur ?** Sous Linux, installe `g++`. Sous Windows, prends MSYS2 ou Visual Studio. Pour un essai rapide, [Compiler Explorer](https://godbolt.org) compile dans le navigateur.

## Les types comptent

- `double` : un nombre à virgule, environ 16 chiffres. C'est le type des prix.
- `int` : un entier. **`1 / 2` vaut 0**, car les deux nombres sont entiers. Écris `1.0 / 2.0`.
- `std::size_t` : un entier sans signe, pour les tailles. Attention, `0 - 1` y donne un nombre énorme.
- `auto` : le compilateur déduit le type. Pratique quand il est long, à éviter quand il aide le lecteur.

Ne compare jamais deux `double` avec `==` après un calcul : compare leur écart à une petite marge.

## Copier ou prêter

Par défaut, un argument est **copié**. Pour un `double`, c'est parfait. Pour une liste d'un million de prix, c'est un gâchis.

```cpp
double moyenne(const std::vector<double>& prix);  // prêtée, en lecture seule
void trie(std::vector<double>& prix);             // prêtée, et modifiée
void range(std::vector<double> prix);             // copiée
```

`&` veut dire « référence » : la fonction travaille sur l'original. `const` promet de ne pas le changer, et le compilateur vérifie la promesse.

**La règle à retenir :** les petits types par valeur, les gros par `const &`.

## En-tête et source

Un projet se coupe en deux sortes de fichiers. L'en-tête (`.hpp`) dit ce qui existe, le source (`.cpp`) dit comment c'est fait. `#include` recopie l'en-tête à cet endroit, et `#pragma once` évite de le recopier deux fois.

Le compilateur traite chaque `.cpp` séparément, puis l'éditeur de liens les assemble. Une erreur « undefined reference » vient de cette seconde étape : la fonction est annoncée, mais son code n'a pas été trouvé.

Au-delà de quelques fichiers, on décrit le projet à CMake, qui lance le compilateur pour nous :

```cmake
cmake_minimum_required(VERSION 3.20)
project(pricer CXX)
set(CMAKE_CXX_STANDARD 20)
add_executable(tests tests.cpp)
enable_testing()
add_test(NAME tests COMMAND tests)
```

**En entretien**, on te demandera souvent la différence entre passer par valeur, par référence et par référence constante. Réponds par le coût de la copie, puis par ce que la signature promet au lecteur.
