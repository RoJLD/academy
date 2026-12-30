import type { ComponentType } from "react";
import { BlackScholesScene } from "../components/scenes/BlackScholesScene";
import { MonteCarloScene } from "../components/scenes/MonteCarloScene";
import { MonteCarloSteps } from "../components/scenes/MonteCarloSteps";
import { Lesson1WhatIsAnHmm } from "../lessons/hmm/lesson-1-what-is-an-hmm";
import { Lesson2MarkovChains } from "../lessons/hmm/lesson-2-markov-chains";
import { Lesson3ForwardAlgorithm } from "../lessons/hmm/lesson-3-forward-algorithm";
import { Lesson4Viterbi } from "../lessons/hmm/lesson-4-viterbi";
import { Lesson5BaumWelch } from "../lessons/hmm/lesson-5-baum-welch";
import { Lesson6ConstrainedTopologies } from "../lessons/hmm/lesson-6-constrained-topologies";
import { Lesson7Nhmm } from "../lessons/hmm/lesson-7-nhmm";
import { Lesson8GmmHmm } from "../lessons/hmm/lesson-8-gmm-hmm";
import { Lesson9FactorialNhmm } from "../lessons/hmm/lesson-9-factorial-nhmm";
import { Lesson10BayesianHmm } from "../lessons/hmm/lesson-10-bayesian-hmm";
import { Lesson11SemiSupervised } from "../lessons/hmm/lesson-11-semi-supervised";
import { Lesson12HierarchicalHmm } from "../lessons/hmm/lesson-12-hierarchical-hmm";
import { Lesson13ChoosingFeatures } from "../lessons/hmm/lesson-13-choosing-features";
import { Lesson14ComparingModels } from "../lessons/hmm/lesson-14-comparing-models";
import { Lesson15ChoosingEmission } from "../lessons/hmm/lesson-15-choosing-emission";
import { Lesson16ModelValidity } from "../lessons/hmm/lesson-16-model-validity";

/** Leçons écrites en TSX (kind = component), clé = valeur de `component` dans course.json. */
export const COMPONENT_LESSONS: Record<string, ComponentType> = {
  "hmm/lesson-1-what-is-an-hmm": Lesson1WhatIsAnHmm,
  "hmm/lesson-2-markov-chains": Lesson2MarkovChains,
  "hmm/lesson-3-forward-algorithm": Lesson3ForwardAlgorithm,
  "hmm/lesson-4-viterbi": Lesson4Viterbi,
  "hmm/lesson-5-baum-welch": Lesson5BaumWelch,
  "hmm/lesson-6-constrained-topologies": Lesson6ConstrainedTopologies,
  "hmm/lesson-7-nhmm": Lesson7Nhmm,
  "hmm/lesson-8-gmm-hmm": Lesson8GmmHmm,
  "hmm/lesson-9-factorial-nhmm": Lesson9FactorialNhmm,
  "hmm/lesson-10-bayesian-hmm": Lesson10BayesianHmm,
  "hmm/lesson-11-semi-supervised": Lesson11SemiSupervised,
  "hmm/lesson-12-hierarchical-hmm": Lesson12HierarchicalHmm,
  "hmm/lesson-13-choosing-features": Lesson13ChoosingFeatures,
  "hmm/lesson-14-comparing-models": Lesson14ComparingModels,
  "hmm/lesson-15-choosing-emission": Lesson15ChoosingEmission,
  "hmm/lesson-16-model-validity": Lesson16ModelValidity,
};

/** Visualisations insérables dans une leçon markdown par `::widget[Nom]`. Un widget se rend sans
 *  prop requise, et suit la langue de la page. */
export const WIDGETS: Record<string, ComponentType> = {
  BlackScholesScene,
  MonteCarloScene,
  MonteCarloSteps,
};
