import { z } from "zod";
import { emergenceEvaluationSchema } from "./evaluation-contract.js";
import type { EmergenceEvaluation } from "./evaluation-contract.js";
import { evaluateSpectrumPrompt, evaluateUnderstandingPrompt, refinementInstruction } from "./evaluation-prompts.js";
import type { EmergentFramework } from "./framework.js";
import type { EmergentJudgement } from "./judgement-contract.js";
import { frameworkRequestSchema, generateFramework, judgeFramework } from "./stages.js";
import type { FrameworkRequest } from "./stages.js";

const costMicrosSchema = z.number().int().nonnegative();
const limitsSchema = z.strictObject({
  maxRefinements: z.number().int().min(0).max(4),
  timeoutMs: z.number().int().min(1).max(60_000),
  maxCostMicros: costMicrosSchema,
});

export type EmergenceLimits = z.infer<typeof limitsSchema>;
export const defaultEmergenceLimits: Readonly<EmergenceLimits> = Object.freeze({
  maxRefinements: 2,
  timeoutMs: 30_000,
  maxCostMicros: 10_000,
});

type ReviewStage = "evaluate-framework" | "evaluate-judgement";
type ModelStage = ReviewStage | "generate-framework" | "refine-framework" | "judge-framework" | "refine-judgement";

export interface EmergenceCall {
  stage: ModelStage;
  input: unknown;
  systemPrompt: string;
}

export interface EmergenceAdapter {
  /** Quote a USD microdollar upper bound for the exact call. The adapter enforces it at the provider. */
  estimateMaxCostMicros(call: EmergenceCall): number;
  invoke(call: EmergenceCall, signal: AbortSignal): Promise<unknown>;
}

export interface EmergenceOptions {
  limits?: Partial<EmergenceLimits>;
  signal?: AbortSignal;
}

type HeldReason = "deadline" | "cost-limit" | "refinement-limit" | "review-held" | "invalid-output" | "model-error";

interface EmergenceTrace {
  calls: { stage: ModelStage; reservedCostMicros: number }[];
  evaluations: { stage: ReviewStage; evaluation: EmergenceEvaluation }[];
  reservedCostMicros: number;
}

export type EmergenceResult = { trace: EmergenceTrace } & (
  | { status: "released"; framework: EmergentFramework; judgement: EmergentJudgement }
  | { status: "held"; reason: HeldReason }
);

class Hold extends Error {
  constructor(readonly reason: HeldReason) { super(reason); }
}

async function untilAborted<T>(signal: AbortSignal, work: () => Promise<T>): Promise<T> {
  signal.throwIfAborted();
  let onAbort!: () => void;
  const interrupted = new Promise<never>((_, reject) => {
    onAbort = () => reject(signal.reason);
    signal.addEventListener("abort", onAbort, { once: true });
  });
  try {
    return await Promise.race([interrupted, work()]);
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
}

/** Review both candidates before releasing a reply. External cancellation propagates to the host. */
export async function runEmergence(
  request: FrameworkRequest,
  adapter: EmergenceAdapter,
  options: EmergenceOptions = {},
): Promise<EmergenceResult> {
  options.signal?.throwIfAborted();
  const input = frameworkRequestSchema.parse(request);
  const limits = limitsSchema.parse({ ...defaultEmergenceLimits, ...options.limits });
  const deadline = performance.now() + limits.timeoutMs;
  const deadlineSignal = AbortSignal.timeout(limits.timeoutMs);
  const signal = options.signal ? AbortSignal.any([options.signal, deadlineSignal]) : deadlineSignal;
  const trace: EmergenceTrace = { calls: [], evaluations: [], reservedCostMicros: 0 };
  let refinements = 0;

  function checkTime() {
    signal.throwIfAborted();
    if (performance.now() >= deadline) throw new Hold("deadline");
  }

  async function call(stage: ModelStage, data: unknown, systemPrompt: string) {
    checkTime();
    const call: EmergenceCall = { stage, input: structuredClone(data), systemPrompt };
    const quote = costMicrosSchema.safeParse(adapter.estimateMaxCostMicros(call));
    if (!quote.success) throw new Hold("model-error");
    if (quote.data > limits.maxCostMicros - trace.reservedCostMicros) throw new Hold("cost-limit");
    checkTime();
    trace.reservedCostMicros += quote.data;
    trace.calls.push({ stage, reservedCostMicros: quote.data });
    const response = await untilAborted(signal, () => adapter.invoke(call, signal));
    checkTime();
    return response;
  }

  async function review<T>(
    stage: ReviewStage,
    initial: T,
    reviewPrompt: string,
    reviewInput: (draft: T) => unknown,
    revise: (previousDraft: T, evaluation: EmergenceEvaluation) => Promise<T>,
  ): Promise<T> {
    let draft = initial;
    while (true) {
      const evaluation = emergenceEvaluationSchema.parse(await call(stage, reviewInput(draft), reviewPrompt));
      trace.evaluations.push({ stage, evaluation });
      if (evaluation.decision === "accept") return draft;
      if (evaluation.decision === "hold") throw new Hold("review-held");
      if (refinements >= limits.maxRefinements) throw new Hold("refinement-limit");
      refinements++;
      draft = await revise(draft, evaluation);
    }
  }

  try {
    const initial = await generateFramework(input, (data, _, prompt) => call("generate-framework", data, prompt), signal);
    const framework = await review(
      "evaluate-framework", initial, evaluateUnderstandingPrompt,
      (draft) => ({ ...input, framework: draft }),
      (previousDraft, evaluation) => generateFramework(input, (data, _, prompt) =>
        call("refine-framework", { ...data, previousDraft, evaluation }, `${prompt}\n\n${refinementInstruction}`), signal),
    );
    const judgementInput = { ...input, framework };
    const draft = await judgeFramework(judgementInput, (data, _, prompt) => call("judge-framework", data, prompt), signal);
    const judgement = await review(
      "evaluate-judgement", draft, evaluateSpectrumPrompt,
      (candidate) => ({ ...judgementInput, judgement: candidate }),
      (previousDraft, evaluation) => judgeFramework(judgementInput, (data, _, prompt) =>
        call("refine-judgement", { ...data, previousDraft, evaluation }, `${prompt}\n\n${refinementInstruction}`), signal),
    );
    checkTime();
    return { status: "released", framework, judgement, trace };
  } catch (error) {
    options.signal?.throwIfAborted();
    if (deadlineSignal.aborted || performance.now() >= deadline) return { status: "held", reason: "deadline", trace };
    if (error instanceof Hold) return { status: "held", reason: error.reason, trace };
    return { status: "held", reason: error instanceof z.ZodError ? "invalid-output" : "model-error", trace };
  }
}
