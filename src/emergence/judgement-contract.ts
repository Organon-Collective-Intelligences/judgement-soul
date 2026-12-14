import { z } from "zod";
import { frameworkSectionIdSchema } from "./framework.js";

const pathwaySchema = z.strictObject({
  label: z.string().trim().min(1).max(100),
  enquiry: z.string().trim().min(1).max(320),
  sectionIds: z.array(frameworkSectionIdSchema).min(1).max(64).refine(
    (ids) => new Set(ids).size === ids.length,
    "Section references within a pathway must be unique.",
  ),
});

const comparisonText = (text: string) => text.normalize("NFKC").toLowerCase()
  .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();

export const emergentJudgementSchema = z.strictObject({
  schema: z.literal("organon.emergent-judgement/v1"),
  reply: z.string().trim().min(1).max(2000),
  pathways: z.array(pathwaySchema).max(5),
}).superRefine(({ pathways }, ctx) => {
  for (const field of ["label", "enquiry"] as const) {
    const seen = new Set<string>();
    for (const [index, pathway] of pathways.entries()) {
      const text = comparisonText(pathway[field]);
      if (!text || seen.has(text)) {
        ctx.addIssue({ code: "custom", path: ["pathways", index, field], message: "Each pathway must have a distinct, meaningful label and enquiry." });
      }
      seen.add(text);
    }
  }
});

export type EmergentJudgement = z.infer<typeof emergentJudgementSchema>;
