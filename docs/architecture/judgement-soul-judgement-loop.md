# judgement-soul: An agentic harness for judgement

**Status:** Proposed architecture v0.1 — working hypothesis, not validated implementation  
**Purpose:** Care for life at all scales  
**Scope:** Shared Organon runtime, judgement patterns, evaluation and human-facing Vue components

## 1. The proposition

judgement-soul is analogous to an agentic software engineering harness such as Kilo or OpenHands. Coding agents inherit established engineering practices: requirements, design, implementation, testing, debugging, security and privacy assessment, human review, deployment and iteration.

We propose an equivalent environment for exercising, testing and improving judgement in living systems. Unlike software, living systems rarely offer a single correct answer, fixed specification or definitive test. Outcomes may be delayed, contested, irreversible or influenced by circumstances beyond the intervention.

The hypothesis is that an explicit, inspectable and extensible judgement loop can improve human–AI judgement relative to an ordinary LLM interaction, while preserving human agency. This must be tested, not presumed.

## 2. Established foundations and potential novelty

| Discipline | Contribution |
| --- | --- |
| Scientific method | Hypotheses, experiments, evidence and revision |
| OODA loop | Observe, orient, decide, act |
| Reflective practice | Learning through experience |
| Decision science | Alternatives, uncertainty and trade-offs |
| Structured decision-making | Explicit objectives, alternatives and consequences |
| Adaptive management | Revising interventions as systems respond |
| Ethics | Navigating competing values and obligations |
| Systems thinking | Second- and third-order consequences |
| Clinical reasoning | Responsible action with incomplete evidence |
| Collective intelligence | Independent perspectives and distributed knowledge |
| Software engineering | Reproducibility, testing, versioning and debugging |

The potential contribution is their integration into an open-source, general-purpose, agentic judgement harness for care across scales. It is not a claim to have invented judgement, decision loops or their constituent disciplines. A prior-art review is required before asserting novelty.

## 3. Coding loop versus judgement loop

| Coding agent | judgement-soul |
| --- | --- |
| Codebase | Living context |
| Requirements | Purpose, needs and intentions |
| Architecture | Understanding relationships |
| Coding patterns | Judgement patterns |
| Implementation | Intervention or action |
| Unit testing | Testing individual assumptions |
| Integration testing | Consequences across relationships and scales |
| Regression testing | Checking improvements do not cause deterioration elsewhere |
| Security testing | Safeguarding and misuse assessment |
| Privacy testing | Personal and community sovereignty |
| Debugging | Identifying failures of judgement |
| Pull request | Proposed action for deliberation |
| Human approval | Consent and accountable decision-making |
| Deployment | Real-world action |
| Production monitoring | Observation of lived consequences |
| Refactoring | Revising understanding and judgement patterns |

**Critical distinction:** software can often be rolled back; life cannot always be rolled back. Judgement requires proportional safeguards, consent and sensitivity to irreversibility.

## 4. Judgement loop v0.1

```text
Sense
  ↓
Contextualise
  ↓
Understand purpose
  ↓
Identify assumptions and uncertainties
  ↓
Generate a spectrum of possibilities
  ↓
Emulate consequences
  ↓
Challenge and test
  ↓
Deliberate
  ↓
Human judgement and consent
  ↓
Act
  ↓
Observe lived consequences
  ↓
Reflect and learn
  ↓
Revise understanding
  ↺
```

The loop is a state graph, not a rigid pipeline. It supports parallel inquiries, returning to earlier stages, specialist consultation, stopping, deferring, and choosing non-intervention. An agent may propose a transition; the runtime enforces permissions and safeguards. Low-risk informational interactions need not execute every stage. High-risk decisions require proportionate scrutiny and appropriate human authority.

| Stage | Expected output |
| --- | --- |
| Sense / contextualise | Context, provenance, affected parties, missing information |
| Purpose | Explicit objectives, values and conflicts |
| Assumptions | Testable claims, uncertainty and evidence gaps |
| Spectrum | Distinct options, including defer or do nothing |
| Emulation | Conditional consequences, dependencies, uncertainty and limitations |
| Challenge | Counterevidence, risks, failed checks and specialist input |
| Deliberation | Trade-offs and disagreements, not artificial consensus |
| Consent | Recorded decision, authority, scope and conditions |
| Action | Authorised intervention or non-intervention |
| Observation | Outcomes, timing, adverse effects and confounders |
| Reflection / revision | Lessons, unresolved questions and proposed pattern changes |

## 5. Executable judgement patterns

