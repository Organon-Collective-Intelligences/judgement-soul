# Judgement Soul extraction assessment

29 November 2026. Scope: an independently buildable Node.js library consumed in process by Mettle.

## Observed starting point

- This repository contains only Git metadata, a Node `.gitignore`, AGPL-3.0 licence and a placeholder README. Its origin is `Organon-Collective-Intelligences/judgement-soul`.
- `../organon-mettle/packages/judgement-soul/src/index.ts` already implements `observe`, `applySelection`, `compileEnquiry`, four directions and a bounded policy definition. It imports direction/depth types from experience contracts, coupling policy to presentation contracts.
- Mettle's `apps/runtime-api/src/soul/service.ts` calls those functions, the runtime and Composer. `soul/store.ts` persists owner/app-scoped sessions and events with PostgreSQL RLS, expiry, revision checking and idempotency. These remain runtime responsibilities.
- `packages/runtime/src/index.ts` owns the LangGraph capability registry, trusted actor/tenant/app/run context, grants, approval gates, cancellation and execution bounds. Its registered reference capabilities use fixed synthetic responses; research returns unavailable.
- `packages/experience-composer/src/index.ts` owns approved component selection and the experience document. `packages/experience-contracts/src/soul.ts` owns the existing versioned browser document/event validators. `packages/runtime-client` owns authenticated same-origin REST requests. None move into Soul.
- Provider routing, encrypted personal credentials and learning SSE are in `apps/runtime-api/src/learning` and `src/providers`. Soul requires no model SDK, key, network, database, server or environment file.
- `../organon-platform/packages/experience-player/src/SoulExperience.vue` and `SoulRenderer.vue` render the demonstration. Platform already has component and real-account browser tests. Mettle's `test/soul.test.ts` covers policy/orchestration/composition and malicious actions; database tests cover tenant/owner isolation.

## Inputs reviewed

- `../organon-platform/docs/architecture/Judgement-Soul-Codex-Implementation-Brief.md`, v0.2.
- Its companion `Layer-1-Judgement-Soul-Experience-Codex-Brief.md` and existing integration assessment.
- `/home/aboynejames/Downloads/Organon_Layer_2_Collective_Intelligence_Runtime_Specification.md`, v0.1, dated 16 November 2026 in the actual file.
- Mettle's root `AGENTS.md`, engineering quality mandate, package manifests, API service, store, runtime, Composer and existing tests.

The documents describe a wider target. This extraction implements a bounded policy module; it does not activate every proposed capability.

## Decision and precise changes

1. Make this repository canonical for `@organon/judgement-soul`. Keep the existing function names, state shape, routes and definition version `0.1.0`; split source by responsibility.
2. Compile TypeScript to ESM JavaScript plus declarations in `dist/`. Test the built exports with Node's built-in test runner. Permit private local installation/packing, with no automatic registry publication.
3. Move the two direction/depth schemas here, exposed through `@organon/judgement-soul/contracts`. Mettle re-exports them through its existing experience contracts. This reverses the existing dependency mismatch without creating competing schema definitions. The contracts entry has no runtime, model or Node-specific imports.
4. Replace the embedded Mettle package with sibling `link:` dependencies in its root, API, runtime, Composer and experience-contracts manifests. Update lockfile, boundary regression check, setup documentation and pinned-checkout CI recipes. Browser HTTP schemas and routes stay unchanged.
5. Add strict state/action/plan validation, deterministic communication intention and a minimal versioned decision trace. Trace output excludes narratives, topic inputs and inferred diagnoses; the host controls persistence and consent.
6. Keep Composer and all Layer 1 code in place. Run the new module's tests, packed-install smoke test, Mettle type/unit/integration checks and Platform type/unit/build checks. Record actual results separately.

### Measured packaging correction

The first uncached Platform build included both the existing workspace's Zod and Soul's independently installed Zod. Care Studio JavaScript grew from the previously cached 308.78 KB to 393.76 KB (272 transformed modules). Add the same pinned Zod version as a Platform root development dependency and configure Vite `resolve.dedupe: ['zod']` in the four existing app configs. This makes linked browser contracts resolve one validator implementation. It does not move Soul execution into the browser or change UI components. Measure the fresh build again; do not use an old Turbo cache as evidence for an external dependency change.

## Risks and deferred work

- Local linked consumers require this repository to be installed and built first. Hosted consumers must pin its reviewed commit; uncommitted local changes cannot be reproduced on GitHub.
- Safety keyword matching is a small conservative guard, not clinical triage. It must not be represented as a validated crisis detector. A stopped enquiry executes nothing; an urgent signal requires human support and no autonomous outreach.
- Existing state is compatible, but malformed persisted states now fail validation. No schema migration or account/database reset is required.
- Supplement comparison, specialist retrieval, source lineage, substantive evidence grading, feedback learning, modality rendering and durable personal/shared memory remain future work. Reference capability output is not reviewed evidence.
- Package tests cannot establish authentication or tenancy. Those boundaries remain covered by Mettle's API/database tests; UI accessibility remains a Layer 1 responsibility.
