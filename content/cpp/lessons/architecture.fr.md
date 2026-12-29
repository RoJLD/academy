Un pricer change sans arrêt : un nouveau produit, un nouveau modèle, une nouvelle source de données. Une bonne architecture permet d'en changer un sans toucher aux autres.

## Quatre rôles

- **L'instrument** : le contrat. Nominal, dates, taux fixe. Il ne sait rien du marché.
- **Les données de marché** : ce qu'on observe aujourd'hui. Courbe de taux, volatilités.
- **Le modèle** : une hypothèse sur l'avenir, par exemple Hull-White. Ses paramètres sont calibrés sur le marché.
- **Le moteur** : la méthode de calcul. Formule, arbre, Monte-Carlo.

**Le test d'un bon découpage :** ajouter un produit ne modifie aucun produit existant, et changer de modèle ne modifie pas les contrats.

## Commencer simple

Un swap n'a pas besoin de modèle : sa valeur se lit sur la courbe. L'instrument peut donc calculer lui-même sa valeur, comme dans l'exercice de la leçon suivante.

```cpp
class Instrument {
public:
    virtual ~Instrument() = default;
    virtual double valeur(const Courbe& courbe) const = 0;
};
```

Une option de taux, elle, dépend d'un modèle, et le même cap peut se calculer de plusieurs façons. Le calcul sort alors de l'instrument :

```cpp
struct Cap { double nominal; double strike; std::vector<double> dates; };

class MoteurCap {
public:
    virtual ~MoteurCap() = default;
    virtual double prix(const Cap& cap, const Courbe& courbe) const = 0;
};

class MoteurBlack : public MoteurCap { /* une volatilité */ };
class MoteurArbre : public MoteurCap { /* un modèle Hull-White */ };
```

N'ajoute cette séparation que lorsqu'un second moteur arrive. La mettre partout dès le premier jour rend le code plus long, pas meilleur.

## La valeur d'un swap

On paie un taux fixe K et on reçoit le taux variable, une fois par an pendant n ans. DF(t) est le facteur d'actualisation : ce que vaut aujourd'hui 1 € reçu à la date t.

- **Jambe fixe** : K × (DF(1) + … + DF(n)). La somme s'appelle l'**annuité**.
- **Jambe variable** : 1 − DF(n), pour un swap qui commence aujourd'hui.
- **Valeur** : nominal × (jambe variable − jambe fixe).
- **Taux juste** : (1 − DF(n)) / annuité. C'est le K qui rend la valeur nulle.

**D'où vient 1 − DF(n) ?** Place 1 € aujourd'hui au taux variable. Chaque année, tu touches l'intérêt, et à la fin tu récupères 1 €. Ce placement vaut 1 €, et le remboursement final vaut DF(n). Les intérêts seuls valent donc 1 − DF(n).

**Exemple.** Taux continu de 3 %, 5 ans, K = 2,5 %, nominal de 1 million. L'annuité vaut 4,5738, donc la jambe fixe vaut 114 344 €. La jambe variable vaut 139 292 €. Le swap vaut 24 948 € pour celui qui paie le fixe.

## Ce que ce modèle oublie

Il prend la même courbe pour estimer les taux futurs et pour actualiser. Depuis 2008, les salles en utilisent deux : une courbe de projection par indice, comme l'Euribor, et une courbe d'actualisation sans risque, comme l'€STR. Les dates réelles suivent aussi un calendrier et une convention de décompte des jours.

**En entretien**, à la question « comment ajouter un produit sans toucher aux autres ? », dessine les quatre rôles, puis dis lequel change et lesquels restent.
