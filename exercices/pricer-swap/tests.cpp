// Les tests de l'exercice. Rien à changer ici : complète pricer.hpp.
// Les messages sont sans accents, pour s'afficher dans tous les terminaux.
#include "pricer.hpp"

#include <exception>
#include <iostream>
#include <string>

namespace {

int rates = 0;

void verifie(const std::string& nom, bool juste, const std::string& aide) {
    std::cout << (juste ? "  OK    " : "  RATE  ") << nom << '\n';
    if (!juste) {
        std::cout << "        " << aide << '\n';
        ++rates;
    }
}

bool proche(double a, double b, double marge) { return std::abs(a - b) < marge; }

// Un taux continu de 3 %, connu aux années 1, 2, 5 et 10.
Courbe courbe_plate() {
    std::vector<double> dates{1.0, 2.0, 5.0, 10.0};
    std::vector<double> facteurs;
    for (double t : dates) facteurs.push_back(std::exp(-0.03 * t));
    return Courbe(dates, facteurs);
}

bool refuse_au_dela() {
    try {
        (void)courbe_plate().facteur(11.0);
    } catch (const std::out_of_range&) {
        return true;
    }
    return false;
}

} // namespace

int main() {
    try {
        const Courbe plate = courbe_plate();
        // Celle-ci n'est pas plate : elle distingue l'interpolation du logarithme des autres.
        const Courbe pentue({1.0, 3.0}, {0.98, 0.90});

        std::cout << "Etape 1, le facteur d'actualisation\n";
        verifie("il vaut 1 aujourd'hui", proche(plate.facteur(0.0), 1.0, 1e-12), "Traite le cas t = 0.");
        verifie("il retrouve les dates connues", proche(plate.facteur(5.0), 0.860708, 1e-6), "Attendu 0.860708 a 5 ans.");
        verifie("il interpole le logarithme", proche(pentue.facteur(2.0), 0.939149, 1e-6),
                "Attendu 0.939149. Si tu trouves 0.94, tu interpoles le facteur et non son logarithme.");
        verifie("il part de 1 avant la premiere date", proche(pentue.facteur(0.5), 0.989949, 1e-6), "Attendu 0.989949.");
        verifie("il refuse une date trop lointaine", refuse_au_dela(), "Lance std::out_of_range apres la derniere date.");

        const Swap swap(1'000'000.0, 0.025, 5);
        std::cout << "Etape 2, l'annuite\n";
        verifie("cinq paiements", proche(swap.annuite(plate), 4.573770, 1e-6),
                "Attendu 4.573770 : les annees 1 a 5, sans l'annee 0.");

        std::cout << "Etape 3, le taux juste\n";
        const double juste = swap.taux_juste(plate);
        verifie("courbe plate a 3 %", proche(juste, 0.0304545, 1e-7),
                "Attendu 0.0304545. Au numerateur : 1 moins le dernier facteur.");

        std::cout << "Etape 4, la valeur\n";
        const double valeur = swap.valeur(plate);
        verifie("payer moins que le taux juste fait gagner", valeur > 0.0,
                "Verifie le signe : on recoit le variable, on paie le fixe.");
        verifie("le montant", proche(valeur, 24947.78, 0.01), "Attendu 24947.78. As-tu multiplie par le nominal ?");
        verifie("au taux juste, la valeur est nulle",
                valeur != 0.0 && proche(Swap(1'000'000.0, juste, 5).valeur(plate), 0.0, 1e-6),
                "Les etapes 3 et 4 se contredisent.");

        std::cout << "Etape 5, la sensibilite\n";
        const double un = sensibilite(swap, plate);
        verifie("payer le fixe gagne quand les taux montent", un > 0.0, "Valeur apres la hausse, moins valeur avant.");
        verifie("le montant", proche(un, 463.86, 0.01),
                "Attendu 463.86 pour un point de base. Utilise courbe.decalee(0.0001).");
        Portefeuille deux;
        deux.ajoute(std::make_unique<Swap>(1'000'000.0, 0.025, 5));
        deux.ajoute(std::make_unique<Swap>(1'000'000.0, 0.025, 5));
        verifie("elle marche aussi sur un portefeuille", un != 0.0 && proche(sensibilite(deux, plate), 2.0 * un, 1e-6),
                "Passe par instrument.valeur(...), sans supposer que c'est un Swap.");
    } catch (const std::exception& e) {
        std::cout << "  ARRET  une exception est sortie de ton code : " << e.what() << '\n';
        return 1;
    }
    std::cout << (rates == 0 ? "\nTout est juste.\n" : "\nReprends la premiere etape ratee.\n");
    return rates == 0 ? 0 : 1;
}
