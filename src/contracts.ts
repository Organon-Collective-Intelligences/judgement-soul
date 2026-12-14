import { z } from "zod";
import { ageingStateSchema } from "./ageing-enquiry.js";
export { ageingModelRouteSchema } from "./ageing-enquiry.js";
import { liveContextSchema } from "./live-context.js";
import { villageEnquirySchema } from "./village-enquiry.js";

export const soulDirectionSchema = z.enum([
  "be-heard",
  "understand",
  "find-a-path",
  "connect",
  "ageing-priorities",
  "village-life",
  "village-examples",
]);
export const soulDepthSchema = z.enum(["brief", "accessible", "technical"]);
export const strategySchema = z.enum([
  "listen",
  "explain",
  "plan",
  "connect",
  "escalate",
  "stop",
]);
export const inputSchema = z.string().trim().min(1).max(2000);
const uniqueDirections = z
  .array(soulDirectionSchema)
  .max(4)
  .refine(
    (ids) => new Set(ids).size === ids.length,
    "Direction IDs must be unique.",
  );

export const dialogueTurnSchema = z.strictObject({
  role: z.enum(["user", "assistant"]),
  content: inputSchema,
});
export const dialogueSchema = z.array(dialogueTurnSchema).max(8);

export const soulStateSchema = z
  .strictObject({
    input: inputSchema,
    direction: soulDirectionSchema.nullable(),
    depth: soulDepthSchema,
    stopped: z.boolean(),
    urgent: z.boolean(),
    offeredChoiceIds: uniqueDirections,
    chosenChoiceIds: z.array(soulDirectionSchema).max(1),
    villageEnquiry: villageEnquirySchema.optional(),
    ageingEnquiry: ageingStateSchema.optional(),
    uc00: z.strictObject({ priority: z.string().trim().min(1).max(240).optional(), dialogue: dialogueSchema.optional(), liveContext: liveContextSchema.optional() }).optional(),
  })
  .superRefine((state, context) => {
    if (
      (state.direction !== null &&
        !state.offeredChoiceIds.includes(state.direction)) ||
      state.chosenChoiceIds.some((id) => id !== state.direction)
    ) {
      context.addIssue({
        code: "custom",
        message: "Selections must match an offered direction.",
      });
    }
  });

export const selectionSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("select_direction"),
    payload: z.strictObject({ choiceId: soulDirectionSchema }),
  }),
  z.strictObject({
    kind: z.literal("change_direction"),
    payload: z.strictObject({}),
  }),
  z.strictObject({
    kind: z.literal("ask_to_stop"),
    payload: z.strictObject({}),
  }),
  z.strictObject({
    kind: z.literal("free_text"),
    payload: z.strictObject({ text: inputSchema }),
  }),
  z.strictObject({
    kind: z.literal("confirm_priority"),
    payload: z.strictObject({ text: z.string().trim().min(1).max(240) }),
  }),
  z.strictObject({
    kind: z.literal("set_depth"),
    payload: z.strictObject({ depth: soulDepthSchema }),
  }),
  z.strictObject({
    kind: z.literal("submit_feedback"),
    payload: z.strictObject({
      usefulness: z.enum(["helpful", "not-helpful", "unsure"]),
    }),
  }),
]);

export const evidencePolicySchema = z.strictObject({
  seekContradictions: z.literal(true),
  tracePrimarySources: z.literal(true),
  showUncertainty: z.literal(true),
  avoidPopularityAsTruth: z.literal(true),
});
export const capabilitySchema = z.enum([
  "conversation.listen",
  "knowledge.explain",
  "links.extract",
  "reflection.options",
  "support.options",
  "uc00.chat",
  "uc00.reflect",
  "uc00.explain",
  "uc00.search",
]);
export const enquiryPlanSchema = z
  .strictObject({
    goal: z.enum([
      "stop",
      "seek-human-support",
      "choose-enquiry-direction",
      ...soulDirectionSchema.options,
    ]),
    strategy: strategySchema,
    steps: z
      .array(
        z.strictObject({
          capability: capabilitySchema,
          inputs: z.strictObject({ topic: inputSchema, priority: z.string().trim().min(1).max(240).optional(), dialogue: dialogueSchema.optional() }),
        }),
      )
      .max(3),
    evidencePolicy: evidencePolicySchema,
    requiresHumanApproval: z.boolean(),
  })
  .superRefine((plan, context) => {
    if (
      ((plan.strategy === "stop" || plan.strategy === "escalate") &&
        plan.steps.length > 0) ||
      (plan.strategy === "escalate" && !plan.requiresHumanApproval)
    ) {
      context.addIssue({
        code: "custom",
        message:
          "Stop and escalation cannot execute capabilities; escalation requires a human.",
      });
    }
  });

export const spectrumChoiceSchema = z.strictObject({
  id: soulDirectionSchema,
  title: z.string().min(1).max(160),
  description: z.string().min(1).max(1000),
});
export const experienceIntentSchema = z.strictObject({
  schema: z.literal("organon.soul-intent/v1"),
  communication: z.enum(["offer-spectrum", "respond", "escalate", "stop"]),
  strategy: strategySchema,
  choices: z.array(spectrumChoiceSchema).max(4),
  allowedActionKinds: z
    .array(
      z.enum([
        "select_direction",
        "free_text",
        "confirm_priority",
        "change_direction",
        "ask_to_stop",
      ]),
    )
    .max(5),
  evidencePolicy: evidencePolicySchema,
  mode: z.literal("synthetic-reference"),
});

export const judgementTraceSchema = z.strictObject({
  schema: z.literal("organon.soul-trace/v1"),
  eventId: z.uuid(),
  runId: z.uuid(),
  agentId: z.literal("organon.judgement-soul"),
  agentVersion: z.literal("0.1.0"),
  offeredChoiceIds: uniqueDirections,
  chosenChoiceIds: z.array(soulDirectionSchema).max(1),
  selectedStrategy: strategySchema,
  capabilities: z.array(capabilitySchema).max(3),
  reason: z.enum([
    "stopped",
    "explicit-safety-signal",
    "awaiting-direction",
    "explicit-direction",
    "own-words",
  ]),
});

export type SoulDirection = z.infer<typeof soulDirectionSchema>;
export type SoulDepth = z.infer<typeof soulDepthSchema>;
export type Strategy = z.infer<typeof strategySchema>;
export type SoulState = z.infer<typeof soulStateSchema>;
export type EnquiryPlan = z.infer<typeof enquiryPlanSchema>;
export type Selection = z.infer<typeof selectionSchema>;
export type SpectrumChoice = z.infer<typeof spectrumChoiceSchema>;
export type ExperienceIntent = z.infer<typeof experienceIntentSchema>;
export type JudgementTrace = z.infer<typeof judgementTraceSchema>;

export * from "./protocol-contract.js";
export { emergentFrameworkSchema } from "./emergence/framework.js";
export type { EmergentFramework } from "./emergence/framework.js";
export { emergentJudgementSchema } from "./emergence/judgement-contract.js";
export type { EmergentJudgement } from "./emergence/judgement-contract.js";
export { emergenceEvaluationSchema } from "./emergence/evaluation-contract.js";
export type { EmergenceEvaluation } from "./emergence/evaluation-contract.js";
