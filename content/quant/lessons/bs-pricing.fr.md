La formule de Black-Scholes donne le prix d'une option européenne en une ligne de calcul. Elle sert aussi à mesurer ce qui fait bouger ce prix, et c'est surtout pour cela qu'un desk l'utilise tous les jours.

Une option **européenne** s'exerce seulement à l'échéance. Le **call** donne le droit d'acheter l'action au prix K, le **put** celui de la vendre au prix K.

```video black-scholes
Black-Scholes en 44 secondes
Que vaut une option ? Ce que coûte sa couverture. C'est toute l'idée de Black et Scholes.
La courbe bleue donne le prix du call. Sa pente est le delta : la quantité d'action à détenir pour se couvrir. Quand l'action monte, le delta monte aussi.
À l'approche de l'échéance, la courbe descend vers le gain final. L'acheteur perd la valeur temps, jour après jour.
Quand la volatilité monte, la courbe monte partout. Le call et le put valent plus cher.
Le piège en entretien : le rendement que tu attends de l'action n'entre pas dans la formule. La couverture l'élimine.
À toi : écris la formule en Python, directement dans la leçon.
```

## L'idée : le prix d'une couverture

Tu vends un call. Si l'action monte, tu perds sur l'option. Pour compenser, tu détiens un peu d'action, juste assez pour que les deux variations s'annulent. En ajustant cette quantité sans cesse, tu supprimes le risque.

Une position sans risque rapporte le taux sans risque r, ni plus ni moins. Le prix de l'option est donc **le coût de sa couverture**.

**La conséquence surprend :** le rendement que tu attends de l'action n'entre pas dans la formule. Deux personnes en désaccord sur l'avenir de l'action s'accordent sur le prix du call, si elles s'accordent sur sa volatilité.

## La formule

**Call = S × N(d1) − K e^(−rT) × N(d2)**

- d1 = (ln(S/K) + (r + σ²/2) T) / (σ √T)
- d2 = d1 − σ √T
- N(x) est la probabilité qu'un tirage de loi normale centrée réduite soit sous x.

Lis-la comme un échange. **K e^(−rT) × N(d2)** est ce que tu t'attends à payer, ramené à aujourd'hui : N(d2) est la probabilité d'exercer, dans le monde où tout rapporte le taux r. **S × N(d1)** est la valeur de ce que tu t'attends à recevoir.

**Exemple.** S = K = 100, r = 3 %, σ = 20 %, T = 1 an.

1. d1 = (0 + 0,05) / 0,2 = 0,25 et d2 = 0,05.
2. N(d1) = 0,5987 et N(d2) = 0,5199.
3. K e^(−rT) = 97,04.
4. Call = 100 × 0,5987 − 97,04 × 0,5199 = **9,41**.

## Essaie

::widget[BlackScholesScene]

Trois choses à observer :

1. **Rapproche l'échéance**, de 12 mois à 1 mois. La courbe descend vers la ligne pointillée : le call passe de 9,41 à 2,43. Ce qui disparaît est la **valeur temps**.
2. **Monte la volatilité.** La courbe monte partout. Le call et le put gagnent tous les deux.
3. **Déplace l'action.** Loin sous le prix d'exercice, la courbe est presque plate et le delta proche de 0. Loin au-dessus, elle monte au même rythme que l'action et le delta approche 1.

## Les sensibilités

Chacune répond à une question : de combien change le prix si un seul réglage bouge ? Les chiffres sont ceux de l'exemple.

- **Delta** (0,599) : l'action gagne 1, le call gagne environ 0,60. C'est aussi la quantité d'action à détenir pour couvrir un call vendu.
- **Gamma** (0,019) : l'action gagne 1, le delta passe de 0,599 à 0,618. Un gamma élevé oblige à ajuster souvent la couverture. Il est le plus fort près du prix d'exercice, juste avant l'échéance.
- **Véga** (0,387) : la volatilité passe de 20 % à 21 %, le call gagne environ 0,39.
- **Thêta** (−0,015) : un jour passe, le call perd environ 0,015.
- **Rhô** (0,505) : le taux passe de 3 % à 4 %, le call gagne environ 0,50.

**Le lien à retenir :** qui achète une option gagne du gamma et paie du thêta. Les grands mouvements lui profitent, le temps qui passe lui coûte.

## La parité call-put

Acheter un call et vendre un put de même K et de même échéance revient à acheter l'action au prix K à l'échéance. D'où :

