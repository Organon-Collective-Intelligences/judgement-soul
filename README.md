# Judgement Soul

`@organon/judgement-soul` is the Node.js policy module that shapes a human-directed enquiry in Organon Layer 2. It is implemented in TypeScript and builds to ESM JavaScript with type declarations. Node 24.12 or later is required.

The initial implementation is deterministic and uses fictional input. It does not call an LLM, diagnose, retrieve studies, execute tools, store personal memory or operate a server. The package is private to prevent accidental registry publication; local installation and `npm pack` work independently of Mettle.

## Responsibilities

| Module              | Responsibility                                                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Judgement Soul      | Interpret explicit selections, offer four enquiry directions, compile constrained plans, supply communication intention and minimal decision metadata |
| Mettle              | Authenticate, authorise, run registered capabilities, enforce approvals/budgets/cancellation, route models, retain consented records                  |
| Experience Composer | Choose approved components and emit the validated experience document                                                                                 |
| Platform            | Render the document accessibly and send typed events to Mettle                                                                                        |

Soul is an in-process library. It adds no HTTP endpoint, WebSocket connection, model framework or database. Existing runtime REST and learning streams remain owned by Mettle.

## Install, build and test

```bash
npm ci
npm run typecheck
npm test
```

`npm ci` builds the package through `prepare`; `npm test` rebuilds before testing its JavaScript exports. Tests include strict contracts, four distinct capability plans, direction changes, presentation/evidence independence, stopping, the limited safety guard, minimal traces and installing the actual tarball into a temporary independent consumer. The packed-install check uses the local npm cache populated by `npm ci`; no provider calls or model keys are used.

Run `npm pack` if you want a local tarball.

Only `dist/`, package metadata, README and the existing AGPL-3.0 licence enter the tarball. Source, tests, environment files and local state are excluded. `.gitignore` preserves the existing Node template and adds private-key and mistyped-env exclusions. Soul needs no `.env` file.

## Example

```js
import {
  observe,
  applySelection,
  compileEnquiry,
  createExperienceIntent,
  createJudgementTrace,
} from "@organon/judgement-soul";

const opening = observe(
  "Fictional: I'm lost. I have a good spell then I'm down again.",
);
const intent = createExperienceIntent(opening); // Four directions, no UI code
const selected = applySelection(opening, "select_direction", {
  choiceId: "understand",
});
const plan = compileEnquiry(selected);
// plan.strategy === 'explain'
// plan.steps[0].capability === 'knowledge.explain'

// The authenticated host passes this plan to its authorised capability registry.
// Soul neither executes the plan nor treats its capability names as permissions.
```

The host must check user/tenant/app ownership, document revision, server-issued action ID, idempotency and allowed payload **before** calling `applySelection`. These functions validate shape and policy; they do not authenticate the caller. Caller-supplied state must never replace the host's authorised session state.

### Exports

- `observe(input)`: bounded text and fresh provisional session state; no inferred diagnosis or learner type.
- `spectrum`, `soulDefinition`: the existing four directions and policy identity `organon.judgement-soul`, version `0.1.0`.
- `applySelection(state, kind, payload)`: immutable state transition with strict payload validation. Supports direction, own words, change direction, stop and the existing depth/feedback compatibility actions. Feedback is validated only; it is neither retained nor learned from. Depth/feedback are not advertised as working UI features.
- `compileEnquiry(state)`: a validated plan with a registered capability name and invariant evidence policy. Be heard, Understand, Find a path and Connect map to distinct capability plans. Presentation depth cannot weaken the evidence requirements.
- `createExperienceIntent(state)`: `organon.soul-intent/v1` communication intention, offered choices and permitted action kinds. No component names, executable markup, fabricated evidence or answer generation. Composer can adopt this additive seam independently; its existing Mettle integration still consumes state/plan.
- `createJudgementTrace(state, { eventId, runId })`: `organon.soul-trace/v1` metadata with offered/chosen IDs, selected strategy, capability names and a reason code. The host supplies UUIDs. Narratives and capability arguments are omitted. Even this minimal metadata remains sensitive and requires host-controlled access/retention.
- `@organon/judgement-soul/contracts`: browser-safe Zod validators and types, including canonical `SoulDirection` and `SoulDepth`. Import this subpath when policy code is not needed.

## Mettle development

Keep these repositories as siblings:

```text
code/
  judgement-soul/
  organon-mettle/
  organon-platform/
```

First run `npm ci` here, then `pnpm install --frozen-lockfile` in Mettle. For the two-terminal startup and browser walkthrough, follow the [Mettle setup instructions](https://github.com/Organon-Collective-Intelligences/organon-mettle#standalone-judgement-soul-dependency). Mettle links this package directly; its former embedded policy implementation is removed. Existing imports from `@organon/judgement-soul` continue to work. Experience contracts re-export direction/depth schemas from the contracts entry, preserving the browser API.

After editing Soul, run `npm run build` here. The link uses compiled `dist/`; restart the Mettle development process to pick up the new build. A full production release must pin and install a reviewed artifact or exact repository revision; the sibling link is the current development convention.

Mettle and Platform CI recipes require `ORGANON_SOUL_REPOSITORY`, `ORGANON_SOUL_REF` (full commit SHA), and `ORGANON_SOUL_READ_TOKEN` if cross-repository private access is needed. Soul's own workflow builds and tests independently. No registry publication or hosted workflow run is claimed by creating these files.

## Limits

This extraction preserves the existing reference flow and adds stricter policy validation. It does not complete the wider implementation brief: specialist research, source-dependency judgement, supplement comparison, learned response selection, durable memory, outcome learning and media generation remain deferred. An Understand plan requires a host-provided approved knowledge capability; the existing Mettle reference reports unavailable, with no invented citations.

Explicit danger keywords produce a human-support plan with no executable steps. This heuristic is not clinical triage: it can miss concerns or flag quoted/negated text. Earlier urgent signals remain active until the enquiry is stopped; free-text edits cannot silently clear them. No automated contact or clinical action occurs.

See [the assessment](docs/architecture/judgement-soul-layer2-assessment.md), [boundary decision](docs/architecture/0001-standalone-policy.md) and [verification record](docs/engineering/verification.md).
