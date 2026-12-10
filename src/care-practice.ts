import { hasExplicitUrgentSignal } from "./observe.js";

/** Offer only a practice topic. The runtime is responsible for source access. */
export function suggestCarePractice(input: string) {
  if (hasExplicitUrgentSignal(input)) return undefined;
  if (/\b(?:getting|get|gets)\b.{0,50}\b(?:out of|from) (?:(?:the|their) )?bed\b|\bbed[ -]transfer\b/i.test(input))
    return "bed-transfer" as const;
}

export function carePracticeNeedsHuman(input: string): boolean {
  return hasExplicitUrgentSignal(input) ||
    /\b(?:unresponsive|not breathing|fell just now|has fallen just now)\b/i.test(input) ||
    /\b(?:my|real|actual) resident\b|\b(?:what|which|how)\b.{0,85}\b(?:hoist|lift|sling|transfer technique|weight[ -]bearing)\b/i.test(input);
}
