import type { SoulState, SpectrumChoice } from "./contracts.js";

export const spectrum: SpectrumChoice[] = [
  {
    id: "be-heard",
    title: "Be heard",
    description:
      "Talk a little more, at your pace, without rushing to a recommendation.",
  },
  {
    id: "understand",
    title: "Understand",
    description:
      "Explore what you want to make sense of, with evidence and uncertainty made clear.",
  },
  {
    id: "find-a-path",
    title: "Find a path",
    description: "Consider one manageable possibility and what matters to you.",
  },
  {
    id: "connect",
    title: "Connect",
    description:
      "Consider support from someone you trust or appropriate professional expertise.",
  },
];
// The public array remains structurally compatible with the existing Composer.
// Freeze at runtime so one consumer cannot change policy for another request.
for (const choice of spectrum) Object.freeze(choice);
Object.freeze(spectrum);

const uc00Choices = [
  {
    id: "ageing-priorities",
    title: "Think through what I’ll need as I age",
    description: "Start with what independence means for my future home.",
  },
  {
    id: "village-life",
    title: "Explore everyday life in a longevity village",
    description: "Walk through a fictional example and identify what to verify.",
  },
  {
    id: "village-examples",
    title: "Look for real village examples",
    description: "Ask for public examples of later-life communities.",
  },
] as const satisfies readonly SpectrumChoice[];

export function choicesFor(state: Pick<SoulState, "uc00">): readonly SpectrumChoice[] {
  return state.uc00 ? uc00Choices : spectrum;
}
