// Pricer de swap, une solution possible. Elle sert aux tests du dépôt : écris la tienne avant de la lire.
// Compile après chacune : g++ -std=c++20 -Wall -Wextra tests.cpp -o tests
#pragma once

#include <cmath>
#include <cstddef>
#include <memory>
#include <stdexcept>
#include <utility>
#include <vector>

// Les données de marché : des facteurs d'actualisation, à des dates croissantes en années.
class Courbe {
public:
    Courbe(std::vector<double> dates, std::vector<double> facteurs)
        : dates_(std::move(dates)), facteurs_(std::move(facteurs)) {
        if (dates_.empty() || dates_.size() != facteurs_.size())
            throw std::invalid_argument("il faut autant de facteurs que de dates");
    }

    // Étape 1. Le facteur d'actualisation à la date t.
    // - en t = 0, il vaut 1 ;
    // - entre deux dates connues, ln(facteur) est interpolé en ligne droite
    //   (avant la première date, on part du point t = 0, facteur 1) ;
    // - après la dernière date, on lance std::out_of_range.
    double facteur(double t) const {
        if (t < 0.0 || t > dates_.back()) throw std::out_of_range("date hors de la courbe");
        double t0 = 0.0, ln0 = 0.0; // aujourd'hui : facteur 1, donc logarithme 0
        for (std::size_t i = 0; i < dates_.size(); ++i) {
            const double t1 = dates_[i], ln1 = std::log(facteurs_[i]);
            if (t <= t1) return std::exp(ln0 + (ln1 - ln0) * (t - t0) / (t1 - t0));
            t0 = t1;
            ln0 = ln1;
        }
        return facteurs_.back();
    }

    // La même courbe, taux continus décalés de `ecart` (0.0001 = un point de base).
    Courbe decalee(double ecart) const {
        std::vector<double> f = facteurs_;
        for (std::size_t i = 0; i < f.size(); ++i) f[i] *= std::exp(-ecart * dates_[i]);
        return Courbe(dates_, f);
    }

private:
    std::vector<double> dates_;
    std::vector<double> facteurs_;
};

// Tout ce qui a une valeur sur une courbe.
class Instrument {
public:
    virtual ~Instrument() = default;
    virtual double valeur(const Courbe& courbe) const = 0;
};

// Un swap qui commence aujourd'hui et paie une fois par an, pendant `annees` ans.
// On paie le taux fixe et on reçoit le taux variable.
class Swap : public Instrument {
public:
    Swap(double nominal, double taux_fixe, int annees)
        : nominal_(nominal), taux_fixe_(taux_fixe), annees_(annees) {
        if (annees < 1) throw std::invalid_argument("un swap dure au moins un an");
    }

    // Étape 2. La somme des facteurs aux dates 1, 2, ..., annees.
    double annuite(const Courbe& courbe) const {
        double somme = 0.0;
        for (int an = 1; an <= annees_; ++an) somme += courbe.facteur(an);
        return somme;
    }

    // Étape 3. Le taux fixe qui donne une valeur nulle au swap.
    double taux_juste(const Courbe& courbe) const {
        return (1.0 - courbe.facteur(annees_)) / annuite(courbe);
    }

    // Étape 4. Jambe variable reçue, moins jambe fixe payée.
    double valeur(const Courbe& courbe) const override {
        return nominal_ * (1.0 - courbe.facteur(annees_) - taux_fixe_ * annuite(courbe));
    }

private:
    double nominal_;
    double taux_fixe_;
    int annees_;
};

// Étape 5. Ce que gagne l'instrument quand tous les taux montent d'un point de base.
// Elle ne connaît que l'interface Instrument : elle marche donc pour tout instrument.
inline double sensibilite(const Instrument& instrument, const Courbe& courbe) {
    return instrument.valeur(courbe.decalee(0.0001)) - instrument.valeur(courbe);
}

// Déjà écrit : le portefeuille possède ses instruments, et les détruit avec lui.
class Portefeuille : public Instrument {
public:
    void ajoute(std::unique_ptr<Instrument> instrument) { instruments_.push_back(std::move(instrument)); }

    double valeur(const Courbe& courbe) const override {
        double total = 0.0;
        for (const auto& instrument : instruments_) total += instrument->valeur(courbe);
        return total;
    }

private:
    std::vector<std::unique_ptr<Instrument>> instruments_;
};
