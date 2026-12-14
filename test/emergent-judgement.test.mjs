import assert from "node:assert/strict";
import { it } from "node:test";
import { emergentJudgementSchema } from "@organon/judgement-soul/contracts";
import { frameworkJudgementSystemPrompt, judgeFramework } from "@organon/judgement-soul/emergence";

const request = {
  purpose: "Help the peer make sense of what they bring.",
  enquiry: "Could we share the unused room?",
  dialogue: [{ role: "user", content: "Some of us finish late." }],
  framework: {
    schema: "organon.emergent-framework/v1",
    sections: [
      { id: "opening", title: "When the room is free", summary: "The group may need flexible opening hours." },
      { id: "keys", parentId: "opening", title: "Who has access", summary: "It is unclear who holds keys." },
    ],
    relationships: [{ from: "opening", to: "keys", description: "Opening later depends on who can unlock the room." }],
  },
};

const pathway = {
  label: "Compare access at different times",
  enquiry: "Explore how key access affects whether people finishing late can use the room.",
  sectionIds: ["opening", "keys"],
};

const judgement = (reply, pathways = []) => ({ schema: "organon.emergent-judgement/v1", reply, pathways });

it("judges the complete framework and preserves a pathway across linked sections", async () => {
  const expected = judgement("It may be possible. Access after hours is one thing to check.", [pathway]);
  const { signal } = new AbortController();
  let calls = 0;
  assert.deepEqual(await judgeFramework(request, async (input, abort, system) => {
    calls++;
    assert.deepEqual(input, request);
    assert.equal(abort, signal);
    assert.equal(system, frameworkJudgementSystemPrompt);
    return expected;
  }, signal), expected);
  assert.equal(calls, 1);
});

it("accepts a direct reply without manufacturing pathways", async () => {
  const simple = {
    ...request,
    enquiry: "What is 6 multiplied by 7?",
    dialogue: [],
    framework: {
      ...request.framework,
      sections: [{ id: "product", title: "Arithmetic", summary: "The peer asks for the product of 6 and 7." }],
      relationships: [],
    },
  };
  assert.deepEqual(await judgeFramework(simple, async () => judgement("42.")), judgement("42."));
});

it("rejects surplus, redundant, and ungrounded pathways", async () => {
  const cases = [
    [Array.from({ length: 6 }, (_, i) => ({ ...pathway, label: `Option ${i}`, enquiry: `Enquiry ${i}` })), /Too big/],
    [[pathway, { ...pathway, label: "COMPARE ACCESS AT DIFFERENT TIMES!", enquiry: "A different enquiry" }], /distinct/],
    [[pathway, { ...pathway, label: "Another label", enquiry: pathway.enquiry.toUpperCase() }], /distinct/],
    [[{ ...pathway, sectionIds: ["keys", "keys"] }], /unique/],
    [[{ ...pathway, sectionIds: ["opening", "unseen"] }], /supplied framework/],
    [[{ ...pathway, agent: "invented" }], /Unrecognized key/],
  ];
  for (const [pathways, reason] of cases) {
    await assert.rejects(judgeFramework(request, async () => judgement("A reply", pathways)), reason);
  }
  assert.equal(emergentJudgementSchema.safeParse(judgement(" ")).success, false);
});

it("validates judgement input before calling the model and honours cancellation", async () => {
  const noCall = async () => assert.fail("Unexpected judgement call");
  await assert.rejects(judgeFramework({ ...request, framework: undefined }, noCall), /expected object/);
  await assert.rejects(judgeFramework({ ...request, capabilities: [] }, noCall), /Unrecognized key/);
  const controller = new AbortController();
  await assert.rejects(judgeFramework(request, async () => {
    controller.abort();
    return judgement("A reply");
  }, controller.signal), { name: "AbortError" });
  await assert.rejects(judgeFramework(request, noCall, controller.signal), { name: "AbortError" });
});
