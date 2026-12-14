import { z } from "zod";
import { dialogueSchema, inputSchema } from "../contracts.js";
import { emergentFrameworkSchema } from "./framework.js";
import type { EmergentFramework } from "./framework.js";
import { emergentJudgementSchema } from "./judgement-contract.js";
import type { EmergentJudgement } from "./judgement-contract.js";
import { frameworkJudgementSystemPrompt } from "./judgement-prompt.js";
import { frameworkGenerationSystemPrompt } from "./understanding-prompt.js";

export { frameworkJudgementSystemPrompt } from "./judgement-prompt.js";
export { frameworkGenerationSystemPrompt } from "./understanding-prompt.js";

export const frameworkRequestSchema = z.strictObject({
  purpose: inputSchema,
  knowledge: inputSchema.optional(),
  enquiry: inputSchema,
  dialogue: dialogueSchema.optional(),
});

export type FrameworkRequest = z.input<typeof frameworkRequestSchema>;

export type FrameworkModel = (
  request: z.output<typeof frameworkRequestSchema>,
  signal: AbortSignal | undefined,
  systemPrompt: string,
) => Promise<unknown>;

/** The host supplies the model adapter and authorises the context before calling. */
export async function generateFramework(
  request: FrameworkRequest,
  model: FrameworkModel,
  signal?: AbortSignal,
): Promise<EmergentFramework> {
  signal?.throwIfAborted();
  const input = frameworkRequestSchema.parse(request);
  const result = await model(input, signal, frameworkGenerationSystemPrompt);
  signal?.throwIfAborted();
  return emergentFrameworkSchema.parse(result);
}

const judgementRequestSchema = frameworkRequestSchema.extend({ framework: emergentFrameworkSchema });

export type JudgementRequest = z.input<typeof judgementRequestSchema>;

export type JudgementModel = (
  request: z.output<typeof judgementRequestSchema>,
  signal: AbortSignal | undefined,
  systemPrompt: string,
) => Promise<unknown>;

/** Judge the full framework before any capabilities have been discovered. */
export async function judgeFramework(
  request: JudgementRequest,
  model: JudgementModel,
  signal?: AbortSignal,
): Promise<EmergentJudgement> {
  signal?.throwIfAborted();
  const input = judgementRequestSchema.parse(request);
  const sectionIds = new Set(input.framework.sections.map(({ id }) => id));
  const result = await model(input, signal, frameworkJudgementSystemPrompt);
  signal?.throwIfAborted();

  return emergentJudgementSchema.superRefine(({ pathways }, ctx) => {
    for (const [index, pathway] of pathways.entries()) {
      for (const [reference, id] of pathway.sectionIds.entries()) {
        if (!sectionIds.has(id)) {
          ctx.addIssue({ code: "custom", path: ["pathways", index, "sectionIds", reference], message: "Pathway must reference a section in the supplied framework." });
        }
      }
    }
  }).parse(result);
}
