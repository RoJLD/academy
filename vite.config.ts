/// <reference types="vitest/config" />
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Single source of truth for the app version: package.json (sidebar footer).
const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL("./package.json", import.meta.url)), "utf-8"),
) as { version: string };

/** GitHub Pages sert 404.html pour toute adresse inconnue : une copie d'index.html permet de recharger
 *  un lien profond (/academy/<cours>/<leçon>). `apply: "build"` : le serveur de dev et vitest
 *  appellent aussi closeBundle à leur fermeture, sans dist/ à copier. */
function spaFallback(outDir: string): Plugin {
  return {
    name: "academia-404",
    apply: "build",
    closeBundle() {
      const f = (n: string) => fileURLToPath(new URL(`./${outDir}/${n}`, import.meta.url));
      copyFileSync(f("index.html"), f("404.html"));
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
    plugins: [react(), academiaSources(mode), spaFallback(outDir)],
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    server: { fs: { allow: ["."] } },
    build: { outDir, sourcemap: false, emptyOutDir: true },
    test: { include: ["src/**/*.test.{ts,tsx}", "scripts/*.test.mjs"] },
  };
});
