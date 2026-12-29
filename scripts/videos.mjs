#!/usr/bin/env node
/** Les vidéos montrent des démos du site : dit lesquelles sont à refaire parce que leur démo a changé.
 *
 *     npm run videos                        # l'état de chaque vidéo
 *     npm run videos -- noter monte-carlo   # après l'avoir refaite : retient la démo filmée
 *
 * `scripts/videos.json` dit, pour chaque vidéo, les fichiers de la démo filmée et leur empreinte. N'arrête ni les
 * tests ni la publication : une retouche de la démo ne rend pas toujours sa vidéo fausse, c'est à toi de voir.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const REGISTRE = "scripts/videos.json";

/** Empreinte des fichiers, indépendante des fins de ligne de la machine. */
export function empreinte(fichiers, root = ROOT) {
  const h = createHash("sha256");
  for (const f of fichiers) h.update(f + "\0" + readFileSync(join(root, f), "utf-8").replace(/\r\n/g, "\n") + "\0");
  return h.digest("hex").slice(0, 16);
}

/** Les noms des vidéos dont la démo a changé depuis le tournage. */
export function aRefaire(registre, root = ROOT) {
  return Object.entries(registre).filter(([, v]) => empreinte(v.filme, root) !== v.empreinte).map(([nom]) => nom);
}

if (process.argv[1]?.endsWith("videos.mjs")) {
  const registre = JSON.parse(readFileSync(join(ROOT, REGISTRE), "utf-8"));
  const [quoi, nom] = process.argv.slice(2);
  if (quoi === "noter" && registre[nom]) {
    registre[nom].empreinte = empreinte(registre[nom].filme);
    writeFileSync(join(ROOT, REGISTRE), JSON.stringify(registre, null, 2) + "\n");
    console.log(`${nom} : démo filmée retenue`);
  } else if (quoi) {
    console.error(`Usage : npm run videos [-- noter <${Object.keys(registre).join("|")}>]`);
    process.exitCode = 1;
  } else {
    const perimees = aRefaire(registre);
    for (const n of Object.keys(registre)) console.log(`${n} : ${perimees.includes(n) ? "à refaire, sa démo a changé" : "à jour"}`);
  }
}
