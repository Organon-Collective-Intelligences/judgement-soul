import { judgementTraceSchema, soulStateSchema } from "./contracts.js";
import type { JudgementTrace, SoulState } from "./contracts.js";
import { compileEnquiry } from "./compile-enquiry.js";
import { soulDefinition } from "./definition.js";

/** Return minimal metadata; the authenticated host owns retention and consent. */
export function createJudgementTrace(
  value: SoulState,
  context: { eventId: string; runId: string },
): JudgementTrace {
  const state = soulStateSchema.parse(value);
  const plan = compileEnquiry(state);
  return judgementTraceSchema.parse({
    schema: "organon.soul-trace/v1",
    eventId: context.eventId,
    runId: context.runId,
    agentId: soulDefinition.id,
    agentVersion: soulDefinition.version,
    offeredChoiceIds: state.offeredChoiceIds,
    chosenChoiceIds: state.chosenChoiceIds,
    selectedStrategy: plan.strategy,
    capabilities: plan.steps.map((step) => step.capability),
    reason:
      plan.strategy === "stop"
        ? "stopped"
        : plan.strategy === "escalate"
          ? "explicit-safety-signal"
          : !state.direction
            ? "awaiting-direction"
            : state.chosenChoiceIds.length
              ? "explicit-direction"
              : "own-words",
  });
}
