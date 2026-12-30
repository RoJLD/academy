Tu vends un call et tu encaisses sa prime. Tu ne veux pas parier sur l'action : tu veux garder la prime moins ce que l'option coûte à couvrir. La **couverture dynamique** consiste à détenir un peu d'action et à en changer la quantité au fil du temps.

La leçon sur Black-Scholes suppose qu'on ajuste sans cesse et sans frais. Ici, on regarde ce qui se passe quand on ajuste une fois par jour, ou par semaine, et que chaque ordre se paie.

## La recette

1. **Au départ**, vends le call et achète delta actions.
2. **À chaque ajustement**, recalcule le delta avec le nouveau prix et le temps qui reste, puis achète ou vends la différence.
3. **À l'échéance**, paie le gain du call s'il y en a un, et fais le compte.

**Exemple.** Un call à trois mois sur une action à 100, prix d'exercice 100, volatilité 20 %, taux nul. Il vaut 3,99 et son delta est 0,52. Tu le vends 3,99 et tu achètes 0,52 action.

## Pourquoi il reste une erreur

Entre deux ajustements, tu détiens une quantité fixe alors que le delta bouge. Regarde ce qui se passe le lendemain, pour toi qui as vendu le call :

- L'action ne bouge pas : l'option a perdu un jour, tu gagnes 0,03. C'est le thêta.
- L'action gagne 2 : ton stock gagne 1,04 mais le call prend 1,09. Tu perds 0,05.
- L'action perd 2 : tu perds aussi 0,05.
- L'action bouge de 4, dans un sens ou dans l'autre : tu perds presque 0,30.

Le vendeur gagne un peu les jours calmes et perd les jours agités, **quel que soit le sens**. C'est le gamma. À 20 % de volatilité, un jour ordinaire fait bouger l'action d'environ 1,26 % : c'est à peu près là que les deux effets se compensent.

## Essaie

La démo rejoue cette vente dans 2 000 scénarios et compte les résultats.

::widget[HedgingScene]

Quatre choses à observer :

1. **Passe de « chaque semaine » à « chaque jour ».** La moyenne reste proche de zéro, mais l'erreur est divisée par deux : environ 0,92 puis 0,44.
2. **Choisis « jamais ».** Tu gardes l'achat de départ sans y toucher. L'erreur monte à 3, avec de très grosses pertes à gauche.
3. **Mets des frais à 0,20 %.** Chaque jour, tu paies environ 0,61 en tout ; chaque semaine, 0,33. La couverture la plus précise coûte aussi le plus cher.
4. **Remets les frais à zéro et monte la volatilité réalisée à 30 %.** La moyenne devient négative, à environ −2, même en ajustant tous les jours.

## La règle de la racine carrée

Ajuster cinq fois plus souvent divise l'erreur par √5, soit environ 2,2. Mais les montants échangés pour ajuster sont, eux, multipliés par √5. Il n'y a donc pas de rythme parfait : on cherche celui où un peu de précision en plus coûte plus cher qu'elle ne rapporte.

Beaucoup de desks ne suivent pas un calendrier. Ils ajustent **quand le delta s'est trop éloigné** de sa cible, par exemple de 0,05. Les jours calmes, ils ne font rien.

## Ce que tu vends vraiment

La quatrième observation est la plus importante. Une fois le delta couvert, le sens de l'action ne compte plus. Il reste un pari sur la **volatilité** :

- L'action bouge moins que la volatilité à laquelle tu as vendu : tu gagnes.
- Elle bouge plus : tu perds.

Vendre une option couverte, c'est vendre de la volatilité. Couvrir ne supprime pas ce risque.

## Écris-le

`call` te donne le prix et le delta. Complète la boucle : elle reçoit la liste des prix de l'action, du départ à l'échéance, et rend le résultat du vendeur.