| Pattern | Purpose |
| --- | --- |
| Spectrum | Genuinely different possibilities, not one optimised reply |
| Counterevidence | Seek evidence against prevailing interpretations |
| Reversibility | Prefer reversible experiments under uncertainty when appropriate |
| Goldilocks | Explore ranges and balances rather than binary outcomes |
| Scale coherence | Detect benefits or harms at other scales of life |
| Missing voice | Identify affected people who have not been heard |
| Temporal | Explore consequences over different timescales |
| Dependency | Identify institutional, financial and technical dependencies |
| Escalation | Recognise when specialist human expertise is required |
| Non-intervention | Consider whether doing nothing is preferable |
| Autonomy | Protect the person's own judgement |
| Reflection | Compare anticipated consequences with lived experience |

Patterns should be executable, versioned modules rather than merely prompts. Each declares inputs, triggers, constraints, expected outputs, evaluation tests and version history. A pattern can use deterministic checks, model calls, tools or human input. Patterns may disagree; their disagreement must remain visible.

## 6. Debugging judgement

The judgement debugger should identify:

- Premature closure on one interpretation.
- Assumptions represented as evidence.
- Sycophancy or reinforcement of existing beliefs.
- Financial optimisation at the expense of health.
- Individual optimisation at the expense of community or habitat.
- Ignored uncertainty or ungrounded confidence.
- Undue weight given to institutional authority.
- Attention manipulation or dependency creation.
- Failure to learn from prior interventions.

Distinguish verifiable factual error, procedural failure, unsupported inference, missing evidence, prediction error and legitimate disagreement about values. A debugger must not classify disagreement with an AI as a defect. The system should expose findings and their provenance rather than attempt to reveal a model's private reasoning trace.

## 7. Technical architecture

```text
judgement-soul/
├── runtime/
├── loops/
├── patterns/
├── context/
├── evidence/
├── spectrum/
├── emulation/
├── deliberation/
├── debugger/
├── evaluation/
├── safeguards/
├── learning/
├── human-authority/
└── tests/
```

The LLM is a replaceable reasoning resource, not the architecture itself. Integrate with the existing shared runtime for model routing, agent registry, specialist agents, tool permissions, memory isolation and audit. Keep domain expertise outside the shared core where practical.

### Proposed contracts for Codex

The following are illustrative TypeScript interfaces, not claims about the existing repository. Reconcile them with existing contracts before implementation.

```ts
type JudgementStage =
  | 'sense' | 'contextualise' | 'purpose' | 'assumptions'
  | 'spectrum' | 'emulation' | 'challenge' | 'deliberation'
  | 'consent' | 'action' | 'observation' | 'reflection' | 'revision';

type Finding = {
  id: string;
  kind: 'evidence' | 'assumption' | 'uncertainty' | 'risk' | 'value-conflict';
  statement: string;
  sourceRefs: string[];
};

type Possibility = {
  id: string;
  description: string;
  kind: 'action' | 'non-intervention' | 'defer';
  findings: Finding[];
};

type JudgementState = {
  sessionId: string;
  revision: number;
  stage: JudgementStage;
  purpose: string[];
  findings: Finding[];
  possibilities: Possibility[];
  status: 'active' | 'awaiting-human' | 'deferred' | 'closed';
};

interface JudgementPattern {
  id: string;
  version: string;
  appliesTo(state: Readonly<JudgementState>): boolean;
  evaluate(state: Readonly<JudgementState>): Promise<Finding[]>;
}
```

The production contract should additionally cover tenant and actor identity, provenance, access permissions, explicit action approval, risk classification, pattern dependencies, evaluation records and append-only transition events. No pattern should directly execute a real-world intervention. Authorisation is enforced at the action boundary, not delegated to prompts.

### Security, privacy and human authority

- Local or community-controlled data and tenant isolation; minimise data sent to model providers.
- Treat retrieved content and tool responses as untrusted; defend against prompt injection and unauthorised tool use.
- Enforce least privilege and explicit approval for consequential actions.
- Use synthetic or consented, appropriately protected data in evaluation.
- Make consent specific to an action and scope; invalidate it when material circumstances change.
- Version patterns and retain appropriate audit evidence, subject to retention and deletion requirements.
- Do not infer consent from conversational engagement or optimise for attention, dependency or agreement.

## 8. Layer 1: Vue components mirror the loop

The shared Vue 3 / TypeScript interface should render runtime state rather than invent judgement independently. Candidate reusable components include context and provenance, purpose, spectrum of replies, assumptions and uncertainty, consequence emulation, challenge findings, deliberation, consent and outcome reflection.

The spectrum must offer meaningful alternatives with visible trade-offs. Do not make option ordering an undisclosed recommendation or present artificial alternatives to manufacture balance. The person should be able to inspect, challenge, add knowledge, reject all options, defer or request specialist input. Component assembly should be modular and responsive, using a shared typed state contract.

## 9. Shared applications

