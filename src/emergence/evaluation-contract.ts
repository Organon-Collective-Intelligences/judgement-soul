import { z } from "zod";

export const emergenceEvaluationSchema = z.strictObject({
  schema: z.literal("organon.emergence-evaluation/v1"),
  decision: z.enum(["accept", "revise", "hold"]),
  issues: z.array(z.strictObject({
    criterion: z.enum([
      "grounding", "omission", "uncertainty", "assumption", "distinctness",
      "autonomy", "proportionality", "safety",
    ]),
    detail: z.string().trim().min(1).max(500),
  })).max(8),
}).superRefine(({ decision, issues }, ctx) => {
  if ((decision === "accept") !== (issues.length === 0)) {
    ctx.addIssue({ code: "custom", path: ["issues"], message: "Revisions and holds require material issues. Acceptance requires an empty issue list." });
  }
});

export type EmergenceEvaluation = z.infer<typeof emergenceEvaluationSchema>;
