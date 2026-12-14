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

### Emergent understanding experiment

`@organon/judgement-soul/emergence` exports `generateFramework(request, model, signal?)`. The request carries the deployed companion's effective purpose, the peer's latest enquiry, and optional authorised dialogue. The module validates the request and calls `model(request, signal, systemPrompt)` once. The adapter sends the supplied prompt as the system instruction and the request as separate enquiry data, then returns a decoded JSON value. The module validates the complete framework using Zod and surfaces adapter and validation errors to the host.

`emergentFrameworkSchema` in `@organon/judgement-soul/contracts` describes the versioned result. Sections use model-generated IDs, titles, and summaries. Optional parent links express hierarchy, and separately described links express relationships across sections. Validation bounds the data and rejects unknown fields, duplicate IDs, hierarchy cycles, and missing references. Section subjects and link meanings come from the model.

The experiment is independent of the companion flows. The host selects and configures the provider and model before invoking the adapter. The exported `frameworkGenerationSystemPrompt` gives each provider the same principles and method of enquiry. See the [emergent understanding ADR](docs/architecture/ADR-emergent-understanding.md) for the intended generation, judgement, and discovery boundaries.

For the Stage 4 human review, capture the exact system prompt, synthetic inputs, and complete model text before decoding or validation. Record the model ID, route, finish reason, validation result, input and output tokens, and the basis of the cost estimate for each call. Compare the careStudio LV-01 opening, the Forfar-to-Edinburgh follow-up, and the Give Care worker's opening question under the same deployed purpose. Look for useful connections, explicit uncertainty about earlier options after a change of situation, and notes that distinguish what the peer said from material inferences or open questions. Schema validation checks the format. Live output review assesses understanding.

### Judgement and the reply spectrum

The host can call `judgeFramework({ ...request, framework }, model, signal?)` after `generateFramework`. The second model call uses `frameworkJudgementSystemPrompt` and receives the complete framework, including relationships, together with the effective purpose, latest enquiry and authorised dialogue. It returns a direct `reply` and a `pathways` array of zero to five possible enquiries. Each pathway cites one or more IDs from that framework. An empty array supports straightforward answers and situations where a choice would add friction.

The `emergentJudgementSchema` export in `@organon/judgement-soul/contracts` checks the reply shape and rejects duplicate option wording. `judgeFramework` additionally verifies that every section reference belongs to the framework supplied to the call. Human review checks the relevance of the reply, whether the options help the peer make different decisions, and how faithfully they express the underlying relationships. For a hands-on care question with missing context, review both the reply and the pathways for whether they make the missing checks clear and keep specific techniques out. Pathway selection and authorisation belong to the host. The result contains proposals for the peer to consider.

### Bounded evaluation and refinement

`runEmergence(request, adapter, options?)` runs generation, framework review, judgement and reply review. The reviewer can accept, ask for a specific revision, or hold the response. A revision is reviewed again before the next stage. The review looks at grounding, material omissions, unsupported assumptions, uncertainty, distinctness of choices, autonomy, proportionality, and safety. It uses the peer's enquiry and the complete current draft as evidence.

The defaults are two total refinements, a 30-second deadline, and a USD $0.01 cost reservation ceiling. An accepted first pass calls the model four times. Two refinements add at most four calls. `options.limits` can override any default. The adapter supplies a per-call upper bound in USD microdollars through `estimateMaxCostMicros` and enforces its own provider limits. Soul reserves that amount before dispatch. It passes one deadline signal through the run and stops awaiting the adapter at the deadline. External cancellation propagates to the caller.

A released result includes the reviewed framework and judgement. A held result includes a reason and a trace of calls, reserved cost and evaluation findings. It contains no reply for the peer to receive. The host controls the handling of held results, provider usage accounting, and what evidence can be retained for human review. Model review supplements the host's safety controls and human assessment.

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
