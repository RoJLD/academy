# Academy

Cours interactifs en libre accès : leçons, cartes de révision et quiz notés.
Le site : <https://robin-denis.com/academy/>

| Catégorie | Cours | Langue |
|---|---|---|
| Finance | Finance quantitative, 4 leçons | français, anglais |
| Finance | Matières premières, 3 leçons | français |
| Mathématiques | Probabilités pour les entretiens, 4 leçons | français |
| Mathématiques | Calcul mental rapide, 3 leçons | français |
| Mathématiques | Statistiques pour les entretiens, 4 leçons | français |
| Mathématiques | Algèbre linéaire pour les entretiens, 3 leçons | français |
| Mathématiques | Processus stochastiques pour les entretiens, 4 leçons | français |
| Programmation | C++ pour quant développeur, 7 leçons | français |
| Modèles statistiques | Modèles de Markov cachés, 16 leçons | anglais |
| IA en entreprise | L'IA en entreprise, 7 leçons | français |

La progression reste dans le navigateur : ni compte, ni envoi de données. En bas de l'accueil, « Sauvegarder » en fait un
fichier `academy.sauvegarde/v1` et « Reprendre une sauvegarde » l'ajoute à un autre appareil, sans rien y effacer.

## Lancer

Node 22.18 ou plus récent.

    npm ci
    npm run dev            # http://localhost:5173/academy/
    npm test               # tests, et validation de tous les cours
    npm run build          # le site, dans dist/
    npm run check:public   # ni secret, ni adresse personnelle dans le dépôt
    npm ci --prefix e2e && npm run e2e    # tests dans un navigateur (Playwright)

Ces tests ouvrent aussi chaque page à 360 et 390 px de large, la taille d'un téléphone
(`e2e/tests/telephone.spec.ts`). Ils refusent un texte trop étroit, un bloc qui sort de l'écran ou un bouton de
moins de 44 px. Un nouveau cours y passe sans rien ajouter. Un dessin plus large que l'écran se met dans un cadre
qui défile (`overflow-x-auto`).

## S'entraîner contre la montre

La page `/academy/entrainement` pose des questions courtes pendant 2, 5 ou 10 minutes : calcul mental et probabilités
tirés au hasard, maths d'entretien (les quiz des cours), lecture de code Python et C++ et de requêtes SQL, produits de taux,
valorisation d'options et mesure du risque. La correction vient à la fin, avec les types de questions les plus fragiles.

« Surprends-moi » pose cinq questions sans chrono, tirées dans tous les domaines de tous les cours. La page montre
ensuite ce qui était su un jour et raté la dernière fois. Une réponse de cette séance porte `surprise: true`.

La fraîcheur estime, pour chaque type de question, la chance de répondre juste maintenant. Elle suit la courbe d'oubli
de FSRS, `1 / (1 + jours / (9 × solidité))`. Une bonne réponse un autre jour augmente la solidité, une erreur la divise
par trois. Les réglages, dans `src/entrainement/fraicheur.ts`, sont une première estimation : ils restent à comparer aux
réponses des séances surprises. « Surprends-moi » tire plus souvent ce qui n'est pas mesuré ou ce qui s'efface.

« Travailler une notion » choisit la méthode d'après les réponses déjà données : un exemple corrigé tant que la notion n'a
jamais été réussie, ou après deux échecs de suite ; des questions quand elle est fragile ; un mélange avec d'autres notions
quand elle est solide. Chaque réponse est corrigée aussitôt, et on peut prendre une autre méthode. Les seuils sont dans
`src/entrainement/methode.ts`. Une réponse de cette séance porte `methode` : `exemple`, `questions` ou `melange`.

