import { z } from "zod";

const focusText = z.string().trim().min(1).max(240);
const depth = z.enum(["overview", "everyday", "detailed"]);
const medium = z.enum(["text", "diagram"]);
const direction = z.enum(["village-day", "current-home"]);
export const villageEnquirySchema = z.strictObject({
  schema: z.literal("organon.village-enquiry/v1"),
  focus: focusText.optional(),
  topic: z.enum(["daily-life", "energy-bills"]).optional(),
  depth,
  medium,
  direction,
});
export type VillageEnquiry = z.infer<typeof villageEnquirySchema>;
export const villageNudgeSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("depth"),
    value: z.enum(["deeper", "back"]),
  }),
  z.strictObject({ kind: z.literal("medium"), value: medium }),
  z.strictObject({ kind: z.literal("direction"), value: direction }),
  z.strictObject({ kind: z.literal("focus"), value: focusText }),
  z.strictObject({ kind: z.literal("topic"), value: z.enum(["daily-life", "energy-bills"]) }),
]);

const depths = depth.options;
const checks = [
  "Check the walking distance and slope on the actual route.",
  "Check seating, shelter and transport availability in person.",
];

export function openVillageEnquiry(input: string): VillageEnquiry | undefined {
  if (!/\b(?:longevity village|organage)\b/i.test(input)) return;
  return {
    schema: "organon.village-enquiry/v1",
    depth: "overview",
    medium: "text",
    direction: "village-day",
  };
}

/** Preserve wording as the person's stated focus. A reply can ask for clarification. */
export function applyVillageNudge(
  state: VillageEnquiry,
  payload: unknown,
): VillageEnquiry {
  const current = villageEnquirySchema.parse(state);
  const nudge = villageNudgeSchema.parse(payload);
  switch (nudge.kind) {
    case "depth": {
      const index =
        depths.indexOf(current.depth) + (nudge.value === "deeper" ? 1 : -1);
      const nextDepth = depths[index];
      if (!nextDepth)
        throw new RangeError("That level of detail is unavailable.");
      return { ...current, depth: nextDepth };
    }
    case "medium":
      if (nudge.value === "diagram" && (current.direction !== "village-day" || current.topic === "energy-bills"))
        throw new RangeError(
          "The diagram is available for the village example.",
        );
      return { ...current, medium: nudge.value };
    case "direction":
      return { ...current, direction: nudge.value, medium: "text" };
    case "focus":
      return { ...current, focus: nudge.value };
    case "topic":
      return { ...current, topic: nudge.value, medium: "text" };
  }
}

export function readVillageFocusCorrection(input: string): string | undefined {
  const statement = input
    .trim()
    .replace(/^actually,?\s+/i, "")
    .replace(/[.!]$/, "");
  if (statement.includes("?")) return;
  const match =
    /^(?:my (?:main )?priority is (.+)|(.+) (?:is|matters) more(?: important)? to me)$/i.exec(
      statement,
    );
  const parsed = focusText.safeParse(match?.[1] ?? match?.[2]);
  return parsed.success ? parsed.data : undefined;
}

export function villageFocusQuestion(focus: string): string {
  return /^walkability$/i.test(focus)
    ? "What would you most want to reach on foot in an ordinary week?"
    : "What would show that this priority is being met in an ordinary week?";
}

export function readVillageQuestionTopic(input: string) {
  return /\b(?:energy bills?|heating (?:costs?|bills?)|electricity bills?|utility bills?)\b/i.test(input)
    ? "energy-bills" as const
    : undefined;
}

function energyComparison(state: VillageEnquiry) {
  const village = state.direction === "village-day";
  const text = {
    overview: village
      ? "Ask which energy costs you pay directly and which are included in service charges. Compare the total with the same period at home. We would need the village’s written charges and your typical usage to tell whether your bills might change."
      : "Start with a year of home energy bills. Compare the annual total with the village’s direct energy charges plus any heating or hot water included in the service charge.",
    everyday: "Compare a full year to account for winter heating. At home, separate usage and standing charges. For the village, ask whether heating, hot water and shared spaces are billed directly or included in a service charge.",
    detailed: "Record annual electricity and heating usage, unit rates and standing charges. Ask for an itemised service charge and note which utilities it covers before adding any direct bills. Compare the same twelve months and list missing figures before drawing a conclusion.",
  };
  return {
    text: text[state.depth],
    route: [],
    checks: [
      "Check a year of actual usage and energy charges at home.",
      "Ask the village for written utility and service charge terms to avoid double counting.",
      "Compare the same period and flag any missing figures or uncertain usage assumptions.",
    ],
    directions: [{
      value: village ? "current-home" as const : "village-day" as const,
      label: village ? "Start with my current bills" : "Check what the village charges",
    }],
  };
}

export function describeVillageEnquiry(state: VillageEnquiry) {
  if (state.topic === "energy-bills") return energyComparison(state);
  const village = state.direction === "village-day";
  const day = [
    { place: "Home", detail: "Start at your front door." },
    {
      place: "Shared garden",
      detail: "Imagine stopping at a bench on the way.",
    },
    {
      place: "Bus stop",
      detail: "Imagine walking on to the stop for a trip to town.",
    },
  ];
  const positions =
    state.depth === "overview"
      ? day.map(({ place }) => ({ place, detail: "" }))
      : day;
  const villageText = {
    overview:
      "You walk from home to the shared garden, then on to the bus stop for a trip to town.",
    everyday:
      "Imagine leaving home after breakfast, stopping at a bench by the shared garden, then walking on to the bus stop. On a wet day, shelter and somewhere to rest could change how that trip feels.",
    detailed:
      "Walk the route in three sections: front door to garden, garden to seating, and seating to the bus stop. Compare distance, slope, surface and crossings on each section. Check what changes in poor weather and what you would do if the bus did not run.",
  };
  const homeText = {
    overview:
      "Pick one ordinary trip from your current home. What part already works, and what one change might make it easier?",
    everyday:
      "Picture making that trip on a wet day or when you have less energy. Consider whether a seat, a smoother path or a different route would help.",
    detailed:
      "Compare door-to-door distance, surfaces, crossings, resting points and travel alternatives. Note what you can change at home and what depends on the neighbourhood.",
  };
  return {
    text: village ? villageText[state.depth] : homeText[state.depth],
    route: village ? positions : [],
    checks: [...checks],
    directions: village
      ? [
          {
            value: "current-home" as const,
            label: state.focus
              ? "Test my priority where I live now"
              : "Compare with my home now",
          },
        ]
      : [
          {
            value: "village-day" as const,
            label: state.focus
              ? "Test my priority in the village example"
              : "Explore a day in the village",
          },
        ],
  };
}
