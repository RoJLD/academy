/** Une ligne seule `::widget[Nom]` insère une visualisation du registre WIDGETS. */
export const WIDGET_LINE = /^::widget\[([A-Za-z][A-Za-z0-9]*)\]\s*$/;

export type Segment = { kind: "md"; text: string } | { kind: "widget"; name: string };

export function splitWidgets(md: string): Segment[] {
  const out: Segment[] = [];
  let buf: string[] = [];
  const flush = () => {
    const text = buf.join("\n");
    if (text.trim()) out.push({ kind: "md", text });
    buf = [];
  };
  for (const line of md.split(/\r?\n/)) {
    const m = WIDGET_LINE.exec(line);
    if (m) {
      flush();
      out.push({ kind: "widget", name: m[1] });
    } else {
      buf.push(line);
    }
  }
  flush();
  return out;
}

export function widgetNames(md: string): string[] {
  return splitWidgets(md).flatMap((s) => (s.kind === "widget" ? [s.name] : []));
}
