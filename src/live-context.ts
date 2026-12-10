import { z } from "zod";

const words = (max: number) => z.string().trim().min(1).max(max);

export const contextClaimSchema = z.strictObject({
  kind: z.enum(["fact", "current-situation", "goal", "constraint", "request", "uncertainty", "utterance"]),
  wording: words(320),
  interpretation: words(220),
  confidence: z.enum(["stated", "inferred", "open"]),
  replaces: z.uuid().optional(),
});
export const contextEntrySchema = contextClaimSchema.extend({
  id: z.uuid(),
  revision: z.number().int().positive(),
  superseded: z.boolean(),
});
export type ContextEntry = z.infer<typeof contextEntrySchema>;

export const proposalAgentSchema = z.enum(["follow-request", "test-assumptions", "explore-connection"]);
export const proposalDraftSchema = z.strictObject({
  label: words(100),
  goal: words(160),
  reason: words(240),
  contextIds: z.array(z.uuid()).min(1).max(4),
  task: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("conversation"), prompt: words(500) }),
    z.strictObject({
      kind: z.literal("public-video-search"),
      query: z.string().trim().min(3).max(80).regex(/^[\p{L}\p{N} '\u2019-]+$/u),
    }),
  ]),
});
export const proposalSchema = proposalDraftSchema.extend({
  id: z.uuid(),
  agent: proposalAgentSchema,
  model: words(160),
});
export type EnquiryProposal = z.infer<typeof proposalSchema>;

export const liveContextSchema = z.strictObject({
  entries: z.array(contextEntrySchema).max(24),
  proposals: z.array(proposalSchema).max(3),
});
export type LiveContext = z.infer<typeof liveContextSchema>;

export function collectContext(
  previous: readonly ContextEntry[],
  claims: readonly z.infer<typeof contextClaimSchema>[],
  latest: string,
  revision: number,
  createId: () => string,
): ContextEntry[] {
  const entries = previous.map((entry) => ({ ...entry }));
  const normal = (s: string) => s.normalize("NFKC").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").toLowerCase();
  const utterance = normal(latest);
  for (const claim of claims) {
    if (!utterance.includes(normal(claim.wording))) continue;
    const target = entries.find((entry) => entry.id === claim.replaces && !entry.superseded);
    if (entries.some((entry) => !entry.superseded && entry.kind === claim.kind &&
      normal(entry.wording) === normal(claim.wording) && !target)) continue;
    if (target && claim.confidence === "stated") target.superseded = true;
    const { replaces: _replaces, ...rest } = claim;
    entries.push({
      ...rest,
      ...(target && claim.confidence === "stated" ? { replaces: target.id } : {}),
      id: createId(),
      revision,
      superseded: false,
    });
  }
  // Preserve live facts first when the bounded ledger fills.
  return [
    ...entries.filter((entry) => entry.superseded).slice(-8),
    ...entries.filter((entry) => !entry.superseded).slice(-24),
  ].slice(-24);
}

const normalLabel = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function assembleProposals(
  candidates: readonly EnquiryProposal[],
  context: readonly ContextEntry[],
): EnquiryProposal[] {
  const byId = new Map(context.filter((entry) => !entry.superseded).map((entry) => [entry.id, entry]));
  const valid = candidates.filter((candidate) => candidate.contextIds.every((id) => byId.has(id)));
  const score = (candidate: EnquiryProposal) => [...new Set(candidate.contextIds)].reduce(
    (total, id) => total + (byId.get(id)?.confidence === "stated" ? 2 : 1), 0,
  );
  const selected: EnquiryProposal[] = [];
  for (const candidate of valid.sort((a, b) => score(b) - score(a))) {
    if (selected.some((other) => normalLabel(candidate.label) === normalLabel(other.label) ||
      normalLabel(candidate.goal) === normalLabel(other.goal))) continue;
    selected.push(candidate);
  }
  return selected.slice(0, 3);
}
