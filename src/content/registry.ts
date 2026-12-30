import { lazy, type ComponentType } from "react";
import { BlackScholesScene } from "../components/scenes/BlackScholesScene";
import { HedgingScene } from "../components/scenes/HedgingScene";
import { MonteCarloScene } from "../components/scenes/MonteCarloScene";
import { MonteCarloSteps } from "../components/scenes/MonteCarloSteps";

/** Leçons écrites en TSX (kind = component), clé = valeur de `component` dans course.json : `hmm/<fichier>`. Chacune
 *  se charge à son ouverture : avec leurs dessins, elles pèsent trop pour qui vient lire autre chose. */
export const COMPONENT_LESSONS: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, ComponentType>>("../lessons/*/*.tsx")).map(([chemin, charger]) => [
    chemin.slice("../lessons/".length, -".tsx".length),
    lazy(async () => ({ default: Object.values(await charger())[0] })),
  ]),
);

/** Visualisations insérables dans une leçon markdown par `::widget[Nom]`. Un widget se rend sans
 *  prop requise, et suit la langue de la page. */
export const WIDGETS: Record<string, ComponentType> = {
  BlackScholesScene,
  HedgingScene,
  MonteCarloScene,
  MonteCarloSteps,
};
