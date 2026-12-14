# ADR — Emergent understanding across Organon

- **Date** 12 December 2026
- **Status** Proposed for human review at Stage 2
- **Scope** Open-ended enquiry across Organon, starting with careStudio Receive Care and Give Care

## Context

The existing ageing-well flow asks a model to generate a general framework before it sees the peer's enquiry, then reuses that framework across turns. Later steps add peer context, housing cues, and available companion descriptions. This demonstrates model-generated labels and interactive replies. It leaves open the question this work is intended to answer: can the model form and revise the structure of understanding from what the peer brings?

## Decision

All subsequent implementation of open-ended enquiry must distinguish the stable software contract from the structure generated for an individual enquiry. The following principles govern generation, judgement, presentation, and action.

1. **Purpose is supplied.** Each of careStudio, workBench, soilGarden, and SalutogenicGrow can start with a genesis purpose. A deployed companion can revise and personalise that purpose as its role and context evolve. Supply the effective purpose for the deployment to the model. Express purpose as an aim and principles of enquiry, free of required subject headings, prescribed pathways, and capability mappings.
2. **Understanding is generated.** The model builds an account of the peer's enquiry from the effective purpose and relevant, authorised peer context. It distinguishes what the peer said from inferences and open questions. The understanding can be rebuilt as the peer corrects facts, changes direction, or introduces new context.
3. **The template is generated.** The model determines the framework's scope, sections, order, and depth for the enquiry at hand. The complete framework is available for inspection independently of the reply and any surfaced pathways.
4. **Categories and relationships are generated.** The model can introduce, combine, and relate subjects as the enquiry warrants. Prompts, examples, configuration, schemas, and fallbacks must avoid imposing a catalogue of subject labels or a mandatory hierarchy. Previous frameworks may inform a later turn when relevant, and remain open to revision.
5. **Judgement determines what is surfaced.** A separate judgement step reads the generated framework and decides how to respond proportionately. It can give a direct reply and, when exploration is useful, offer up to five distinct pathways. A pathway can draw on several sections. A simple enquiry can receive a direct reply alone.
6. **The peer determines what to explore.** The peer may select, combine, correct, decline, stop, or continue in their own words. A surfaced pathway is an invitation. Execution requires an explicit selection or request and the applicable authorisation.
7. **Capabilities are discovered subsequently.** After the peer chooses a direction or explicitly requests an action, Mettle can match the resulting requirements against registered capability descriptions and contracts. A capability gap is reported as such. A proposed direction remains meaningful when its supporting capability is unavailable.
8. **Capability availability is excluded from initial understanding.** The framework generator receives no agent or tool catalogue, availability flags, component inventory, or domain-to-agent mapping. Judgement can surface a direction before discovery establishes its practical feasibility. A registry change must leave the generation request and its validation rules independent of that change.

## Contract and ownership

| Stable, versioned software contract | Generated for the enquiry |
| --- | --- |
| Typed records for sections, relationships, and references, with validation for structure, size, depth, and valid links | Section labels and content, their organisation, which relationships matter, and how they are described |
| Typed reply, pathway, selection, and revision records | The direct reply, distinct pathways where useful, and the framework each draws on |
| Approved component types, capability contracts, and runtime permissions | The peer-led direction and the requirements used to discover suitable capabilities |

`judgement-soul` owns pure policy and validation, with reusable schemas exposed through its contracts interface. `organon-mettle` owns model invocation and orchestration, as well as identity, permissions, persistence, consent, and execution. `organon-platform` is the Layer 1 Vue web app. It renders validated data through approved components and sends typed peer actions to Mettle. The existing component allowlist and bounded, reviewed workflows such as care rehearsal remain valid software controls. A peer can choose a reviewed rehearsal after bringing an open-ended enquiry.

## Implementation evidence

- First prove generation in isolation. Inspect complete frameworks from different peer inputs under the same deployed purpose. Then repeat an opening under a revised purpose and inspect how the change affects understanding. Evaluate relevance, grounding, proportionality, and relationships. Keep expected subject labels out of the acceptance criteria.
- Use the Receive Care LV-01 opening to test whether a framework is grounded in what the person says. Use the Forfar-to-Edinburgh follow-up to test whether a change of enquiry reshapes the framework. Use a Give Care worker's practical question before rehearsal to test a different kind of enquiry under the same careStudio purpose.
- Verify that changing or removing capabilities leaves the initial generation request and the permitted framework structure independent. Validate a framework with previously unseen topics and relationships. Evaluate the quality of the complete framework separately from the pathways judgement surfaces.
- Treat prepared replies, fixture-based browser tests, and provider fallbacks as engineering checks. Evidence for emergence comes from inspecting actual model outputs. This ADR establishes the design and review criteria. Implementation and live model evaluation follow in later stages.

## Related decisions and journeys

- [Standalone Judgement Soul policy](0001-standalone-policy.md)
- [Judgement loop](judgement-soul-judgement-loop.md)
- [Mettle runtime extraction](../../../organon-mettle/docs/architecture/decisions/0001-runtime-extraction.md)
- [careStudio Receive Care ageing-well journey](../../../organon-platform/docs/journeys/care-studio/receivecare/longevity-village-find.md)
- [Forfar community journey and Edinburgh follow-up](../../../organon-platform/docs/journeys/care-studio/receivecare/community-toun-organage-forfar.md)
- [Give Care worker journey](../../../organon-platform/docs/journeys/care-studio/givecare/care-worker.md)
