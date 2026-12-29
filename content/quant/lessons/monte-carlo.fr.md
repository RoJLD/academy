Pour connaître le prix d'une option, on peut simuler un grand nombre de futurs possibles, regarder ce que l'option rapporte dans chacun, puis faire la moyenne. C'est la méthode de Monte-Carlo.

On prend un **call européen** : le droit d'acheter une action au prix K à une date T. S'il vaut mieux l'acheter ailleurs, on ne fait rien. Son gain est donc **max(S − K, 0)**, où S est le prix de l'action à la date T.

```video monte-carlo
Le prix d'une option en 44 secondes
On peut trouver le prix d'une option en tirant des nombres au hasard. Voici comment.
Chaque ligne est un futur possible de l'action. En bleu, ceux où l'option rapporte. On fait la moyenne des gains, ramenée à aujourd'hui.
Quand la volatilité monte, l'éventail s'ouvre. Les hausses rapportent plus, les baisses ne coûtent rien de plus : le prix augmente.
Avec cent fois plus de tirages, la marge d'erreur est divisée par dix. Donne toujours cette marge avec le prix.
Le piège classique : oublier le terme moins sigma carré sur deux. Ici, le prix serait trop haut de plus d'un euro.
À toi : écris le calcul en Python, directement dans la leçon.
```

## La méthode en quatre étapes

::widget[MonteCarloSteps]

Moyenner donne le gain attendu, à la date T. Comme cet argent n'arrive que plus tard, on le ramène à aujourd'hui en multipliant par e^(−rT), où r est le taux sans risque. C'est **l'actualisation**.

## Simuler le prix de l'action

Dans le modèle de Black-Scholes, l'action suit un mouvement brownien géométrique. Son prix à la date T se calcule d'un seul coup :

**S = S₀ × exp((r − σ²/2) T + σ √T Z)**

- S₀ est le prix d'aujourd'hui, σ la volatilité, Z un tirage de loi normale centrée réduite.
- Le terme **−σ²/2** surprend souvent. L'exponentielle amplifie les hausses plus que les baisses, donc la moyenne monterait trop vite. Ce terme compense : le prix moyen vaut bien S₀ e^(rT).
- On utilise le taux r, pas le rendement que tu espères pour l'action. Le prix d'une option est celui de sa couverture, qui ne dépend pas de ton avis.

**L'oubli classique.** Avec S₀ = K = 100, r = 3 %, σ = 20 % et T = 1 an, le call vaut 9,41. Sans le terme −σ²/2, on trouve environ 10,67.

## Essaie

Bouge un réglage à la fois. Les tirages restent les mêmes tant que tu n'en demandes pas de nouveaux : ce que tu vois changer vient du réglage.

::widget[MonteCarloScene]

Trois choses à observer :

1. **Monte la volatilité.** L'éventail s'ouvre et le prix augmente. Les grosses hausses rapportent plus, alors que les grosses baisses ne coûtent rien de plus : le gain s'arrête à zéro.
2. **Multiplie les trajectoires par 100.** La marge est divisée par 10, pas par 100.
3. **Refais des tirages avec 100 trajectoires**, puis avec 100 000. Le prix saute dans le premier cas, il bouge à peine dans le second.

## Quelle confiance dans le résultat ?

Un prix simulé sans sa marge d'erreur ne veut rien dire. L'erreur type est s/√N, où s est l'écart-type des gains actualisés. L'intervalle à 95 % est le prix ± 1,96 × s/√N.

**Exemple.** Avec les réglages de départ, s vaut environ 14,1. La marge est de ± 0,87 pour 1 000 trajectoires, ± 0,28 pour 10 000 et ± 0,09 pour 100 000.

Pour gagner en précision sans simuler plus, on réduit la variance. Le plus simple : à chaque tirage Z, utiliser aussi −Z. Ces **variables antithétiques** réduisent ici la variance d'environ 45 %, à nombre égal de prix simulés.

## Écris-le

Complète la fonction. `random.gauss(0, 1)` donne un tirage de loi normale.

```python exercice
import math
import random


def prix_call(S0, K, r, sigma, T, n):
    """Prix d'un call européen, par simulation de n prix finaux."""
    total = 0
    for _ in range(n):
        z = random.gauss(0, 1)
        # 1. calcule le prix final S à partir de z
        # 2. ajoute le gain du call à total
    # 3. rends la moyenne des gains, actualisée


print(prix_call(100, 100, 0.03, 0.20, 1, 10_000))
```

```python tests
def _prix(*reglages):
    random.seed(7)
    prix = prix_call(*reglages)
    assert prix is not None, "Ta fonction ne rend rien : il manque un return."
    return prix


def test_sans_hasard():
    """Sans volatilité, le prix est exact"""
    prix = _prix(100, 90, 0.03, 0.0, 1, 10)
    assert abs(prix - 12.6599) < 0.001, f"Attendu 12,66, reçu {prix:.2f}. Vérifie le taux r dans S, puis l'actualisation."


def test_formule():
    """La simulation retrouve Black-Scholes"""
    prix = _prix(100, 100, 0.03, 0.20, 1, 100_000)
    assert abs(prix - 9.4134) < 0.2, f"Attendu environ 9,41, reçu {prix:.2f}. As-tu mis le terme -sigma**2 / 2, et la racine de T ?"


def test_duree():
    """La durée compte, elle aussi"""
    prix = _prix(100, 100, 0.03, 0.20, 0.25, 100_000)
    assert abs(prix - 4.3614) < 0.1, f"Pour trois mois, attendu environ 4,36, reçu {prix:.2f}. Où T intervient-il ?"


def test_jamais_negatif():
    """Un call au prix d'exercice hors d'atteinte ne vaut rien"""
    prix = _prix(100, 1000, 0.03, 0.20, 1, 1_000)
    assert abs(prix) < 0.001, f"Attendu 0, reçu {prix:.2f}. Le gain ne descend jamais sous zéro."
```

```python solution
import math
import random


def prix_call(S0, K, r, sigma, T, n):
    """Prix d'un call européen, par simulation de n prix finaux."""
    total = 0
    for _ in range(n):
        z = random.gauss(0, 1)
        S = S0 * math.exp((r - sigma**2 / 2) * T + sigma * math.sqrt(T) * z)
        total += max(S - K, 0)
    return math.exp(-r * T) * total / n


print(prix_call(100, 100, 0.03, 0.20, 1, 10_000))
```

## Quand s'en servir

Pour un call européen, la formule de Black-Scholes est exacte et immédiate : la simulation sert ici à vérifier qu'on a compris. Elle devient utile quand il n'y a pas de formule, par exemple quand le gain dépend de tout le trajet du prix (option asiatique, option à barrière) ou de plusieurs actions à la fois.

**En entretien**, dis les quatre étapes, donne la marge en 1/√N, puis propose une réduction de variance.

Une version plus courte de la démo est sur [la page des démos](https://robin-denis.com/demos/#mc).
