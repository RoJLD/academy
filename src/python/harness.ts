/** Ce que l'exécution d'un exercice rend à la page. */
export interface CodeError { type: string; message: string; line: number | null }
export interface TestResult { name: string; ok: boolean; message: string; error: CodeError | null }
export interface RunResult { out: string; error: CodeError | null; tests: TestResult[] }

/** Programme Python qui exécute le code de l'élève puis les tests, dans le même espace de noms.
 *  Un test est une fonction `test_…` du bloc de tests : sa docstring est la phrase affichée, le
 *  message de son `assert` est l'aide montrée en cas d'échec. Partagé par la page et par vitest. */
export const HARNESS = `
import contextlib, inspect, io, json, sys, traceback

def _erreur(fichier):
    genre, valeur, tb = sys.exc_info()
    if isinstance(valeur, SyntaxError) and valeur.filename == fichier:
        ligne, message = valeur.lineno, valeur.msg
    else:
        lignes = [f.lineno for f in traceback.extract_tb(tb) if f.filename == fichier]
        ligne, message = (lignes[-1] if lignes else None), str(valeur)
    return {"type": genre.__name__, "message": message, "line": ligne}

def lancer(code, tests):
    sortie = io.StringIO()
    espace = {"__name__": "exercice"}
    rendu = {"out": "", "error": None, "tests": []}
    with contextlib.redirect_stdout(sortie), contextlib.redirect_stderr(sortie):
        try:
            exec(compile(code, "code", "exec"), espace)
        except BaseException:
            rendu["error"] = _erreur("code")
        else:
            exec(compile(tests, "tests", "exec"), espace)
            for nom, f in list(espace.items()):
                if not (nom.startswith("test_") and inspect.isfunction(f) and f.__code__.co_filename == "tests"):
                    continue
                essai = {"name": inspect.getdoc(f) or nom, "ok": True, "message": "", "error": None}
                try:
                    f()
                except AssertionError as e:
                    essai.update(ok=False, message=str(e))
                except BaseException:
                    essai.update(ok=False, error=_erreur("code"))
                rendu["tests"].append(essai)
    texte = sortie.getvalue()
    rendu["out"] = texte if len(texte) <= 4000 else texte[:4000] + "\\n…"
    return json.dumps(rendu)
`;

interface Runtime { runPython(code: string): unknown }

/** Prépare un Python chargé, et rend la fonction qui lance un exercice. */
export function prepare(py: Runtime): (code: string, tests: string) => RunResult {
  py.runPython(HARNESS);
  const run = py.runPython("lancer") as (code: string, tests: string) => string;
  return (code, tests) => JSON.parse(run(code, tests)) as RunResult;
}
