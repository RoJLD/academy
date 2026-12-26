import { PRIVATE_CANARY } from "../content/load";

/** Bannière du build PRIVÉ. Elle porte le jeton du canari : si ce jeton se retrouve dans un
 *  artefact public, c'est qu'une garde a laissé passer du privé. */
export function PrivateBanner() {
  if (PRIVATE_CANARY === null) return null;
  return (
    <div data-testid="banniere-privee" data-canari={PRIVATE_CANARY}
         className="bg-amber-600 text-white text-xs px-3 py-1 mb-4">
      Academy privée — ne pas publier
    </div>
  );
}
