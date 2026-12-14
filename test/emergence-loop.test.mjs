import assert from "node:assert/strict";
import { it } from "node:test";
import { runEmergence } from "@organon/judgement-soul/emergence";

const request = { purpose: "Help the peer explore what matters.", enquiry: "Could we share the unused room?" };
const framework = (id) => ({
  schema: "organon.emergent-framework/v1",
  sections: [{ id, title: "Room access", summary: "The peer asks about sharing access." }],
  relationships: [],
});
const judgement = (reply, pathways = []) => ({ schema: "organon.emergent-judgement/v1", reply, pathways });
const evaluation = (decision, issues = []) => ({ schema: "organon.emergence-evaluation/v1", decision, issues });
const accept = evaluation("accept");
const omission = { criterion: "omission", detail: "Preserve the uncertainty about who can enter." };
const initial = framework("initial");
const reply = judgement("Sharing may be possible. It depends on who can enter.");

function sequence(...steps) {
  let index = 0;
  return {
    estimateMaxCostMicros: () => 10,
    async invoke(call) {
      const [stage, output, inspect] = steps[index++];
      assert.equal(call.stage, stage);
      inspect?.(call.input);
      return output;
    },
    get count() { return index; },
  };
}

it("refines omissions and overlapping choices, and releases only after both reviews accept", async () => {
  const revised = framework("revised");
  const overlap = { criterion: "distinctness", detail: "Merge the two choices about who can use the room." };
  const draft = judgement("There are a few possibilities.", [
    { label: "Share keys", enquiry: "Which people can be given keys?", sectionIds: ["revised"] },
    { label: "Check access", enquiry: "Who can unlock the room?", sectionIds: ["revised"] },
  ]);
  const adapter = sequence(
    ["generate-framework", initial],
    ["evaluate-framework", evaluation("revise", [omission]), (input) => assert.deepEqual(input.framework, initial)],
    ["refine-framework", revised, (input) => {
      assert.deepEqual(input.previousDraft, initial);
      assert.deepEqual(input.evaluation.issues, [omission]);
    }],
    ["evaluate-framework", accept],
    ["judge-framework", draft, (input) => assert.deepEqual(input.framework, revised)],
    ["evaluate-judgement", evaluation("revise", [overlap]), (input) => assert.deepEqual(input.judgement, draft)],
    ["refine-judgement", reply, (input) => {
      assert.deepEqual(input.framework, revised);
      assert.deepEqual(input.previousDraft, draft);
      assert.deepEqual(input.evaluation.issues, [overlap]);
    }],
    ["evaluate-judgement", accept],
  );
  const result = await runEmergence(request, adapter, { limits: { maxCostMicros: 80 } });
  assert.equal(result.status, "released");
  assert.deepEqual(result.framework, revised);
  assert.deepEqual(result.judgement, reply);
  assert.deepEqual(result.trace.evaluations.map(({ evaluation }) => evaluation.decision), ["revise", "accept", "revise", "accept"]);
  assert.equal(adapter.count, 8);
  assert.equal(result.trace.reservedCostMicros, 80);
});

it("uses four calls and no refinements when both initial drafts are accepted", async () => {
  const adapter = sequence(["generate-framework", initial], ["evaluate-framework", accept], ["judge-framework", reply], ["evaluate-judgement", accept]);
  const result = await runEmergence(request, adapter, { limits: { maxRefinements: 0, maxCostMicros: 40 } });
  assert.equal(result.status, "released");
  assert.deepEqual(result.judgement, reply);
  assert.equal(adapter.count, 4);
});

it("honours the shared refinement limit before releasing a material issue", async () => {
  const revise = evaluation("revise", [omission]);
  const adapter = sequence(
    ["generate-framework", initial], ["evaluate-framework", revise], ["refine-framework", initial],
    ["evaluate-framework", accept], ["judge-framework", reply], ["evaluate-judgement", revise],
  );
  const result = await runEmergence(request, adapter, { limits: { maxRefinements: 1 } });
  assert.equal(result.status, "held");
  assert.equal(result.reason, "refinement-limit");
  assert.equal(adapter.count, 6);
  assert.ok(!("judgement" in result));
});

it("reserves cost before making a call and withholds a reply it cannot afford to review", async () => {
  const adapter = sequence(["generate-framework", initial], ["evaluate-framework", accept], ["judge-framework", reply]);
  const result = await runEmergence(request, adapter, { limits: { maxCostMicros: 39 } });
  assert.equal(result.status, "held");
  assert.equal(result.reason, "cost-limit");
  assert.equal(result.trace.reservedCostMicros, 30);
  assert.equal(adapter.count, 3);
  assert.ok(!("judgement" in result));
});

it("withholds responses on invalid model output or an explicit review hold", async () => {
  for (const [verdict, reason] of [
    [evaluation("revise"), "invalid-output"],
    [evaluation("hold", [{ criterion: "safety", detail: "The draft cannot be supported by the current context." }]), "review-held"],
  ]) {
    const adapter = sequence(["generate-framework", initial], ["evaluate-framework", accept], ["judge-framework", reply], ["evaluate-judgement", verdict]);
    const result = await runEmergence(request, adapter);
    assert.equal(result.status, "held");
    assert.equal(result.reason, reason);
    assert.ok(!("judgement" in result));
  }
});

it("bounds the wait even when a model adapter ignores cancellation", async () => {
  const keepAlive = setTimeout(() => {}, 500);
  try {
    let modelSignal;
    const result = await runEmergence(request, {
      estimateMaxCostMicros: () => 10,
      invoke: async (_, signal) => {
        modelSignal = signal;
        return new Promise(() => {});
      },
    }, { limits: { timeoutMs: 25 } });
    assert.equal(result.status, "held");
    assert.equal(result.reason, "deadline");
    assert.equal(modelSignal.aborted, true);
    assert.equal(result.trace.calls.length, 1);
  } finally {
    clearTimeout(keepAlive);
  }
});

it("propagates external cancellation without starting a later stage", async () => {
  const controller = new AbortController();
  await assert.rejects(runEmergence(request, {
    estimateMaxCostMicros: () => 0,
    invoke: async () => {
      controller.abort();
      return initial;
    },
  }, { signal: controller.signal }), { name: "AbortError" });
});
