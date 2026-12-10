import { test } from "node:test";
import assert from "node:assert/strict";
import {
  judgementGroups, judgementProtocolSchema, recordVillageProtocol,
  openVillageEnquiry, applyVillageNudge,
} from "@organon/judgement-soul";

const execution = { modelCalls: 0, externalToolCalls: 0, context: "current-conversation", origin: "prepared-example" };
const initial = openVillageEnquiry("What is life in a longevity village like?");
const get = (record, stage) => record.stages.find((row) => row.stage === stage);

test("the nine learning groups cover each of the thirteen stages once", () => {
  const record = recordVillageProtocol(initial, "opened", 1, execution);
  assert.equal(judgementGroups.length, 9);
  const stages = judgementGroups.flatMap((group) => group.stages);
  assert.equal(stages.length, 13);
  assert.equal(new Set(stages).size, 13);
  assert.deepEqual([...stages].sort(), record.stages.map(({ stage }) => stage).sort());
  assert.equal(judgementProtocolSchema.safeParse({ ...record, stages: record.stages.slice(1) }).success, false);
  const duplicate = [record.stages[1], ...record.stages.slice(1)];
  assert.equal(judgementProtocolSchema.safeParse({ ...record, stages: duplicate }).success, false);
});

test("energy records its gaps and never claims verified research or real-world action", () => {
  const state = applyVillageNudge(initial, { kind: "topic", value: "energy-bills" });
  const record = recordVillageProtocol(state, "answered-energy", 3, execution);
  assert.equal(get(record, "assumptions").status, "used");
  assert.match(get(record, "assumptions").detail, /written village charges/);
  for (const stage of ["challenge", "emulation", "consent", "action", "observation"])
    assert.equal(get(record, stage).status, "skipped");
  assert.equal(record.execution.externalToolCalls, 0);
});

test("clarification, correction and stopping are distinct, with no private narrative in the record", () => {
  const corrected = applyVillageNudge(initial, { kind: "focus", value: "A private preference" });
  assert.equal(get(recordVillageProtocol(corrected, "clarified", 2, execution), "purpose").status, "awaiting-input");
  const revision = recordVillageProtocol(corrected, "focus", 3, execution);
  assert.equal(get(revision, "revision").status, "used");
  assert.equal(get(revision, "observation").status, "skipped");
  assert.doesNotMatch(JSON.stringify(revision), /private preference/i);
  const ended = recordVillageProtocol(corrected, "stopped", 4, execution);
  assert.equal(get(ended, "spectrum").status, "skipped");
  assert.equal(get(ended, "action").status, "skipped");
});
