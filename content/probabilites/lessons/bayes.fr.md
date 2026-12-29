La formule de Bayes retourne une probabilité conditionnelle : on connaît la chance d'un signal quand la cause est là, on veut la chance de la cause quand le signal est là.

P(cause | signal) = P(signal | cause) × P(cause) / P(signal)

## Raisonner en effectifs

À l'oral, remplace les pourcentages par une population. Le calcul devient un comptage.

**Exemple.** Un test détecte 99 % des malades et se trompe sur 1 % des personnes saines. La maladie touche 1 % de la population. Tu es positif : quelle est la probabilité que tu sois malade ?

Prends 10 000 personnes :

- 100 sont malades, et 99 sont positives ;
- 9 900 sont saines, et 99 sont positives aussi.

Sur 198 positifs, 99 sont malades : **1/2**, et non 99 %.

## Le taux de base

Le résultat dépend autant de la fréquence de la cause que de la qualité du test. Si la maladie ne touche qu'une personne sur 1 000, le même test donne environ 9 % : sur 100 000 personnes, 99 vrais positifs pour 999 faux.

La même erreur guette un signal de trading. Un signal qui repère 80 % des krachs mais sonne à tort 5 % des autres jours, pour un krach tous les 250 jours, a raison environ 6 % du temps.

## La forme en cotes

Cote après = cote avant × rapport de vraisemblance.

Le rapport de vraisemblance est P(signal | cause) / P(signal | pas de cause). Dans l'exemple du test, il vaut 0,99 / 0,01 = 99. La cote avant est 1 contre 99. La cote après est donc 1 contre 1, soit 1/2.

Cette forme est la plus rapide quand plusieurs signaux se suivent : s'ils sont indépendants sachant la cause, et aussi sachant son absence, on multiplie les rapports.

## Monty Hall

Trois portes, un prix. Tu choisis la 1. L'animateur, qui sait où est le prix, ouvre toujours une autre porte, perdante. Changer gagne avec la probabilité 2/3 : ton premier choix était faux deux fois sur trois, et dans ce cas l'autre porte fermée est la bonne.

L'hypothèse compte. Si l'animateur ouvrait une porte au hasard et tombait par chance sur une perdante, la probabilité serait 1/2.
