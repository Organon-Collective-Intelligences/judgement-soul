import { experienceIntentSchema, soulStateSchema } from "./contracts.js";
import type { ExperienceIntent, SoulState } from "./contracts.js";
import { compileEnquiry } from "./compile-enquiry.js";
import { choicesFor } from "./spectrum.js";

/** Communication policy only. Composer chooses the actual components and markup. */
export function createExperienceIntent(value: SoulState, suggestions?: string[]): ExperienceIntent {
  const state = soulStateSchema.parse(value);
  const plan = compileEnquiry(state);
  const communication =
    plan.strategy === "stop"
      ? "stop"
      : plan.strategy === "escalate"
        ? "escalate"
        : state.direction && !state.uc00?.dialogue
          ? "respond"
          : "offer-spectrum";
  return experienceIntentSchema.parse({
    schema: "organon.soul-intent/v1",
    communication,
    strategy: plan.strategy,
    choices:
      communication === "offer-spectrum"
        ? choicesFor(state).filter((choice) =>
            state.offeredChoiceIds.includes(choice.id),
          ).map((choice, index) => {
            const suggestion = state.uc00?.dialogue && choice.id !== "village-examples" && suggestions?.[index]?.trim();
            return suggestion ? { ...choice, title: suggestion.slice(0, 160) } : choice;
          })
        : [],
    allowedActionKinds:
      communication === "stop"
        ? []
        : communication === "escalate"
          ? ["ask_to_stop"]
          : communication === "offer-spectrum"
            ? ["select_direction", "free_text", "ask_to_stop", ...(state.uc00 ? ["confirm_priority"] : [])]
            : ["free_text", "change_direction", "ask_to_stop", ...(state.uc00 ? ["confirm_priority"] : [])],
    evidencePolicy: plan.evidencePolicy,
    mode: "synthetic-reference",
  });
}
