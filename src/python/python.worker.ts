/** Python (Pyodide) dans un fil à part : la page reste fluide, et une boucle sans fin s'arrête en
 *  fermant le fil. Les fichiers viennent du site lui-même, aucun autre serveur n'est contacté. */
import { prepare, type RunResult } from "./harness";

export type Request = { base: string; code: string; tests: string };
export type Reply = { type: "ready" } | { type: "result"; result: RunResult } | { type: "failed"; message: string };

let runner: Promise<ReturnType<typeof prepare>> | undefined;

async function load(base: string) {
  const { loadPyodide } = await import(/* @vite-ignore */ `${base}pyodide.mjs`) as typeof import("pyodide");
  return prepare(await loadPyodide({ indexURL: base }));
}

const send = (r: Reply) => postMessage(r);

onmessage = async ({ data }: MessageEvent<Request>) => {
  try {
    runner ??= load(data.base);
    const run = await runner;
    send({ type: "ready" });
    send({ type: "result", result: run(data.code, data.tests) });
  } catch (e) {
    runner = undefined;
    send({ type: "failed", message: String(e) });
  }
};
