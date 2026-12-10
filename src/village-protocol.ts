import { judgementProtocolSchema, judgementStageSchema } from "./protocol-contract.js";
import type { JudgementProtocol, JudgementStage, JudgementStageRecord } from "./protocol-contract.js";
import type { VillageEnquiry } from "./village-enquiry.js";

export type JudgementStep = Omit<JudgementStageRecord, "stage">;
type VillageOperation = "opened" | "answered-energy" | "clarified" | "focus" | "direction" | "depth" | "medium" | "topic" | "stopped" | "urgent";

const skipped: Record<JudgementStage, string> = {
  sense: "No new message was interpreted.",
  contextualise: "No additional context was needed.",
  purpose: "The enquiry purpose stayed the same.",
  assumptions: "This turn did not examine assumptions.",
  spectrum: "No new alternatives were offered.",
  emulation: "No consequences were simulated.",
  challenge: "No public sources or actual records were checked.",
  deliberation: "No trade-offs were weighed in this turn.",
  consent: "No action requiring consent was proposed.",
  action: "No external action was taken.",
  observation: "No real-world outcome was observed.",
  reflection: "No outcome was reviewed in this turn.",
  revision: "No earlier understanding was revised.",
};

export function recordVillageProtocol(
  enquiry: VillageEnquiry,
  operation: VillageOperation,
  replyRevision: number,
  execution: JudgementProtocol["execution"],
): JudgementProtocol {
  const steps: Partial<Record<JudgementStage, JudgementStep>> = {};
  const used = (stage: JudgementStage, detail: string) => {
    steps[stage] = { status: "used", detail };
  };
  const awaiting = (stage: JudgementStage, detail: string) => {
    steps[stage] = { status: "awaiting-input", detail };
  };
  const energy = enquiry.topic === "energy-bills";
  if (operation === "stopped") {
    used("purpose", "The person chose to end the enquiry.");
  } else if (operation === "urgent") {
    used("sense", "The local text guard flagged an explicit safety signal.");
    used("purpose", "The reply prioritised human support.");
  } else {
    if (operation === "opened") used("sense", "Recognised the request about life in a longevity village.");
    if (operation === "answered-energy") used("sense", "Recognised a question about energy bills.");
    if (operation === "focus") {
      used("sense", "Accepted the person’s stated correction or focus.");
      used("revision", "Updated the focus for this enquiry.");
    }
    if (operation === "clarified") {
      used("sense", "Received a follow-up and left its meaning open.");
      awaiting("purpose", "Asked what part the person wants to explore.");
    } else if (operation !== "depth" && operation !== "medium") {
      used("purpose", energy ? "Compare how energy charges are paid." : "Explore everyday life and independence.");
    }
    used("contextualise", enquiry.focus
      ? "Used the current comparison and kept the stated focus available within this enquiry."
      : "Used the current enquiry to select the comparison. Earlier chats were not consulted.");
    if (operation !== "clarified") {
      used("assumptions", energy
        ? "Identified actual home usage and written village charges as missing inputs."
        : "Identified practical details to verify, including the walking route and transport.");
    }
    used("spectrum", energy
      ? "Offered a comparison from home or village costs, with a way back to daily life."
      : "Kept staying at home and exploring village life available as directions.");
    if (!energy && enquiry.direction === "village-day" && operation !== "clarified" && enquiry.depth !== "overview")
      used("emulation", "Used an illustrative route to consider how seating and shelter could affect a daily trip.");
  }
  return createJudgementProtocol(replyRevision, execution, steps);
}

export function createJudgementProtocol(
  replyRevision: number,
  execution: JudgementProtocol["execution"],
  steps: Partial<Record<JudgementStage, JudgementStep>>,
): JudgementProtocol {
  return judgementProtocolSchema.parse({
    schema: "organon.judgement-protocol/v1",
    replyRevision,
    execution,
    stages: judgementStageSchema.options.map((stage) => ({
      stage, ...(steps[stage] ?? { status: "skipped", detail: skipped[stage] }),
    })),
  });
}
