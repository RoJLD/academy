En C++, rien ne ramasse la mémoire oubliée à ta place. En échange, tu sais exactement quand chaque objet disparaît, et le langage s'en sert.

## RAII : le nettoyage est automatique

Un objet créé dans un bloc est détruit à la fin de ce bloc, même si une exception passe. On confie donc chaque ressource à un objet : son constructeur la prend, son destructeur la rend.

```cpp
void lit_cours() {
    std::ifstream fichier("cours.csv");  // ouvre
    traite(fichier);                     // peut lancer une exception
}                                        // ferme, dans tous les cas
```

Cette idée s'appelle **RAII**. Elle vaut pour la mémoire, un fichier, un verrou ou une connexion. `std::vector` et `std::string` sont faits ainsi.

## Un seul propriétaire : unique_ptr

```cpp
std::unique_ptr<Instrument> a = std::make_unique<Swap>(1e6, 0.025, 5);
auto b = std::move(a);  // b possède le swap, a est vide
```

- Il détruit l'objet quand il disparaît.
- Il ne se copie pas : deux propriétaires détruiraient deux fois.
- Il se déplace, et avec le destructeur par défaut il ne pèse pas plus qu'un pointeur ordinaire.

**C'est le choix par défaut.**

## Plusieurs propriétaires : shared_ptr

`std::shared_ptr` compte ses copies. L'objet est détruit avec la dernière. C'est utile quand plusieurs instruments partagent une même courbe et qu'aucun n'est sûr de partir le dernier.

Ce n'est pas gratuit : le compteur occupe de la mémoire et change de façon atomique. Et deux objets qui se tiennent l'un l'autre ne sont jamais libérés. `std::weak_ptr` observe sans posséder, et casse ce cercle.

## Regarder sans posséder

Une fonction qui se sert d'un objet sans le garder n'a pas à connaître son pointeur. Donne-lui une référence :

```cpp
double sensibilite(const Instrument& i, const Courbe& c);
```

Un pointeur ordinaire reste permis pour dire « peut-être rien », mais il ne possède jamais. **N'écris ni `new` ni `delete` dans du code courant.**

## Déplacer au lieu de copier

Copier un `vector` d'un million de nombres recopie le million. Le **déplacer** ne transmet que l'adresse du bloc.

`std::move` ne déplace rien : il **autorise** le déplacement, en disant « je n'ai plus besoin de cette variable ». C'est le constructeur ou l'affectation de déplacement qui fait le travail. Après, la variable reste valide mais son contenu n'est plus garanti : on ne peut que la détruire ou lui redonner une valeur.

```cpp
Courbe(std::vector<double> dates, std::vector<double> facteurs)
    : dates_(std::move(dates)), facteurs_(std::move(facteurs)) {}
```

Inutile en revanche d'écrire `return std::move(x);` pour une variable locale : le compilateur fait déjà mieux tout seul.

## Zéro ou cinq

Cinq fonctions gèrent la vie d'un objet : le destructeur, la copie et l'affectation par copie, le déplacement et l'affectation par déplacement.

- **Règle de zéro** : si tes membres savent se gérer (`vector`, `unique_ptr`), n'en écris aucune.
- **Règle des cinq** : si tu dois en écrire une, réfléchis aux cinq.

**En entretien**, à « unique_ptr ou shared_ptr ? », réponds par la question de propriété : un seul responsable, ou plusieurs ? Puis donne le coût du compteur et le piège du cercle.
