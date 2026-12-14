import { z } from "zod";

export const frameworkSectionIdSchema = z.string().trim().min(1).max(64);
const maxDepth = 8;

const sectionSchema = z.strictObject({
  id: frameworkSectionIdSchema,
  parentId: frameworkSectionIdSchema.optional(),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(2000),
  notes: z.array(z.strictObject({
    basis: z.enum(["stated", "inferred", "open-question"]),
    text: z.string().trim().min(1).max(600),
  })).max(8).optional(),
});

const relationshipSchema = z.strictObject({
  from: frameworkSectionIdSchema,
  to: frameworkSectionIdSchema,
  description: z.string().trim().min(1).max(600),
});

// Parent links allow variable depth while keeping validation bounded for untrusted output.
// Relationships can connect sections anywhere in that hierarchy.
export const emergentFrameworkSchema = z.strictObject({
  schema: z.literal("organon.emergent-framework/v1"),
  sections: z.array(sectionSchema).min(1).max(64),
  relationships: z.array(relationshipSchema).max(128),
}).superRefine(({ sections, relationships }, ctx) => {
  const byId = new Map(sections.map((section) => [section.id, section]));
  if (byId.size !== sections.length) {
    ctx.addIssue({ code: "custom", path: ["sections"], message: "Section IDs must be unique." });
    return;
  }

  for (const [index, section] of sections.entries()) {
    const ancestors = new Set([section.id]);
    let parentId = section.parentId;
    while (parentId !== undefined) {
      const parent = byId.get(parentId);
      if (!parent || ancestors.has(parentId) || ancestors.size >= maxDepth) {
        const message = !parent
          ? "Parent section does not exist."
          : ancestors.has(parentId)
            ? "Section hierarchy contains a cycle."
            : `Section hierarchy exceeds ${maxDepth} levels.`;
        ctx.addIssue({ code: "custom", path: ["sections", index, "parentId"], message });
        break;
      }
      ancestors.add(parentId);
      parentId = parent.parentId;
    }
  }

  for (const [index, relationship] of relationships.entries()) {
    for (const endpoint of ["from", "to"] as const) {
      if (!byId.has(relationship[endpoint])) {
        ctx.addIssue({
          code: "custom",
          path: ["relationships", index, endpoint],
          message: "Relationship endpoint must reference a section in this framework.",
        });
      }
    }
  }
});

export type EmergentFramework = z.infer<typeof emergentFrameworkSchema>;
