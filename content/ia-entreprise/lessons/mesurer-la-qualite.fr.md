« Ça a l'air de bien marcher » est l'avis qu'on a après cinq essais choisis par celui qui a construit l'outil. Un client a besoin d'un chiffre, et de savoir ce que ce chiffre vaut.

## Un jeu de cas réels

Prends de vrais cas, avec la bonne réponse écrite par quelqu'un du métier **avant** de regarder celle du modèle. Cinquante cas suffisent pour commencer.

- **Des cas ordinaires**, dans leur proportion réelle.
- **Des cas difficiles** : fautes, demandes doubles, pièces manquantes.
- **Des cas sans réponse**, où le bon comportement est de dire « je ne sais pas ».

Garde une partie des cas de côté. Si tu corriges la consigne en regardant toujours les mêmes, ton score monte et l'outil ne s'améliore pas.

## Deux chiffres, pas un

Un bon assistant s'abstient quand il doute. Il faut donc deux mesures :

- **Couverture** : la part des cas où il répond.
- **Justesse** : parmi ses réponses, la part de bonnes.

**Exemple.** Sur 50 demandes, il répond à 40 et 36 réponses sont bonnes. La couverture est de 80 % et la justesse de 90 %. Les 10 autres vont à une personne.

Ces deux chiffres se règlent l'un contre l'autre. S'il répond plus souvent, il se trompe en général davantage. C'est au client de choisir, selon le prix d'une erreur.

## La marge d'erreur

Avec n réponses et une justesse p, la marge à 95 % est d'environ **1,96 × √(p(1 − p)/n)**.

Pour p = 90 % :

- 50 réponses : ± 8 points ;
- 200 réponses : ± 4 points ;
- 800 réponses : ± 2 points.

Passer de 88 % à 91 % sur 50 cas ne prouve donc rien. Cette formule est une approximation : avec très peu de cas, ou une justesse proche de 100 %, elle donne une marge trop petite.

## À toi

Complète la fonction. Un cas est un couple : la réponse attendue, puis celle de l'assistant. `None` veut dire qu'il s'est abstenu.

```python exercice
import math


def bilan(cas):
    """Rend (couverture, justesse, marge), trois nombres entre 0 et 1."""
    # 1. garde les cas où l'assistant a répondu
    # 2. couverture : leur part dans tous les cas
    # 3. justesse : la part de bonnes réponses parmi eux
    # 4. marge : 1,96 × √(p(1 − p)/n), où n compte les réponses données
    couverture = justesse = marge = 0
    return couverture, justesse, marge


essai = [("facturation", "facturation")] * 36 + [("retour", "facturation")] * 4 + [("retour", None)] * 10
print(bilan(essai))
```

```python tests
ESSAI = [("facturation", "facturation")] * 36 + [("retour", "facturation")] * 4 + [("retour", None)] * 10


def test_couverture():
    """La couverture compte les réponses données"""
    c = bilan(ESSAI)[0]
    assert abs(c - 0.8) < 1e-9, f"Attendu 0,8, reçu {c}. 40 réponses sur 50 cas."


def test_justesse():
    """La justesse ignore les abstentions"""
    p = bilan(ESSAI)[1]
    assert abs(p - 0.9) < 1e-9, f"Attendu 0,9, reçu {p}. Divise par les réponses données, pas par tous les cas."


def test_marge():
    """La marge à 95 % suit la formule"""
    m = bilan(ESSAI)[2]
    assert abs(m - 0.09297) < 1e-4, f"Attendu 0,093, reçu {m}. Vérifie que n vaut 40."


def test_abstention_totale():
    """Un assistant muet ne fait pas planter le calcul"""
    r = bilan([("retour", None), ("retour", None)])
    assert r[0] == 0, "Sans aucune réponse, la couverture vaut 0. Attention à la division par zéro."
```

```python solution
import math


def bilan(cas):
    """Rend (couverture, justesse, marge), trois nombres entre 0 et 1."""
    reponses = [(attendu, rendu) for attendu, rendu in cas if rendu is not None]
    n = len(reponses)
    if n == 0:
        return 0, 0, 0
    couverture = n / len(cas)
    justesse = sum(attendu == rendu for attendu, rendu in reponses) / n
    marge = 1.96 * math.sqrt(justesse * (1 - justesse) / n)
    return couverture, justesse, marge


essai = [("facturation", "facturation")] * 36 + [("retour", "facturation")] * 4 + [("retour", None)] * 10
print(bilan(essai))
```

## Quand la réponse est un texte

Deux bons résumés peuvent n'avoir aucun mot en commun. On juge alors avec une **grille** : chaque critère reçoit oui ou non. « Le montant est-il exact ? » est un critère. « Est-ce un bon résumé ? » n'en est pas un.

Un second modèle peut remplir la grille sur des milliers de cas. Compare d'abord ses notes à celles d'une personne sur une cinquantaine de cas : un juge que personne n'a contrôlé ne mesure rien.

## Après la mise en service

Les demandes changent, les documents vieillissent, le fournisseur remplace son modèle. Relance le même jeu de cas à chaque changement, et relis chaque semaine un petit échantillon tiré au hasard.
