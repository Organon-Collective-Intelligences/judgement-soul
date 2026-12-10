import { z } from "zod";

/** The UI groups the thirteen specification stages without merging their records. */
export const judgementGroups = [
  { label: "Sense and contextualise", stages: ["sense", "contextualise"] },
  { label: "Understand purpose", stages: ["purpose"] },
  { label: "Identify assumptions and unknowns", stages: ["assumptions"] },
  { label: "Generate a spectrum", stages: ["spectrum"] },
  { label: "Emulate consequences", stages: ["emulation"] },
  { label: "Challenge and test", stages: ["challenge"] },
  { label: "Deliberate", stages: ["deliberation"] },
  { label: "Human judgement, consent and action", stages: ["consent", "action"] },
  { label: "Observe, reflect and revise", stages: ["observation", "reflection", "revision"] },
] as const;

export const judgementStageSchema = z.enum([
  "sense", "contextualise", "purpose", "assumptions", "spectrum", "emulation",
  "challenge", "deliberation", "consent", "action", "observation", "reflection", "revision",
]);
export type JudgementStage = z.infer<typeof judgementStageSchema>;

const message = z.string().trim().min(1).max(320);
const stageRecordSchema = z.strictObject({
  stage: judgementStageSchema,
  status: z.enum(["used", "awaiting-input", "skipped"]),
  detail: message,
});
export type JudgementStageRecord = z.infer<typeof stageRecordSchema>;

export const judgementProtocolSchema = z.strictObject({
  schema: z.literal("organon.judgement-protocol/v1"),
  replyRevision: z.number().int().positive(),
  stages: z.array(stageRecordSchema).length(judgementStageSchema.options.length),
  execution: z.strictObject({
    modelCalls: z.number().int().nonnegative(),
    externalToolCalls: z.number().int().nonnegative(),
    context: z.enum(["current-conversation", "none"]),
    origin: z.enum(["prepared-example", "local-policy", "model-assisted"]),
  }),
}).refine(
  (record) => new Set(record.stages.map(({ stage }) => stage)).size === judgementStageSchema.options.length,
  { path: ["stages"], message: "Each judgement stage must appear once." },
);
export type JudgementProtocol = z.infer<typeof judgementProtocolSchema>;
