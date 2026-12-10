import { enquiryPlanSchema, soulStateSchema } from "./contracts.js";
import type { EnquiryPlan, SoulState } from "./contracts.js";
import { hasExplicitUrgentSignal } from "./observe.js";

export function compileEnquiry(value: SoulState): EnquiryPlan {
  const state = soulStateSchema.parse(value);
  const base = {
    evidencePolicy: {
      seekContradictions: true,
      tracePrimarySources: true,
      showUncertainty: true,
      avoidPopularityAsTruth: true,
    } as const,
    requiresHumanApproval: false,
  };
  if (state.stopped)
    return { ...base, goal: "stop", strategy: "stop", steps: [] };
  // Re-evaluate explicit input; a caller-supplied false flag cannot bypass this guard.
  if (state.urgent || hasExplicitUrgentSignal(state.input))
    return {
      ...base,
      goal: "seek-human-support",
      strategy: "escalate",
      steps: [],
      requiresHumanApproval: true,
    };
  if (!state.direction)
    return {
      ...base,
      goal: "choose-enquiry-direction",
      strategy: "listen",
      steps: state.uc00?.dialogue
        ? [{ capability: "uc00.chat", inputs: { topic: state.input, dialogue: state.uc00.dialogue } }]
        : [],
    };
  const routes = {
    "be-heard": { strategy: "listen", capability: "conversation.listen" },
    understand: { strategy: "explain", capability: "knowledge.explain" },
    "find-a-path": { strategy: "plan", capability: "reflection.options" },
    connect: { strategy: "connect", capability: "support.options" },
    "ageing-priorities": { strategy: "listen", capability: "uc00.reflect" },
    "village-life": { strategy: "explain", capability: "uc00.explain" },
    "village-examples": { strategy: "explain", capability: "uc00.search" },
  } as const;
  const explicitlyRequestsLinks = /^(?:please\s+)?(?:extract|list)\s+(?:(?:the|all)\s+)?(?:urls|links)\b/i.test(state.input);
  const route = state.direction === "understand" && explicitlyRequestsLinks
    ? { strategy: "explain", capability: "links.extract" }
    : routes[state.direction];
  // Presentation depth never changes the evidence requirements or capability input.
  return enquiryPlanSchema.parse({
    ...base,
    goal: state.direction,
    strategy: route.strategy,
    steps: [{ capability: route.capability, inputs: { topic: state.input, ...(state.uc00?.priority ? { priority: state.uc00.priority } : {}), ...(state.uc00?.dialogue ? { dialogue: state.uc00.dialogue } : {}) } }],
  });
}
