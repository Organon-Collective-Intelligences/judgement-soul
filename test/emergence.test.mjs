import assert from "node:assert/strict";
import { it } from "node:test";
import { emergentFrameworkSchema } from "@organon/judgement-soul/contracts";
import {
  frameworkGenerationSystemPrompt,
  generateFramework,
} from "@organon/judgement-soul/emergence";

const request = {
  purpose: "Help the peer explore the situation they bring.",
  enquiry: "Could we share the unused room?",
};

const section = (id, parentId) => ({
  id,
  ...(parentId === undefined ? {} : { parentId }),
  title: `A model-supplied title for ${id}`,
  summary: `A model-supplied summary for ${id}`,
});

const framework = (sections, relationships = []) => ({
  schema: "organon.emergent-framework/v1",
  sections,
  relationships,
});

it("makes one generation call with the system prompt separate from the peer context", async () => {
  const expected = framework(
    [
      { ...section("key-copy", "shared-use"), notes: [{ basis: "open-question", text: "Who can use a key?" }] },
      section("quiet-hours"),
      section("shared-use"),
    ],
    [{ from: "key-copy", to: "quiet-hours", description: "Access hours affect both." }],
  );
  let calls = 0;
  const result = await generateFramework(request, async (input, signal, systemPrompt) => {
    calls++;
    assert.deepEqual(input, request);
    assert.equal(signal, undefined);
    assert.equal(systemPrompt, frameworkGenerationSystemPrompt);
    assert.ok(!systemPrompt.includes(request.enquiry));
    return expected;
  });
  assert.equal(calls, 1);
  assert.deepEqual(result, expected);
});

it("passes a revised purpose and the latest enquiry without imposing a prior framework", async () => {
  const revised = {
    purpose: "Help the peer work through what makes the room welcoming.",
    enquiry: "Actually, the room will be used by people on different shifts.",
    dialogue: [{ role: "user", content: request.enquiry }],
  };
  const model = async (input) => input.enquiry === request.enquiry
    ? framework([section("shared-use")])
    : framework([section("handover"), section("late-arrival", "handover")]);
  assert.deepEqual(await generateFramework(request, model), framework([section("shared-use")]));
  assert.deepEqual(await generateFramework(revised, async (input) => {
    assert.deepEqual(input, revised);
    return model(input);
  }), framework([section("handover"), section("late-arrival", "handover")]));
});

it("rejects extra generation inputs before calling the model", async () => {
  const model = async () => assert.fail("Unexpected model call");
  for (const field of ["domainCatalog", "careTemplates", "agents", "capabilities", "components", "pathways", "modelRoute"]) {
    await assert.rejects(generateFramework({ ...request, [field]: [] }, model), /Unrecognized key/);
  }
  await assert.rejects(generateFramework({ ...request, purpose: " " }, model), /Too small/);
});

it("rejects malformed, duplicate, dangling and cyclic framework data", async () => {
  const cases = [
    [{ "organon.emergent-framework/v1": framework([section("a")]) }, /schema/],
    [framework([{ ...section("a"), notes: { basis: "inferred", text: "A possibility" } }]), /expected array/],
    [framework([{ ...section("a"), command: "example" }]), /Unrecognized key/],
    [framework([section("a"), section(" a ")]), /unique/],
    [framework([section("a", "missing")]), /does not exist/],
    [framework([section("a", "b"), section("b", "a")]), /cycle/],
    [framework([section("a")], [{ from: "a", to: "missing", description: "Link" }]), /endpoint/],
  ];
  for (const [result, reason] of cases) {
    await assert.rejects(generateFramework(request, async () => result), reason);
  }
});

it("bounds framework breadth and hierarchy depth", () => {
  const chain = Array.from({ length: 9 }, (_, i) => section(String(i), i ? String(i - 1) : undefined));
  assert.ok(emergentFrameworkSchema.safeParse(framework(chain.slice(0, 8))).success);
  assert.throws(() => emergentFrameworkSchema.parse(framework(chain)), /exceeds 8 levels/);
  assert.throws(() => emergentFrameworkSchema.parse(framework(
    Array.from({ length: 65 }, (_, i) => section(String(i))),
  )), /Too big/);
});

it("preserves model failures and honours cancellation", async () => {
  const unavailable = new Error("Model unavailable");
  await assert.rejects(generateFramework(request, async () => { throw unavailable; }), unavailable);
  const controller = new AbortController();
  await assert.rejects(generateFramework(request, async (_, signal) => {
    assert.equal(signal, controller.signal);
    controller.abort();
    return framework([section("discarded")]);
  }, controller.signal), { name: "AbortError" });
  await assert.rejects(generateFramework(request, async () => {
    assert.fail("Unexpected model call after cancellation");
  }, controller.signal), { name: "AbortError" });
});
