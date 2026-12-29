Ici, c'est toi qui codes. Le squelette compile déjà, mais ses cinq fonctions rendent zéro. Les tests te disent où tu en es.

**Écris-le sans assistant.** En entretien, tu seras seul devant l'éditeur, et on te demandera d'expliquer chaque ligne.

## Préparer

1. Télécharge dans un même dossier [pricer.hpp](/academy/exercices/pricer-swap/pricer.hpp), à compléter, et [tests.cpp](/academy/exercices/pricer-swap/tests.cpp), à laisser tel quel.
2. Compile et lance :

```sh
g++ -std=c++20 -Wall -Wextra tests.cpp -o tests
./tests
```

Tu dois voir des lignes `RATE` et quelques alertes « unused parameter ». C'est normal : elles disparaissent quand tu te sers des arguments.

Sans compilateur, colle les deux fichiers dans [Compiler Explorer](https://godbolt.org), celui des tests en dernier et sans sa ligne `#include "pricer.hpp"`, puis choisis d'exécuter le code.

## Les cinq étapes

Fais-les dans l'ordre, et relance les tests après chacune.

**1. `Courbe::facteur`.** La courbe connaît quelques dates. Entre deux dates, interpole en ligne droite le **logarithme** du facteur. Cela revient à garder un taux à terme constant entre les deux. Pense aux trois bords : aujourd'hui, avant la première date, après la dernière.

**2. `Swap::annuite`.** Une boucle sur les années de paiement. Attention à la première et à la dernière.

**3. `Swap::taux_juste`.** Une ligne, avec la formule de la leçon précédente. Appelle `annuite` au lieu de la recalculer.

**4. `Swap::valeur`.** Une ligne aussi. Le signe est celui de qui paie le fixe.

**5. `sensibilite`.** Décale la courbe d'un point de base, recalcule, fais la différence. La fonction reçoit un `Instrument`, pas un `Swap` : c'est ce qui la fait marcher aussi sur un portefeuille.

Compte environ deux heures la première fois. Bloqué plus de vingt minutes sur une étape ? Écris sur papier ce que tu attends pour un exemple de deux dates, puis compare.

## Vérifier que tu as compris

Quand tout est juste, réponds à voix haute, sans regarder ton code :

- Pourquoi `valeur` est-elle `const` et `virtual` ?
- Pourquoi le portefeuille garde-t-il des `unique_ptr<Instrument>` plutôt que des `Instrument` ?
- Que se passe-t-il si on enlève `virtual` devant le destructeur d'`Instrument` ?
- Pourquoi la valeur monte-t-elle quand les taux montent ?

## Aller plus loin

- **Un swap qui reçoit le fixe.** Ajoute le sens dans le constructeur, et écris d'abord le test.
- **Une obligation.** Une nouvelle classe, sans changer une ligne des autres. Si tu dois modifier `sensibilite`, quelque chose est mal placé.
- **Construire la courbe.** Pars de taux de swap de marché à 1, 2 et 3 ans, et trouve les facteurs qui les redonnent.

Refais l'exercice une semaine plus tard, dans un dossier vide et en temps limité. C'est cette seconde fois qui compte pour un entretien.
