import { z } from "zod";

const words = (max: number) => z.string().trim().min(1).max(max);
export const ageingModelRouteSchema = z.enum([
  "default",
  "openrouter",
  "mistral-eu",
]);
export const ageingOptionSchema = z.strictObject({
  label: words(100),
  enquiry: words(240),
  topic: words(100),
});
export const ageingFrameworkSchema = z.strictObject({
  dimensions: z
    .array(
      z.strictObject({
        label: words(100),
        covers: words(240),
        questions: z.array(words(200)).max(4),
      }),
    )
    .min(1)
    .max(20),
});
export const ageingStateSchema = z.strictObject({
  modelRoute: ageingModelRouteSchema,
  opening: words(2000),
  framework: ageingFrameworkSchema.optional(),
  history: z
    .array(
      z.strictObject({
        kind: z.enum(["message", "selected-enquiry"]),
        text: words(2000),
      }),
    )
    .max(6)
    .optional(),
  models: z
    .array(z.strictObject({ stage: words(20), model: words(160) }))
    .max(7)
    .optional(),
  options: z.array(ageingOptionSchema.extend({ id: z.uuid() })).max(5),
  style: z.enum(["brief", "accessible", "technical"]).optional(),
});
export const ageingCandidateSchema = z.strictObject({
  topic: words(100),
  reason: words(240),
  basis: z.enum(["user", "source", "inference"]),
  anchor: words(240).optional(),
  check: words(240).optional(),
});

type Candidate = z.infer<typeof ageingCandidateSchema>;
const normal = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export function rankAgeingCandidates(
  candidates: readonly Candidate[],
  userText: string,
  sourceText: string,
): Candidate[] {
  const user = normal(userText);
  const source = normal(sourceText);
  const rank = { user: 0, source: 1, inference: 2 } as const;
  const ranked = candidates
    .flatMap((candidate): Candidate[] => {
      const anchor = candidate.anchor && normal(candidate.anchor);
      if (candidate.basis === "user" && (!anchor || !user.includes(anchor)))
        return [];
      if (candidate.basis === "source" && (!anchor || !source.includes(anchor)))
        return [];
      return [candidate];
    })
    .sort((a, b) => rank[a.basis] - rank[b.basis]);
  const seen = new Set<string>();
  return ranked
    .filter(({ topic }) => {
      const key = normal(topic);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5);
}

export function approveAgeingOptions(
  options: readonly z.infer<typeof ageingOptionSchema>[],
  candidates: readonly Candidate[],
) {
  const topics = new Set(candidates.map(({ topic }) => normal(topic)));
  const seen = new Set<string>();
  const tasks = new Set<string>();
  return options
    .filter((option) => {
      const label = normal(option.label);
      const enquiry = normal(option.enquiry);
      if (
        !label ||
        !enquiry ||
        !topics.has(normal(option.topic)) ||
        seen.has(label) ||
        tasks.has(enquiry)
      )
        return false;
      seen.add(label);
      tasks.add(enquiry);
      return true;
    })
    .slice(0, 5);
}
