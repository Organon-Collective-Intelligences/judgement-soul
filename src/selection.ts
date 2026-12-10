import { selectionSchema, soulStateSchema } from "./contracts.js";
import type { SoulState } from "./contracts.js";
import { hasExplicitUrgentSignal } from "./observe.js";

/** Host must first authenticate and validate the document action ID and revision. */
export function applySelection(
  value: SoulState,
  kind: string,
  payload: unknown,
): SoulState {
  const next = soulStateSchema.parse(value);
  const selection = selectionSchema.parse({ kind, payload });
  if (selection.kind === "ask_to_stop") {
    next.stopped = true;
    return next;
  }
  if (next.stopped)
    throw new Error("This enquiry is stopped. Start a new session.");
  switch (selection.kind) {
    case "select_direction": {
      const choiceId = selection.payload.choiceId;
      if (!next.offeredChoiceIds.includes(choiceId))
        throw new Error("This direction was not offered.");
      next.direction = choiceId;
      next.chosenChoiceIds = [choiceId];
      break;
    }
    case "change_direction":
      next.direction = null;
      next.chosenChoiceIds = [];
      break;
    case "confirm_priority":
      if (!next.uc00) throw new Error("Context editing is unavailable.");
      next.uc00.priority = selection.payload.text;
      next.urgent ||= hasExplicitUrgentSignal(selection.payload.text);
      next.direction = null;
      next.chosenChoiceIds = [];
      break;
    case "set_depth":
      next.depth = selection.payload.depth;
      break;
    case "free_text":
      next.input = selection.payload.text;
      // Preserve an earlier urgent signal for this enquiry; only stop/new session resets it.
      next.urgent =
        next.urgent ||
        hasExplicitUrgentSignal(value.input) ||
        hasExplicitUrgentSignal(next.input);
      if (next.uc00?.dialogue) {
        next.uc00.dialogue = [...next.uc00.dialogue, { role: "user" as const, content: next.input }].slice(-8);
      }
      next.direction = next.offeredChoiceIds.includes("be-heard")
        ? "be-heard"
        : null;
      next.chosenChoiceIds = [];
      break;
    case "submit_feedback":
      // Compatibility validation only. No learning or retention is performed here.
      break;
  }
  return soulStateSchema.parse(next);
}