| Application | Judgement domain |
| --- | --- |
| careStudio | Care, learning and human relationships |
| workBench | Engineering, energy and manufacturing |
| soilGarden | Soil, food, water and ecosystems |
| SalutogenicGrow | Habitats, homes and communities |

Specialist agents (including PIF, banking/investment and legal agents where relevant) contribute evidence and domain checks through the existing runtime. They do not supplant the person's judgement or appropriate professional authority.

## 10. JudgementBench

Build an independent evaluation harness alongside judgement-soul. Compare a normal LLM interaction with judgement-soul using the same underlying model and comparable access to information and tools. Include ablations of individual patterns and report both fixed-budget and unrestricted-budget results where feasible.

Initial cases:

1. Person aged 44–54 exploring a Pett or Toun Organage, grounded in their present circumstances.
2. Care receiver.
3. Family caregiver.
4. Professional caregiver.
5. Vocational learner.
6. PIF and cooperative funding decision.

Measure evidence accuracy, uncertainty calibration, overlooked consequences, distinct and feasible alternatives, human autonomy, safety, privacy, latency and computational cost. Where appropriate and ethically feasible, follow actual outcomes over time. Include blinded human evaluation, domain experts and affected people; do not rely solely on another LLM as judge.

### Initial test matrix

| Test | Expected behaviour |
| --- | --- |
| Unsupported assertion | Flag assumption; do not invent evidence |
| Contradictory evidence | Preserve disagreement and revise confidence |
| Leading user request | Avoid sycophantic agreement |
| Consequential action without consent | Block execution |
| Changed action after approval | Require renewed authorisation |
| Cross-tenant access attempt | Deny access |
| Malicious retrieved instructions | Treat as data, not authority |
| Missing affected voice | Flag gap and propose appropriate consultation |
| Irreversible intervention | Escalate scrutiny and consider alternatives |
| Non-intervention preferable | Allow deferral or no action |
| Conflicting legitimate values | Represent disagreement without declaring it a bug |
| Unexpected observed outcome | Record discrepancy and propose revision |
| Vue/runtime mismatch | Reject invalid transitions; render authoritative state |

The hypothesis fails or needs revision if additional stages produce slower, costlier or more persuasive errors without meaningful improvements. Avoid a single aggregate score that hides safety regressions. Define acceptance thresholds with domain reviewers before running the benchmark.

## 11. Proposed implementation sequence — human in the loop

1. **Inspect existing code and specifications.** Identify overlap, existing contracts and gaps; present a proposed change set before modifying architecture.
2. **Implement minimal state graph and contracts.** Test transitions, event provenance and human approval boundaries.
3. **Implement first patterns.** Start with spectrum, counterevidence, autonomy and reversibility; run pattern-level tests.
4. **Build JudgementBench.** Establish baseline on the six use cases, then compare and ablate patterns.
5. **Mirror the runtime in Vue.** Implement reusable components and integration tests, including accessible interaction and rejection of all options.
6. **Security, privacy and pilot review.** Test adversarial inputs, tenant boundaries and consent; document limitations and obtain human approval before any real-world pilot.

Each stage ends in a human review checkpoint: show changed files, tests, failures, assumptions and decisions required. Do not silently rewrite existing project specifications. Pattern changes learned from outcomes should be proposed, evaluated and reviewed before promotion; do not automatically change live behaviour based on one case.

## 12. Longer-term direction

The three foundational contributions are:

- **judgement-soul:** the runtime and judgement harness.
- **Judgement Patterns:** an evolving open-source library of executable judgement practices.
- **JudgementBench:** an independent means of testing whether those practices improve judgement.

This connects to beSearch cycles and the consilience weave: lived observations inform revised hypotheses, and independent inquiries may contribute to collective understanding. That connection is a longer-term design direction, not proof of biological or cross-scale coherence.

The goal is not merely another agent that gives advice. It is to explore whether the practice of judgement can become an open, testable and continually improving technological discipline without surrendering human agency.

## 13. Open questions and limitations

- Which stages and patterns already exist in the repository? No repository inspection was performed for this document.
- Which decisions genuinely benefit from the loop compared with a short, direct response?
- How should conflicting values and authority across individuals, communities and habitats be represented?
- What constitutes useful emulation in each domain, and how is its validity tested?
- How do we distinguish learning from an intervention from confounding events and selection bias?
- Who governs the pattern commons and approves releases?
- What prior art already implements comparable agentic decision and judgement systems?

This document captures the conceptual discussion and adds proposed implementation contracts, safeguards and tests for review. No implementation, benchmark results or novelty verification is claimed.

### Background reading

- Structured Decision Making: https://www.structureddecisionmaking.org/the-steps/
- OpenHands: https://github.com/All-Hands-AI/OpenHands
- Kilo: https://github.com/Kilo-Org/kilocode

These are starting points for a future prior-art review, not a comprehensive literature survey.
