/** Une ligne seule `::widget[Nom]` insère une visualisation du registre WIDGETS. */
export const WIDGET_LINE = /^::widget\[([A-Za-z][A-Za-z0-9]*)\]\s*$/;

/** Un exercice de code : trois blocs qui se suivent, ```python exercice, ```python tests et
 *  ```python solution. Le premier est le code de départ montré à l'élève. */
const EXERCISE_FENCE = /^```python (exercice|tests|solution)\s*$/;
const EXERCISE_ORDER = ["exercice", "tests", "solution"] as const;

/** Une vidéo : ```video nom, puis son titre sur une ligne, puis le texte dit, à lire. Les fichiers sont
 *  public/videos/<nom>.mp4 et <nom>.jpg, l'image d'attente. */
const VIDEO_FENCE = /^```video ([a-z0-9][a-z0-9-]*)\s*$/;

export interface Video { name: string; title: string; transcript: string }
export interface Exercise { starter: string; tests: string; solution: string }

export type Segment =
  | { kind: "md"; text: string }
  | { kind: "widget"; name: string }
  | ({ kind: "exercise" } & Exercise)
  | ({ kind: "video" } & Video);

function parse(md: string): { segments: Segment[]; errors: string[] } {
  const segments: Segment[] = [];
  const errors: string[] = [];
  let buf: string[] = [];
  let blocks: string[] = [];   // blocs déjà lus de l'exercice en cours, dans l'ordre attendu
  const incomplete = () => {
    if (blocks.length) errors.push(`exercice sans bloc « python ${EXERCISE_ORDER[blocks.length]} » juste après « python ${EXERCISE_ORDER[blocks.length - 1]} »`);
    blocks = [];
  };
  const flush = () => {
    const text = buf.join("\n");
    if (text.trim()) {
      incomplete();
      segments.push({ kind: "md", text });
    }
    buf = [];
  };
  const lines = md.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const widget = WIDGET_LINE.exec(lines[i]);
    const fence = EXERCISE_FENCE.exec(lines[i]);
    const video = VIDEO_FENCE.exec(lines[i]);
    if (widget) {
      flush();
      incomplete();
      segments.push({ kind: "widget", name: widget[1] });
    } else if (video) {
      flush();
      incomplete();
      const text: string[] = [];
      for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) text.push(lines[i]);
      if (i >= lines.length) errors.push(`vidéo ${video[1]} : bloc jamais fermé`);
      const [title = "", ...said] = text.join("\n").trim().split("\n");
      const transcript = said.join("\n").trim();
      if (!title || !transcript) errors.push(`vidéo ${video[1]} : un titre, puis le texte dit`);
      segments.push({ kind: "video", name: video[1], title: title.trim(), transcript });
    } else if (fence) {
      flush();
      const code: string[] = [];
      for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) code.push(lines[i]);
      if (i >= lines.length) errors.push(`bloc « python ${fence[1]} » jamais fermé`);
      if (fence[1] === "exercice") incomplete();
      if (fence[1] !== EXERCISE_ORDER[blocks.length]) {
        errors.push(`bloc « python ${fence[1]} » hors d'un exercice (ordre : ${EXERCISE_ORDER.join(", ")})`);
        blocks = [];
        continue;
      }
      if (!code.join("").trim()) errors.push(`bloc « python ${fence[1]} » vide`);
      blocks.push(code.join("\n"));
      if (blocks.length === EXERCISE_ORDER.length) {
        const [starter, tests, solution] = blocks;
        segments.push({ kind: "exercise", starter, tests, solution });
        blocks = [];
      }
    } else {
      buf.push(lines[i]);
    }
  }
  flush();
  incomplete();
  return { segments, errors };
}

export function splitWidgets(md: string): Segment[] {
  return parse(md).segments;
}

export function widgetNames(md: string): string[] {
  return splitWidgets(md).flatMap((s) => (s.kind === "widget" ? [s.name] : []));
}

export function exercises(md: string): Exercise[] {
  return splitWidgets(md).flatMap((s) => (s.kind === "exercise" ? [s] : []));
}

export function videoNames(md: string): string[] {
  return splitWidgets(md).flatMap((s) => (s.kind === "video" ? [s.name] : []));
}

/** Erreurs d'écriture des exercices et des vidéos d'une leçon ; [] s'il n'y en a pas. */
export function blockErrors(md: string): string[] {
  return parse(md).errors;
}