**Call − Put = S − K e^(−rT)**

**Exemple.** 100 − 97,04 = 2,96, donc le put vaut 9,41 − 2,96 = **6,46** en gardant toutes les décimales. Cette égalité ne dépend d'aucun modèle : si le marché s'en écarte, on gagne sans risque en achetant le côté trop bon marché et en vendant l'autre.

## Écris-le

Complète la fonction. `N` est déjà là.

```python exercice
from math import erf, exp, log, sqrt


def N(x):
    """Probabilité qu'un tirage de loi normale soit sous x."""
    return (1 + erf(x / sqrt(2))) / 2


def black_scholes(S, K, r, sigma, T):
    """Rend le prix du call, celui du put, et le delta du call."""
    # 1. calcule d1 et d2
    # 2. calcule le call
    # 3. déduis le put de la parité
    # 4. return call, put, delta


print(black_scholes(100, 100, 0.03, 0.20, 1))
```

```python tests
def _calcul(*reglages):
    rendu = black_scholes(*reglages)
    assert rendu is not None, "Ta fonction ne rend rien : il manque un return."
    assert isinstance(rendu, tuple) and len(rendu) == 3, "Rends trois valeurs : return call, put, delta."
    return rendu


def test_call():
    """Le call de l'exemple vaut 9,41"""
    call, _, _ = _calcul(100, 100, 0.03, 0.20, 1)
    assert abs(call - 9.4134) < 0.001, f"Attendu 9,41, reçu {call:.2f}. Vérifie sigma**2 / 2 dans d1, puis l'actualisation de K."


def test_put():
    """Le put respecte la parité"""
    _, put, _ = _calcul(100, 100, 0.03, 0.20, 1)
    assert abs(put - 6.4580) < 0.001, f"Attendu 6,46, reçu {put:.2f}. Put = call - S + K * exp(-r * T)."


def test_delta():
    """Le delta du call est N(d1)"""
    _, _, delta = _calcul(100, 100, 0.03, 0.20, 1)
    assert abs(delta - 0.5987) < 0.0001, f"Attendu 0,599, reçu {delta:.3f}. C'est N(d1), pas N(d2)."


def test_autres_reglages():
    """Tout tient avec d'autres réglages"""
    call, put, delta = _calcul(120, 90, 0.03, 0.25, 0.5)
    assert abs(call - 31.6626) < 0.001 and abs(put - 0.3227) < 0.001 and abs(delta - 0.9641) < 0.0001, \
        f"Pour S = 120, K = 90, six mois : attendu 31,66, 0,32 et 0,964, reçu {call:.2f}, {put:.2f} et {delta:.3f}. As-tu gardé T partout, avec sa racine ?"
```

```python solution
from math import erf, exp, log, sqrt


def N(x):
    """Probabilité qu'un tirage de loi normale soit sous x."""
    return (1 + erf(x / sqrt(2))) / 2


def black_scholes(S, K, r, sigma, T):
    """Rend le prix du call, celui du put, et le delta du call."""
    d1 = (log(S / K) + (r + sigma**2 / 2) * T) / (sigma * sqrt(T))
    d2 = d1 - sigma * sqrt(T)
    call = S * N(d1) - K * exp(-r * T) * N(d2)
    put = call - S + K * exp(-r * T)
    return call, put, N(d1)


print(black_scholes(100, 100, 0.03, 0.20, 1))
```

## Où elle se trompe

- **La volatilité n'est pas constante.** Le marché donne un prix, et on en déduit la volatilité qui le reproduit : la **volatilité implicite**. Si le modèle était exact, elle serait la même pour tous les prix d'exercice. Elle ne l'est pas, et sa courbe s'appelle le **smile**.
- **L'action peut sauter.** Une couverture ajustée sans cesse suppose des mouvements continus.
- **Ajuster coûte.** Chaque opération a des frais, que la formule ignore.
- **Pas de dividende, pas d'exercice anticipé** dans cette version.

On s'en sert quand même partout : c'est une langue commune. Les options sont souvent cotées en volatilité implicite plutôt qu'en prix.

**En entretien**, explique d'abord la couverture, puis la formule. Attends-toi à deux questions : pourquoi le rendement espéré disparaît, et ce que dit le smile.

La démo d'origine, plus courte, est ici : [Voir la démo](https://robin-denis.com/demos/#bs).
