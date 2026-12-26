# Academy

Cours interactifs en libre accès : leçons, cartes de révision et quiz notés.
Le site : <https://robin-denis.com/academy/>

| Catégorie | Cours | Langue |
|---|---|---|
| Finance | Finance quantitative, 4 leçons | français, anglais |
| Modèles statistiques | Modèles de Markov cachés, 16 leçons | anglais |

La progression reste dans le navigateur : ni compte, ni envoi de données.

## Lancer

Node 22 ou plus récent.

    npm ci
    npm run dev            # http://localhost:5173/academy/
    npm test               # tests, et validation de tous les cours
    npm run build          # le site, dans dist/
    npm run check:public   # ni secret, ni adresse personnelle dans le dépôt
    npm ci --prefix e2e && npm run e2e    # tests dans un navigateur (Playwright)

## Ajouter un cours

Un cours est un dossier de `content/` ; le moteur (`src/`) ne change pas.

- `course.json` : titre, niveau, catégorie (`collection`), compétences, liste des leçons.
- `lessons/<id>.<fr|en>.md` : le corps d'une leçon. Une seule langue suffit, l'autre page le signale.
- `quiz/<id>.json` : ses cartes et ses questions.

Les catégories sont dans `content/_collections.json`, les compétences dans `content/_competences.json`.
Une leçon peut aussi être un composant (`kind: "component"`, déclaré dans `src/content/registry.ts`), comme
celles du cours HMM. Un cours mal formé fait échouer les tests et le build.

## Cours privés

Des cours peuvent rester privés : ils vivent dans un autre dépôt, cloné dans `content-private/`, que git ignore ici.

    npm run build:private     # les deux racines, dans dist-private/
    npm run preview:private   # http://127.0.0.1:4174/academy/, sur cette machine seulement

Le build public ne lit jamais ce dossier. S'il est présent, `scripts/check-bundle.mjs` refuse en plus tout site
qui en contiendrait le jeton, un identifiant ou un titre.

## Publier

    npm run publish:site               # construit et contrôle, ne pousse rien
    npm run publish:site -- --apply    # pousse le site sur la branche gh-pages

## English

Interactive courses (lessons, flashcards, graded quizzes): quantitative finance in French and English, hidden Markov
models in English, at <https://robin-denis.com/academy/>. Progress stays in your browser: no account, nothing sent.

## Licence

[PolyForm Noncommercial 1.0.0](LICENSE.md): use, change and share these courses and this code for any noncommercial
purpose. For a paid product or service, open an issue to ask for a commercial license first. See [NOTICE](NOTICE) for
the third-party libraries.
