import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyVillageNudge,
  describeVillageEnquiry,
  openVillageEnquiry,
  readVillageFocusCorrection,
  readVillageQuestionTopic,
  villageFocusQuestion,
} from "@organon/judgement-soul";

const opening = () =>
  openVillageEnquiry(
    "What would everyday life in a longevity village be like?",
  );

test("opens a fictional village enquiry only for a matching subject", () => {
  assert.equal(openVillageEnquiry("I am lost."), undefined);
  assert.deepEqual(opening(), {
    schema: "organon.village-enquiry/v1",
    direction: "village-day",
    depth: "overview",
    medium: "text",
  });
});

test("depth is ordered and reversible; medium preserves content and verification checks", () => {
  const initial = opening();
  const deep = applyVillageNudge(initial, { kind: "depth", value: "deeper" });
  const deepest = applyVillageNudge(deep, { kind: "depth", value: "deeper" });
  assert.equal(deep.depth, "everyday");
  assert.equal(deepest.depth, "detailed");
  assert.throws(
    () => applyVillageNudge(deepest, { kind: "depth", value: "deeper" }),
    RangeError,
  );
  assert.throws(
    () => applyVillageNudge(initial, { kind: "depth", value: "back" }),
    RangeError,
  );
  assert.deepEqual(
    applyVillageNudge(deep, { kind: "depth", value: "back" }),
    initial,
  );
  assert.notEqual(
    describeVillageEnquiry(deep).text,
    describeVillageEnquiry(initial).text,
  );
  const diagram = applyVillageNudge(deep, { kind: "medium", value: "diagram" });
  assert.deepEqual(
    describeVillageEnquiry(diagram),
    describeVillageEnquiry(deep),
  );
  assert.deepEqual(
    describeVillageEnquiry(deep).checks,
    describeVillageEnquiry(initial).checks,
  );
});

test("a correction changes focus without changing direction, depth or medium", () => {
  const start = applyVillageNudge(opening(), {
    kind: "medium",
    value: "diagram",
  });
  const focus = readVillageFocusCorrection(
    "Actually, walkability is more important to me.",
  );
  assert.equal(focus, "walkability");
  assert.equal(
    readVillageFocusCorrection("Is walkability important?"),
    undefined,
  );
  const corrected = applyVillageNudge(start, { kind: "focus", value: focus });
  assert.deepEqual(corrected, { ...start, focus: "walkability" });
  assert.match(villageFocusQuestion(focus), /reach on foot/);
  assert.equal(
    describeVillageEnquiry(corrected).directions[0].label,
    "Test my priority where I live now",
  );
  const home = applyVillageNudge(corrected, {
    kind: "direction",
    value: "current-home",
  });
  assert.equal(home.focus, focus);
  assert.equal(home.medium, "text");
  assert.equal(home.direction, "current-home");
  assert.throws(
    () => applyVillageNudge(home, { kind: "medium", value: "diagram" }),
    RangeError,
  );
  assert.throws(() =>
    applyVillageNudge(home, { kind: "focus", value: "test", tool: "search" }),
  );
});

test("an energy question changes subject without overwriting the person's focus", () => {
  const initial = applyVillageNudge(opening(), { kind: "focus", value: "Walkability" });
  const topic = readVillageQuestionTopic("What about my energy bills?");
  assert.equal(topic, "energy-bills");
  const energy = applyVillageNudge(initial, { kind: "topic", value: topic });
  assert.equal(energy.focus, "Walkability");
  const view = describeVillageEnquiry(energy);
  assert.match(view.text, /service charges/);
  assert.match(view.text, /written charges/);
  assert.deepEqual(view.route, []);
  assert.throws(() => applyVillageNudge(energy, { kind: "medium", value: "diagram" }), RangeError);
  assert.deepEqual(describeVillageEnquiry(applyVillageNudge(energy, { kind: "topic", value: "daily-life" })), describeVillageEnquiry(initial));
});
