import { entier, melanger, parmi, type Hasard } from "./hasard";
import type { Modele, Paliers, Tiree } from "./modele";

// Chaque question montre un programme et demande ce qu'il affiche : un entier. `cpp.test.ts` compile et lance ces
// programmes avec g++, quand il est là, et compare avec la réponse calculée ici.

const ENONCE = "Qu'affiche ce programme ?";
const LECON = { debut: "cpp/premier-programme", classes: "cpp/classes", memoire: "cpp/memoire", templates: "cpp/templates-stl", pieges: "cpp/pieges" };

/** Un programme complet : ce qui précède `main`, puis son corps, une instruction par ligne. */
const programme = (avant: string[], corps: string[]): string =>
  [...avant, ...(avant.length ? [""] : []), "int main() {", ...corps.map((l) => (l ? `    ${l}` : l)), "}"].join("\n");

const modele = (type: string, titre: string, cible: number, lecon: string, tirer: (h: Hasard) => Omit<Tiree, "enonce">): Modele =>
  ({ type, titre, cible, lecon, tirer: (h) => ({ enonce: ENONCE, ...tirer(h) }) });

export const CPP: Paliers = {
  1: [
    modele("cpp.division", "Division entière", 30, LECON.debut, (h) => {
      const b = entier(h, 3, 9), a = (h() < 0.5 ? -1 : 1) * entier(h, 10, 60), q = Math.trunc(a / b), r = a - b * q;
      return { code: programme([], [`int a = ${a};`, `int b = ${b};`, "std::cout << 10 * (a / b) + a % b;"]), valeur: 10 * q + r,
               explication: `La division entière tronque vers zéro : ${a} / ${b} vaut ${q}, et le reste ${r} a le signe de a.` };
    }),
    modele("cpp.boucle", "Boucles", 30, LECON.debut, (h) => {
      const a = entier(h, 0, 5), p = entier(h, 2, 4), b = a + p * entier(h, 3, 5) + entier(h, 0, 1), inclus = h() < 0.5;
      const pris: number[] = [];
      for (let i = a; inclus ? i <= b : i < b; i += p) pris.push(i);
      return { code: programme([], ["int s = 0;", `for (int i = ${a}; i ${inclus ? "<=" : "<"} ${b}; i += ${p}) s += i;`, "std::cout << s;"]), valeur: pris.reduce((x, y) => x + y, 0),
               explication: `i prend les valeurs ${pris.join(", ")}.` };
    }),
    modele("cpp.reference", "Valeur ou référence", 35, LECON.debut, (h) => {
      const a = entier(h, 2, 9), m = entier(h, 2, 5), x = entier(h, 2, 12);
      return { code: programme([`void ajoute(int x) { x += ${a}; }`, `void multiplie(int& x) { x *= ${m}; }`], [`int n = ${x};`, "ajoute(n);", "multiplie(n);", "ajoute(n);", "std::cout << n;"]), valeur: x * m,
               explication: "ajoute reçoit une copie, n ne bouge pas. multiplie reçoit une référence et modifie n." };
    }),
    modele("cpp.vecteur", "Créer un vector", 35, LECON.templates, (h) => {
      const a = entier(h, 2, 8), b = entier(h, 9, 30), acc = h() < 0.5, c = entier(h, 1, 9);
      return { code: programme([], [acc ? `std::vector<int> v{${a}, ${b}};` : `std::vector<int> v(${a}, ${b});`, `v.push_back(${c});`, "int s = 0;", "for (int x : v) s += x;", "std::cout << s;"]),
               valeur: (acc ? a + b : a * b) + c,
               explication: acc ? `Avec des accolades, le vector contient ${a} et ${b}.` : `Avec des parenthèses, il contient ${a} fois la valeur ${b}.` };
    }),
  ],
  2: [
    modele("cpp.increment", "Avant ou après l'incrément", 40, LECON.debut, (h) => {
      const a = entier(h, 2, 9), b = entier(h, 1, 9), avant = h() < 0.5, x = (avant ? a + 1 : a) + b;
      return { code: programme([], [`int i = ${a};`, `int j = ${avant ? "++i" : "i++"} + ${b};`, "std::cout << i * j;"]), valeur: (a + 1) * x,
               explication: `${avant ? "++i donne la nouvelle valeur" : "i++ donne l'ancienne valeur"} : j = ${x}, et i vaut ensuite ${a + 1}.` };
    }),
    modele("cpp.conversion", "Conversions silencieuses", 40, LECON.pieges, (h) => {
      const b = entier(h, 2, 5), q = entier(h, 2, 9), a = b * q + entier(h, 1, b - 1), m = b * entier(h, 2, 5), entiere = h() < 0.5;
      return { code: programme([], [entiere ? `double x = ${a} / ${b};` : `double x = ${a}.0 / ${b};`, `std::cout << std::lround(x * ${m});`]), valeur: entiere ? q * m : (a * m) / b,
               explication: entiere ? `${a} / ${b} divise deux entiers : x vaut ${q}, puis se convertit en double.` : `${a}.0 est un double : la division garde ses décimales.` };
    }),
    modele("cpp.virtuel", "Méthodes virtuelles", 50, LECON.classes, (h) => {
      const [a, b, c, d] = melanger(h, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
      return { code: programme(["struct Base {", "    virtual ~Base() = default;", `    virtual int f() const { return ${a}; }`, `    int g() const { return ${b}; }`, "};", "struct Fille : Base {", `    int f() const override { return ${c}; }`, `    int g() const { return ${d}; }`, "};"],
                                ["Fille fille;", "const Base& x = fille;", "std::cout << 10 * x.f() + x.g();"]), valeur: 10 * c + b,
               explication: `f est virtuelle : c'est celle de Fille, ${c}. g ne l'est pas : le type de la référence décide, donc ${b}.` };
    }),
    modele("cpp.map", "Lire dans une map", 50, LECON.templates, (h) => {
      const k = entier(h, 2, 5), m = entier(h, 6, 14), absente = h() < 0.5, cle = absente ? k + entier(h, 1, 5) : 0;
      const taille = k + (absente ? 1 : 0), compte = absente ? 0 : Math.ceil(m / k);
      return { code: programme([], ["std::map<int, int> m;", `for (int i = 0; i < ${m}; ++i) m[i % ${k}]++;`, `int x = m[${cle}];`, "std::cout << 10 * m.size() + x;"]), valeur: 10 * taille + compte,
               explication: absente ? `Lire m[${cle}] crée la clé, avec la valeur 0 : la taille passe à ${taille}.` : `Les ${k} restes possibles font ${k} clés, et le reste 0 revient ${compte} fois.` };
    }),
  ],
  3: [
    modele("cpp.decoupage", "Copier une fille dans sa base", 60, LECON.classes, (h) => {
      const [a, b] = melanger(h, [1, 2, 3, 4, 5, 6, 7, 8, 9]), valeur1 = h() < 0.5;
      const v = "int par_valeur(Base x) { return x.f(); }", r = "int par_reference(const Base& x) { return x.f(); }", [un, deux] = valeur1 ? ["par_valeur", "par_reference"] : ["par_reference", "par_valeur"];
      return { code: programme(["struct Base {", "    virtual ~Base() = default;", `    virtual int f() const { return ${a}; }`, "};", "struct Fille : Base {", `    int f() const override { return ${b}; }`, "};", v, r],
                                ["Fille fille;", `std::cout << 10 * ${un}(fille) + ${deux}(fille);`]), valeur: valeur1 ? 10 * a + b : 10 * b + a,
               explication: `Passée par valeur, la fille est découpée : il ne reste qu'une Base, et f donne ${a}. Par référence, f donne ${b}.` };
    }),
    modele("cpp.destructeurs", "Compter les destructions", 60, LECON.memoire, (h) => {
      const m = entier(h, 2, 6), k = entier(h, 1, 3), bas = entier(h, 1, 2);
      const noms = ["b", "c", "d"].slice(0, k);
      return { code: programme(["int detruits = 0;", "struct T { ~T() { ++detruits; } };"],
                                ["T a;", "{", `    std::vector<T> v(${m});`, ...noms.map((x) => `    T ${x} = a;`), "}", ...Array.from({ length: bas }, (_, i) => `T e${i};`), "std::cout << detruits;"]), valeur: m + k,
               explication: `À la fin du bloc partent les ${m} éléments du vector et ${k === 1 ? "la copie" : `les ${k} copies`}. Les autres objets vivent encore quand la ligne s'affiche.` };
    }),
    modele("cpp.shared", "Compter les propriétaires", 60, LECON.memoire, (h) => {
      const m = entier(h, 3, 7), k = entier(h, 1, m - 1), faible = h() < 0.5;
      return { code: programme([], ["auto p = std::make_shared<int>(1);", `std::vector<std::shared_ptr<int>> v(${m}, p);`, faible ? "std::weak_ptr<int> q = p;" : "auto q = p;", `v.resize(${k});`, "std::cout << p.use_count();"]), valeur: 1 + k + (faible ? 0 : 1),
               explication: `p, ${k} élément${k > 1 ? "s" : ""} du vector${faible ? " ; un weak_ptr ne compte pas" : " et q"}.` };
    }),
    modele("cpp.capture", "Captures d'une lambda", 60, LECON.templates, (h) => {
      const a = entier(h, 1, 9), b = entier(h, 10, 20), c = entier(h, 1, 9);
      return { code: programme([], [`int x = ${a};`, "auto f = [x](int y) { return x + y; };", "auto g = [&x](int y) { return x * y; };", `x = ${b};`, `std::cout << f(${c}) + g(${c});`]), valeur: a + c + b * c,
               explication: `f a copié x quand il valait ${a}. g garde une référence et lit ${b}.` };
    }),
    modele("cpp.recursif", "Templates récursifs", 75, LECON.templates, (h) => {
      const a = entier(h, 2, 3), b = entier(h, 1, 4), c = entier(h, 0, 3), m = entier(h, 3, 4);
      let x = c;
      for (let i = 0; i < m; i++) x = a * x + b;
      return { code: programme(["template <int N>", `struct F { static constexpr int valeur = ${a} * F<N - 1>::valeur + ${b}; };`, "template <>", `struct F<0> { static constexpr int valeur = ${c}; };`], [`std::cout << F<${m}>::valeur;`]), valeur: x,
               explication: `On part de F<0> = ${c}, et on applique ${m} fois x → ${a}x + ${b}, à la compilation.` };
    }),
  ],
  4: [
    modele("cpp.non-signe", "Entiers non signés", 60, LECON.pieges, (h) => {
      const a = entier(h, 1, 250), moins = h() < 0.5, b = moins ? entier(h, a + 1, 255) : entier(h, 256 - a, 255);
      return { code: programme([], [`std::uint8_t a = ${a};`, `a ${moins ? "-=" : "+="} ${b};`, "std::cout << static_cast<int>(a);"]), valeur: moins ? a - b + 256 : a + b - 256,
               explication: `Un entier non signé de 8 bits compte modulo 256 : ${a} ${moins ? "−" : "+"} ${b} fait ${moins ? a - b : a + b}, ramené entre 0 et 255.` };
    }),
    modele("cpp.constructeur-virtuel", "Virtuelle dans un constructeur", 75, LECON.classes, (h) => {
      const [a, b] = melanger(h, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
      return { code: programme(["struct Base {", "    int n;", "    Base() : n(f()) {}", "    virtual ~Base() = default;", `    virtual int f() const { return ${a}; }`, "};", "struct Fille : Base {", `    int f() const override { return ${b}; }`, "};"], ["Fille x;", "std::cout << 10 * x.n + x.f();"]), valeur: 10 * a + b,
               explication: `Pendant le constructeur de Base, l'objet n'est pas encore une Fille : f donne ${a}. Ensuite, elle donne ${b}.` };
    }),
    modele("cpp.deplacement", "Copies et déplacements", 90, LECON.memoire, (h) => {
      const gestes = [
        { ligne: "v.push_back(a);", copie: 1, deplace: 0 }, { ligne: "v.push_back(std::move(a));", copie: 0, deplace: 1 },
        { ligne: "v.push_back(T{});", copie: 0, deplace: 1 }, { ligne: "v.emplace_back();", copie: 0, deplace: 0 },
        { ligne: "v.push_back(v[0]);", copie: 1, deplace: 0 },
      ];
      const pris = Array.from({ length: entier(h, 3, 5) }, () => parmi(h, gestes)), copies = pris.reduce((s, g) => s + g.copie, 0), deplacements = pris.reduce((s, g) => s + g.deplace, 0);
      return { code: programme(["int copies = 0, deplacements = 0;", "struct T {", "    T() = default;", "    T(const T&) { ++copies; }", "    T(T&&) noexcept { ++deplacements; }", "};"],
                                ["T a;", "std::vector<T> v;", "v.reserve(10);", "v.emplace_back();", ...pris.map((g) => g.ligne), "std::cout << 10 * copies + deplacements;"]), valeur: 10 * copies + deplacements,
               explication: `${copies} copie${copies > 1 ? "s" : ""}, ${deplacements} déplacement${deplacements > 1 ? "s" : ""}. push_back copie un objet nommé, déplace un temporaire ou un std::move ; emplace_back construit sur place. reserve évite les transferts.` };
    }),
    modele("cpp.repli", "Expressions de repli", 75, LECON.templates, (h) => {
      const x = Array.from({ length: entier(h, 3, 5) }, () => entier(h, 1, 20)), droite = h() < 0.5;
      return { code: programme(["template <class... T>", `int f(T... x) { return ${droite ? "(x - ...)" : "(... - x)"}; }`], [`std::cout << f(${x.join(", ")});`]),
               valeur: droite ? x.reduceRight((s, y) => y - s) : x.reduce((s, y) => s - y),
               explication: droite ? `Le repli à droite groupe par la fin : ${x.slice(0, -1).map((y) => `${y} − (`).join("")}${x[x.length - 1]}${")".repeat(x.length - 1)}.` : `Le repli à gauche se lit dans l'ordre : ${x.join(" − ")}.` };
    }),
  ],
};
