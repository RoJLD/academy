Un directeur posera deux questions : combien cela rapporte, et quand est-ce remboursé. Un calcul simple, dont chaque hypothèse est visible, vaut mieux qu'un grand tableau.

## Le calcul

- **Heures gagnées par an** = volume annuel × part vraiment traitée avec l'outil × minutes gagnées / 60.
- **Gain** = heures gagnées × coût horaire complet, salaire et charges.
- **Gain net** = gain − coût de fonctionnement : licences, appels au modèle, maintenance.
- **Remboursement** = coût de départ / gain net mensuel.

Les **minutes gagnées** se comptent relecture comprise. Si écrire prend 6 minutes et relire le brouillon 2, le gain est de 4 minutes.

## Un exemple

Une équipe traite 800 mails par mois. L'outil fait gagner 4 minutes par mail et sert pour 60 % des mails. L'heure coûte 35 €. L'outil coûte 300 € par mois, et 8 000 € au départ.

- Heures : 800 × 12 × 60 % × 4 / 60 = **384 heures** par an.
- Gain : 384 × 35 = **13 440 €**.
- Gain net : 13 440 − 3 600 = **9 840 €** par an.
- Remboursement : 8 000 / 820 = **9,8 mois**.

Avec 30 % d'usage au lieu de 60 %, il faut **31 mois**. L'usage pèse plus que le prix de l'outil : c'est pour cela que la dernière leçon porte sur l'adoption.

## À toi

```python exercice
def rentabilite(volume_mois, usage, minutes, cout_heure, cout_mois, depart):
    """Rend (gain net annuel, mois pour rembourser). None si ce n'est jamais remboursé."""
    # 1. heures gagnées par an
    # 2. gain net annuel, coût de fonctionnement déduit
    # 3. mois pour rembourser le coût de départ, ou None
    net = 0
    mois = 0
    return net, mois


for usage in (0.1, 0.3, 0.6, 0.9):
    print(usage, rentabilite(800, usage, 4, 35, 300, 8000))
```

```python tests
def test_gain_net():
    """Le gain net de l'exemple"""
    net = rentabilite(800, 0.6, 4, 35, 300, 8000)[0]
    assert abs(net - 9840) < 0.01, f"Attendu 9 840, reçu {net}. As-tu retiré douze mois de fonctionnement ?"


def test_remboursement():
    """Le remboursement de l'exemple"""
    mois = rentabilite(800, 0.6, 4, 35, 300, 8000)[1]
    assert mois is not None and abs(mois - 9.756) < 0.01, f"Attendu 9,8 mois, reçu {mois}. Divise par le gain net d'un mois."


def test_jamais():
    """Un usage trop faible ne rembourse jamais"""
    net, mois = rentabilite(800, 0.1, 4, 35, 300, 8000)
    assert net < 0, f"À 10 % d'usage, le gain net est négatif, reçu {net}."
    assert mois is None, "Quand le gain net est négatif ou nul, rends None."
```

```python solution
def rentabilite(volume_mois, usage, minutes, cout_heure, cout_mois, depart):
    """Rend (gain net annuel, mois pour rembourser). None si ce n'est jamais remboursé."""
    heures = volume_mois * 12 * usage * minutes / 60
    net = heures * cout_heure - 12 * cout_mois
    mois = depart / (net / 12) if net > 0 else None
    return net, mois


for usage in (0.1, 0.3, 0.6, 0.9):
    print(usage, rentabilite(800, usage, 4, 35, 300, 8000))
```

## Une heure gagnée n'est pas un euro gagné

Dix minutes libérées dans la journée de quarante personnes ne suppriment aucune dépense. Elles deviennent un gain si elles servent à quelque chose : répondre plus vite, traiter un retard, éviter une embauche prévue.

Demande donc au client **ce que l'équipe fera du temps gagné**. Sans réponse, présente des heures, pas des euros.

## Présenter le résultat

- Donne **trois cas** : prudent, attendu, favorable. Ne change que l'usage et les minutes gagnées.
- Mesure le temps **avant** l'essai. Après, personne ne se souvient du point de départ.
- Montre l'hypothèse la plus fragile avant qu'on te la demande.

**En entretien**, annonce tes hypothèses à voix haute, arrondis, puis dis laquelle changerait la décision. On juge surtout le raisonnement.
