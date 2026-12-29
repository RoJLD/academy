const o=`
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
`;function a(e){e.runPython(o);const t=e.runPython("lancer");return(n,i)=>JSON.parse(t(n,i))}let s;async function c(e){const{loadPyodide:t}=await import(`${e}pyodide.mjs`);return a(await t({indexURL:e}))}const r=e=>postMessage(e);onmessage=async({data:e})=>{try{s??(s=c(e.base));const t=await s;r({type:"ready"}),r({type:"result",result:t(e.code,e.tests)})}catch(t){s=void 0,r({type:"failed",message:String(t)})}};