```python exercice
from math import erf, log, sqrt


def N(x):
    return (1 + erf(x / sqrt(2))) / 2


def call(S, K, sigma, T):
    """Prix et delta d'un call, à taux nul."""
    racine = sigma * sqrt(T)
    d1 = log(S / K) / racine + racine / 2
    return S * N(d1) - K * N(d1 - racine), N(d1)


def couvrir(prix, K, sigma, T, frais=0):
    """Résultat du vendeur d'un call, ajusté à chaque prix de la liste."""
    pas = len(prix) - 1
    prime, delta = call(prix[0], K, sigma, T)
    resultat = prime - frais * delta * prix[0]
    for i in range(1, pas + 1):
        # 1. ajoute ce que tes actions ont gagné ou perdu depuis le prix précédent
        if i < pas:
            reste = T * (1 - i / pas)
            # 2. calcule le nouveau delta avec prix[i] et reste
            # 3. retire les frais sur le montant échangé, puis garde ce delta
    # 4. rends le résultat, moins le gain du call à l'échéance


print(couvrir([100, 104, 108, 112], 100, 0.20, 0.25))
```

```python tests
def _calcul(*reglages):
    rendu = couvrir(*reglages)
    assert rendu is not None, "Ta fonction ne rend rien : il manque un return."
    return rendu


def test_prix_fixe():
    """L'action ne bouge pas : tu gardes toute la prime"""
    r = _calcul([100, 100, 100, 100], 100, 0.20, 0.25)
    assert abs(r - 3.9878) < 0.001, f"Attendu 3,99, reçu {r:.2f}. Sans mouvement, les actions ne rapportent rien et le call finit à zéro."


def test_hausse():
    """Une hausse régulière est presque couverte"""
    r = _calcul([100, 104, 108, 112], 100, 0.20, 0.25)
    assert abs(r - 0.5166) < 0.001, f"Attendu 0,52, reçu {r:.2f}. Le gain d'un pas utilise l'ancien delta, et le call rend 112 - 100 à la fin."


def test_zigzag():
    """Une action agitée fait perdre le vendeur"""
    r = _calcul([100, 106, 98, 105], 100, 0.20, 0.25)
    assert abs(r + 1.4717) < 0.001, f"Attendu -1,47, reçu {r:.2f}. Le nouveau delta se calcule avec prix[i] et le temps qui reste."


def test_frais():
    """Chaque ajustement paie ses frais"""
    r = _calcul([100, 106, 98, 105], 100, 0.20, 0.25, 0.001)
    assert abs(r + 1.5900) < 0.001, f"Attendu -1,59, reçu {r:.2f}. Les frais portent sur abs(nouveau - delta) * prix[i], à la hausse comme à la baisse."
```

```python solution
from math import erf, log, sqrt


def N(x):
    return (1 + erf(x / sqrt(2))) / 2


def call(S, K, sigma, T):
    """Prix et delta d'un call, à taux nul."""
    racine = sigma * sqrt(T)
    d1 = log(S / K) / racine + racine / 2
    return S * N(d1) - K * N(d1 - racine), N(d1)


def couvrir(prix, K, sigma, T, frais=0):
    """Résultat du vendeur d'un call, ajusté à chaque prix de la liste."""
    pas = len(prix) - 1
    prime, delta = call(prix[0], K, sigma, T)
    resultat = prime - frais * delta * prix[0]
    for i in range(1, pas + 1):
        resultat += delta * (prix[i] - prix[i - 1])
        if i < pas:
            reste = T * (1 - i / pas)
            _, nouveau = call(prix[i], K, sigma, reste)
            resultat -= frais * abs(nouveau - delta) * prix[i]
            delta = nouveau
    return resultat - max(prix[-1] - K, 0)


print(couvrir([100, 104, 108, 112], 100, 0.20, 0.25))
```

## Où cela casse

- **Les sauts.** Une annonce fait passer l'action de 100 à 85 d'un coup. Aucun ajustement n'était possible entre les deux.
- **La volatilité change.** Le delta dépend de celle qu'on y met, et le marché en change sans prévenir.
- **La liquidité disparaît** au moment où tout le monde ajuste dans le même sens.

**En entretien**, ne t'arrête pas à « on achète delta actions ». Dis ce qui reste : une erreur en racine du rythme, des frais qui montent avec lui, et un pari sur la volatilité.

Pour aller plus loin, l'article tiré de mon projet de fin d'études : [Lire l'article](https://robin-denis.com/articles/couverture-dynamique.html).
