/// <reference types="vitest/config" />
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { ecrirePages } from "./scripts/pages.mjs";

// Single source of truth for the app version: package.json (sidebar footer).
const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL("./package.json", import.meta.url)), "utf-8"),
) as { version: string };

/** GitHub Pages sert 404.html pour toute adresse inconnue : une copie d'index.html permet de recharger
 *  un lien profond. Le site public a en plus une page par cours et par leçon (scripts/pages.mjs) ; le 404
 *  reste pour les autres adresses. `apply: "build"` : le serveur de dev et vitest
 *  appellent aussi closeBundle à leur fermeture, sans dist/ à copier. */
function spaFallback(outDir: string, prive: boolean): Plugin {
  return {
    name: "academia-404",
    apply: "build",
    closeBundle() {
      const f = (n: string) => fileURLToPath(new URL(`./${outDir}/${n}`, import.meta.url));
      if (!prive) ecrirePages(f(""), fileURLToPath(new URL("./content/", import.meta.url)));
      copyFileSync(f("index.html"), f("404.html"));
    },
  };
}

/** Le Python de la page (Pyodide), servi par le site lui-même : aucun autre serveur n'est contacté. Le
 *  dossier porte la version, donc une mise à jour n'est jamais mêlée à une copie en cache. */
const PYODIDE_DIR = fileURLToPath(new URL("./node_modules/pyodide/", import.meta.url));
const PYODIDE_VERSION = (JSON.parse(readFileSync(`${PYODIDE_DIR}package.json`, "utf-8")) as { version: string }).version;
const PYODIDE_FILES: Record<string, string> = {
  "pyodide.mjs": "text/javascript",
  "pyodide.asm.mjs": "text/javascript",
  "pyodide.asm.wasm": "application/wasm",
  "python_stdlib.zip": "application/zip",
  "pyodide-lock.json": "application/json",
};

function pyodideFiles(outDir: string): Plugin {
  const dossier = `pyodide-${PYODIDE_VERSION}`;
  return {
    name: "academia-pyodide",
    configureServer(server) {
      server.middlewares.use(`/academy/${dossier}/`, (req, res, next) => {
        const nom = (req.url ?? "").replace(/^\//, "").split("?")[0];
        if (!Object.hasOwn(PYODIDE_FILES, nom)) return next();
        res.setHeader("Content-Type", PYODIDE_FILES[nom]);
        createReadStream(PYODIDE_DIR + nom).pipe(res);
      });
    },
    closeBundle() {
      if (this.meta.watchMode || !existsSync(fileURLToPath(new URL(`./${outDir}/index.html`, import.meta.url)))) return;
      const cible = fileURLToPath(new URL(`./${outDir}/${dossier}/`, import.meta.url));
      mkdirSync(cible, { recursive: true });
      for (const nom of Object.keys(PYODIDE_FILES)) copyFileSync(PYODIDE_DIR + nom, cible + nom);
    },
  };
}

/** `academia:sources` → la racine publique, ou les deux en mode privé. Un seul point de bascule :
 *  en mode public, `sources.private.ts` n'est jamais importé, donc rien du privé n'entre dans le
 *  graphe de modules. */
function academiaSources(mode: string): Plugin {
  const cible = mode === "private" ? "sources.private.ts" : "sources.public.ts";
  return {
    name: "academia-sources",
    resolveId(id) {
      if (id === "academia:sources") return fileURLToPath(new URL(`./src/content/${cible}`, import.meta.url));
      return null;
    },
  };
}

export default defineConfig(({ mode }) => {
  const prive = mode === "private";
  if (prive && !existsSync(fileURLToPath(new URL("./content-private/_canari.json", import.meta.url)))) {
    throw new Error("content-private/ absent : le build privé demande le dépôt des cours privés (voir README.md)");
  }
  const outDir = prive ? "dist-private" : "dist";
  return {
    base: "/academy/",
    plugins: [react(), academiaSources(mode), spaFallback(outDir, prive), pyodideFiles(outDir)],
    define: { __APP_VERSION__: JSON.stringify(pkg.version), __PYODIDE_VERSION__: JSON.stringify(PYODIDE_VERSION) },
    worker: { format: "es" },
    server: { fs: { allow: ["."] } },
    build: { outDir, sourcemap: false, emptyOutDir: true },
    // Des tests relisent tout le dépôt ou lancent git : plus que les 5 secondes d'usine sur un PC chargé.
    test: { include: ["src/**/*.test.{ts,tsx}", "scripts/*.test.mjs"], testTimeout: 60_000 },
  };
});