Une épreuve donne un grade par expertise : apprenti, junior, confirmé ou senior. Elle compte vingt questions, dont seize
justes, en deux fois le temps visé, et se réussit deux jours différents. Un grade acquis ne baisse jamais. Le grade d'un
métier suit sa compétence indispensable la plus faible (`METIERS`, dans `src/entrainement/grades.ts`). Un domaine
n'a d'épreuve que si ses questions sont tirées sans fin, pour qu'on ne puisse pas les retenir : calcul mental,
probabilités, C++, taux, valorisation et risque (`src/entrainement/metier.ts`). `scripts/verifier-cpp.test.mjs` compile
les programmes C++ avec `g++` et compare ce qu'ils affichent avec la réponse annoncée ; sans `g++`, il est sauté. Le
fichier enregistré porte aussi `epreuves: [{at, expertise, palier, justes, total}]`.

« Mes questions d'entretien » charge un fichier que l'élève apporte, au format `academy.questions/v1` :
`{format, questions: [{id, question, reponse, theme}]}`. On répond à voix haute, on lit la réponse, puis on dit soi-même si
on la savait. Ces questions entrent dans la fraîcheur et dans « Surprends-moi ». Elles restent dans le navigateur
(`academia-mes-questions`, 300 au plus), et ni la sauvegarde de la progression ni « Enregistrer mes réponses » n'en
emportent le texte. Aucune vraie question d'entretien ne vient dans ce dépôt : les exemples des tests sont inventés.

Chaque réponse est gardée dans le navigateur, 5 000 au plus. « Enregistrer mes réponses » donne un fichier au format
`academy.reponses/v1` : `{format, reponses: [{at, serie, type, competence, issue, ms, cible}]}`, où `issue` vaut
`juste`, `faux` ou `passee`, et où `ms` et `cible` sont le temps passé et le temps visé, en millisecondes.

Le code est dans `src/entrainement/`, les questions Python et SQL dans `src/entrainement/banque/`. Après y avoir
touché, `python scripts/verifier-banque.py` exécute chaque question et compare avec la réponse annoncée.

## Mes besoins

La page `/academy/besoins` laisse cocher ce qui aide : pas de chronomètre, un exemple d'abord, un texte plus grand et aéré. Le site
suit aussitôt. Aucun trouble n'est demandé. Les choix restent dans le navigateur (`academia-besoins`) et la sauvegarde de la
progression ne les emporte pas. Un besoin s'ajoute dans `src/store/besoinsStore.ts`, sous le nom que lui donne Vitalité.

## Essayer et donner son avis

La page `/academy/essai` propose un premier essai d'un quart d'heure, puis trois questions. Elle prépare un message que la
personne copie ou partage elle-même : le site ne reçoit rien, et le message ne contient que ce qu'elle a écrit. Elle y dit
aussi si son avis peut être cité ; sans choix de sa part, c'est non (`src/avis.ts`).

## Ajouter un cours

Un cours est un dossier de `content/` ; le moteur (`src/`) ne change pas.

- `course.json` : titre, niveau, catégorie (`collection`), compétences, liste des leçons.
- `lessons/<id>.<fr|en>.md` : le corps d'une leçon. Une seule langue suffit, l'autre page le signale.
- `quiz/<id>.json` : ses cartes et ses questions.

Dans une leçon en markdown, une ligne `::widget[Nom]` insère une démo ou un schéma (`WIDGETS`, dans
`src/content/registry.ts`). Un exercice de code s'écrit en trois blocs qui se suivent :

| Bloc | Contenu |
|---|---|
| ` ```python exercice ` | le code de départ, que l'élève complète |
| ` ```python tests ` | des fonctions `test_…` : leur docstring est la phrase affichée, le message de l'`assert` est l'aide |
| ` ```python solution ` | une solution, montrée à la demande |

Il tourne dans la page avec [Pyodide](https://pyodide.org), sans serveur, et seule la bibliothèque standard de Python
est là. `npm test` joue chaque exercice : la solution doit passer tous les tests, le code de départ en rater au moins un.

Un exercice de C++ se fait hors de la page, avec un vrai compilateur. Le code de départ et ses tests sont dans
`public/exercices/<nom>/`, que le site sert tels quels ; une solution est dans `exercices/<nom>/`, et la leçon n'y mène
pas. `npm test` compile les deux avec `g++` (ou `CXX`) quand il est là, et toujours sur la CI.

Une vidéo s'écrit en un bloc ` ```video nom ` : son titre sur la première ligne, puis le texte dit. Ses fichiers sont
`public/videos/<nom>.mp4` et `<nom>.jpg`, l'image d'attente. `npm run videos` dit lesquelles sont à refaire parce que la
démo filmée a changé (`scripts/videos.json`).

