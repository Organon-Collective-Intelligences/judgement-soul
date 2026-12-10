import { inputSchema } from "./contracts.js";
import type { SoulState } from "./contracts.js";
import { choicesFor } from "./spectrum.js";

/** Small explicit-text guard only; not diagnosis or a validated risk assessment. */
export function hasExplicitUrgentSignal(text: string): boolean {
  return /\b(kill myself|end my life|suicide|immediate danger)\b/i.test(text);
}

export function observe(input: string, liveConversation = false): SoulState {
  const text = inputSchema.parse(input);
  const context = liveConversation ? { uc00: { dialogue: [{ role: "user" as const, content: text }] } } : /\b(?:longevity village|organage)\b/i.test(text) &&
    /\b(?:age|ageing|aging|older|independent|independence|home)\b/i.test(text)
    ? { uc00: {} } : {};
  return {
    ...context,
    input: text,
    direction: null,
    depth: "brief",
    stopped: false,
    urgent: hasExplicitUrgentSignal(text),
    offeredChoiceIds: choicesFor(context).map((choice) => choice.id),
    chosenChoiceIds: [],
  };
}
