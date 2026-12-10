# Standalone Soul verification

29 November 2026. Local uncommitted working trees, Node v24.15.0, npm 12.2.0, pnpm 12.18.0. This is software compatibility evidence for the fictional reference flow, not clinical validation, evidence-quality validation or a published release.

## Observed checks

| Repository       | Command                                                                                                                                     | Result                                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| judgement-soul   | `npm ci --offline --no-audit --no-fund`                                                                                                     | Passed; fresh installation automatically builds compiled JavaScript and declarations                                                                       |
| judgement-soul   | `npm run typecheck`                                                                                                                         | Passed                                                                                                                                                     |
| judgement-soul   | `npm test`                                                                                                                                  | 25 passed; no skips. Includes packed tarball installation in an independent temporary consumer, actual JavaScript invocation and declaration type checking |
| organon-mettle   | `pnpm install --offline --frozen-lockfile`                                                                                                  | Passed with standalone Soul linked                                                                                                                         |
| organon-mettle   | `pnpm typecheck`                                                                                                                            | Passed across remaining workspace packages, API and tests                                                                                                  |
| organon-mettle   | `pnpm test`                                                                                                                                 | 43 passed, 18 database tests skipped by default                                                                                                            |
| organon-mettle   | `pnpm test:integration`                                                                                                                     | All 18 database tests passed separately, no skips; actual local PostgreSQL/API, synthetic actors                                                           |
| organon-mettle   | `pnpm test:https`                                                                                                                           | 2 passed; actual CA/hostname verification, REST/SSE forwarding and exact identity redirect configuration                                                   |
| organon-platform | `pnpm exec turbo run typecheck build --filter='./apps/*' --concurrency=1 --force`                                                           | All 8 tasks passed across four apps, zero cache hits                                                                                                       |
| organon-platform | `pnpm test:unit`                                                                                                                            | 61 passed in 12 files; final repeat after dependency deduplication passed                                                                                  |
| organon-platform | `ORGANON_TEST_ORIGIN=https://organon.localhost:4443 pnpm exec playwright test --config=playwright.accounts.config.ts --grep 'Soul follows'` | 1 passed after extraction; final repeat after deduplication also passed in 34.5 seconds                                                                    |
| Workflow files   | PyYAML parse                                                                                                                                | Soul and Mettle quality workflows, Platform E2E/release-build workflows parsed successfully; no hosted execution                                           |

The HTTPS browser journey uses local Keycloak, Mailpit, mandatory 2FA, runtime API and PostgreSQL. It exercises all four directions and verifies distinct capabilities, keyboard selection, phone width, own words, change direction, stop, reload and deletion. It checks Secure/HttpOnly/SameSite session cookies. The existing test context's local certificate exception is limited to browser automation; the separate Node TLS test verifies the CA and hostname. No browser trust settings were changed.

## Defects found and corrected

- The initial packaging smoke test assumed npm 11's array JSON output. Installed npm 12 returns an object keyed by package name. The test now accepts both and verifies the actual packed artifact.
- An earlier urgent signal could be cleared by a later free-text edit in the embedded implementation. The new selection function preserves the signal, and compilation independently checks explicit input. Regression tests cover both cases. This is a narrow keyword guard with documented false-positive/negative limits.
- Turbo reused old app results while the sibling package changed. Verification was repeated with `--force`, with zero cache hits. The linked-dependency workflow is documented.
- Separate Soul/Mettle installs initially bundled two Zod copies. Pinning Zod at the Platform root and using Vite deduplication reduced Care Studio JavaScript from 393.76 KB / 120.78 KB gzip / 272 modules to 310.97 KB / 96.29 KB gzip / 177 modules. The historical cached baseline was 308.78 KB; the extracted validators add about 2.19 KB to that source baseline.

## Security and distribution checks

- Source/test/manifest scan: 13 files, zero OpenAI-key or private-key-header pattern findings. This narrow check is not a complete security audit.
- Git ignore checks passed for `.env.local`, `.nev.local`, secrets/private directories, PEM/key files, dependencies and generated `dist`.
- The packed artifact allowlist contains only built JS/declarations, package metadata, README and licence. It installs and executes without sibling repositories or model credentials.
- Browser-boundary regression tests allow only `@organon/judgement-soul/contracts`; policy engine and other server/framework imports remain forbidden.
- New Mettle regression test confirms experience contracts re-export the identical standalone direction/depth validator objects.

## Remaining gates

No model request, production deployment, package publication, Git commit or push was performed. Hosted CI needs a committed Soul revision and consumer `ORGANON_SOUL_REPOSITORY` / full-SHA `ORGANON_SOUL_REF` variables, plus a read token if required for private access. These variables have not been configured by this work.

Only the focused Soul browser journey was rerun; the complete app/account browser suites were not rerun for this extraction. Earlier results remain historical evidence. Human review of the experience, acknowledgement, accessibility and clear synthetic/evidence-unavailable labelling is still needed. Use Mettle's `docs/engineering/human-testing.md`.

Source-lineage judgement, learned assessment/response selection, approved evidence retrieval, durable learning memory and consented cross-domain learning remain unimplemented. Mettle reference capabilities return fixed synthetic text and research unavailable. Trace creation returns metadata only; this extraction does not activate storage of the new trace envelope or adoption of the additive intent envelope by Composer.
