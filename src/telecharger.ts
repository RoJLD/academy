/** Donne un texte à enregistrer sous ce nom. */
export function telecharger(nom: string, texte: string): void {
  const url = URL.createObjectURL(new Blob([texte], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nom;
  a.click();
  // Safari lit l'adresse après le clic : la fermer tout de suite annulerait l'enregistrement.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
