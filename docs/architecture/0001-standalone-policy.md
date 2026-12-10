# ADR 0001: standalone in-process Soul policy

Accepted for this implementation, 29 November 2026.

## Purpose

Develop and test judgement policy independently while preserving the current Layer 1 → Mettle → Soul → runtime → Composer journey.

## Alternatives

Keeping policy embedded in Mettle is simpler operationally but does not meet the requested independent repository boundary. A separate Soul HTTP service adds identity, network and deployment complexity without a requirement. A second agent framework would duplicate Mettle's existing bounded executor.

## Decision

Extract the existing deterministic functions into `@organon/judgement-soul`, a Node.js ESM library compiled from TypeScript. It depends only on Zod at runtime. Mettle invokes the module in process. Compiler output is a typed proposal; Mettle remains the permission and execution authority.

Soul owns its direction/depth schemas. A contracts-only subpath permits Mettle's existing browser schemas to re-export them without importing policy implementation. Full experience document/event definitions remain in Mettle. This resolves the former Soul → experience-contracts dependency without duplicating UI schemas.

Use Node's test runner and the existing TypeScript version; no additional orchestrator or test framework. Keep the existing AGPL licence and mark the package private until distribution is deliberately agreed. Keep the existing policy identity/version and state shape for this unpublished reference; a published behavioural change must receive its own version.

## Consequences and rollback

Local Mettle installs require a sibling checkout with built `dist/`. Hosted consumers pin the Soul repository's exact reviewed commit and build it before installing Mettle. The standalone workflow needs no sibling repositories. Publishing a registry artifact can later replace local links without changing imports.

The pre-extraction Mettle tag `v0.1.0-alpha.1` identifies its earlier embedded implementation. Rollback requires the matching Platform revision and private runtime infrastructure/configuration; a source tag alone is not a database or credential backup. This change does not migrate database rows, alter account configuration, or edit that tag.