Une démo peut aussi s'ouvrir en grand, avec son code : c'est un studio, une page sous `/studio/` dont les réglages
sont dans l'adresse (`src/components/academy/Studio.tsx`, et une page par studio dans `src/pages/`).

Les catégories sont dans `content/_collections.json`, les compétences dans `content/_competences.json`.
Une leçon peut aussi être un composant (`kind: "component"`, un fichier de `src/lessons/<cours>/` avec un seul export), comme
celles du cours HMM. Un cours mal formé fait échouer les tests et le build.

## Cours privés

Des cours peuvent rester privés : ils vivent dans un autre dépôt, cloné dans `content-private/`, que git ignore ici.

    npm run build:private     # les deux racines, dans dist-private/
    npm run preview:private   # http://127.0.0.1:4174/academy/, sur cette machine seulement

Le dépôt privé garde l'original de chaque cours, et un nouveau cours est privé. On choisit ensuite, cours par
cours, ce qu'on partage. Sans `--apply`, chaque commande montre ce qu'elle ferait et n'écrit rien.

    npm run cours -- liste                          # chaque cours : privé, partagé, ou modifié depuis
    npm run cours -- nouveau mon-cours --titre "Mon cours" --collection finance --competence qf.risque.mesurer
    npm run cours -- partager mon-cours             # contrôle le cours et montre ce qui sortirait
    npm run cours -- retirer mon-cours              # enlève la copie publique, garde l'original
    npm run cours -- reprendre mon-cours            # ramène dans l'original une copie publique améliorée

Partager écrit seulement dans `content/` : rien ne part tant qu'on ne pousse pas et qu'on ne publie pas. Un cours
qui contient un secret, un terme privé ou un lien vers un cours privé est refusé. Celui qui demande l'accord
d'autres personnes (`content-private/_accords.json`) l'est tant que cet accord n'est pas noté. Retirer un cours ne
reprend pas les copies déjà faites, ni l'historique git.

Le build public ne lit jamais ce dossier. S'il est présent, `scripts/check-bundle.mjs` refuse en plus tout site
qui en contiendrait le jeton, un identifiant ou un titre.

## Des lacunes aux cours

    npm run lacunes -- chemin/vers/gaps.json    # les cours à suivre, et ceux qui manquent

Lit les lacunes notées en entretien (`{date, kind, text, status, theme}`, le fichier que tient career-ops) et les
rapproche des cours par leurs compétences, avec la table `scripts/lacunes.json`. N'écrit rien et n'envoie rien ;
le fichier de lacunes est personnel et reste hors de ce dépôt.

## Publier

Le build écrit une page par cours et par leçon, avec son titre et son résumé (`scripts/pages.mjs`), et un
`sitemap.xml`. Sans elles, GitHub Pages répondrait 404 à ces adresses et Google ne garderait que l'accueil.

    npm run publish:site               # construit et contrôle, ne pousse rien
    npm run publish:site -- --apply    # pousse le site sur la branche gh-pages

## English

Interactive courses (lessons, flashcards, graded quizzes): quantitative finance in French and English, probability,
mental arithmetic, statistics, linear algebra, stochastic processes, commodities, C++ for quant developers and AI at work in French, hidden Markov models in English, at <https://robin-denis.com/academy/>. Progress stays in your browser: no account, nothing sent.

## Licence

[PolyForm Noncommercial 1.0.0](LICENSE.md): use, change and share these courses and this code for any noncommercial
purpose. For a paid product or service, open an issue to ask for a commercial license first. See [NOTICE](NOTICE) for
the third-party libraries.
