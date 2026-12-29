Une classe réunit des données et les règles qui les gardent justes. Une interface dit ce qu'un objet sait faire, sans dire comment.

## Une classe protège une règle

```cpp
class Obligation {
public:
    Obligation(double nominal, double maturite)
        : nominal_(nominal), maturite_(maturite) {
        if (maturite <= 0.0)
            throw std::invalid_argument("maturité positive attendue");
    }

    double maturite() const { return maturite_; }

private:
    double nominal_;
    double maturite_;
};
```

- Le **constructeur** refuse une maturité négative. Ensuite, aucune méthode n'a besoin de le revérifier : c'est un **invariant**.
- La liste après les deux-points initialise les membres. Ils le sont dans l'ordre où la classe les déclare, pas dans l'ordre de cette liste.
- `const` après `maturite()` promet que la méthode ne change pas l'objet. Sans lui, on ne peut pas l'appeler à travers une `const &`.

## Une interface

```cpp
class Instrument {
public:
    virtual ~Instrument() = default;
    virtual double valeur(const Courbe& courbe) const = 0;
};

class Swap : public Instrument {
public:
    double valeur(const Courbe& courbe) const override;
};
```

- `virtual` : la version appelée dépend de l'objet réel, et se décide pendant l'exécution.
- `= 0` : la méthode est à fournir par chaque classe dérivée. On ne peut pas créer un `Instrument` tout seul.
- `override` : le compilateur vérifie qu'on remplace bien une méthode existante. Oublie un `const`, et il te le dit.

Le code qui utilise un `Instrument` marche alors avec un swap, un cap ou un portefeuille, même écrits plus tard :

```cpp
double sensibilite(const Instrument& i, const Courbe& c) {
    return i.valeur(c.decalee(0.0001)) - i.valeur(c);
}
```

## Pourquoi un destructeur virtuel

```cpp
Instrument* p = new Swap(/* ... */);
delete p;
```

`p` est un `Instrument*`. Sans destructeur virtuel, détruire un `Swap` par ce pointeur est un **comportement indéfini** : en pratique, la partie `Swap` n'est souvent pas nettoyée. Avec lui, le destructeur de `Swap` passe d'abord, puis celui d'`Instrument`.

**La règle :** une classe faite pour être détruite par un pointeur vers sa base a un destructeur virtuel.

## Ce que coûte un appel virtuel

Les compilateurs courants rangent dans chaque objet un pointeur vers une table des fonctions de sa classe, la **vtable**. Un appel virtuel lit cette table, puis saute à la bonne adresse.

Le saut lui-même coûte peu. Ce qui coûte, c'est que le compilateur ne peut souvent plus recopier la fonction sur place pour l'optimiser. D'où l'usage : du virtuel par instrument, jamais à chaque pas d'une simulation.

## Le découpage

Copier un `Swap` dans une variable de type `Instrument` ne garderait que la partie `Instrument` : c'est le **slicing**. Ici, le compilateur l'interdit, car `Instrument` est abstraite. Manipule les objets polymorphes par référence ou par pointeur, jamais par valeur.

**En entretien**, enchaîne les trois idées : appel décidé à l'exécution, vtable, destructeur virtuel. Puis donne le coût, et l'endroit où tu éviterais le virtuel.
