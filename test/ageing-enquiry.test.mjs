import { test } from "node:test";
import assert from "node:assert/strict";
import { approveAgeingOptions, rankAgeingCandidates } from "../dist/index.js";

test("explicit grounded intent wins over repeated inferences", () => {
  const requested = {
    topic: "Swimming",
    reason: "Direct request",
    basis: "user",
    anchor: "swimming matters",
  };
  const other = {
    topic: "Housing",
    reason: "Possible route",
    basis: "inference",
  };
  const unsupported = {
    topic: "Fees",
    reason: "Unfounded",
    basis: "source",
    anchor: "£500",
  };
  const ranked = rankAgeingCandidates(
    [other, other, requested, unsupported],
    "Regular swimming matters to me.",
    "Fees are unknown.",
  );
  assert.deepEqual(ranked, [requested, other]);
});

test("only distinct enquiries linked to ranked topics are accepted", () => {
  const option = {
    topic: "Swimming",
    label: "Pool access",
    enquiry: "Compare pool access",
  };
  assert.deepEqual(
    approveAgeingOptions(
      [
        option,
        { ...option, label: "Different wording" },
        {
          ...option,
          topic: "Pensions",
          label: "Pension advice",
          enquiry: "Check pensions",
        },
      ],
      [{ topic: "Swimming", reason: "Explicit goal", basis: "user" }],
    ),
    [option],
  );
});
