import { it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    timeout: 60000,
  });
  assert.equal(
    result.status,
    0,
    result.error?.message ?? `${result.stdout}\n${result.stderr}`,
  );
  return result.stdout;
}

it("keeps runtime source free of IO, credentials and orchestrator dependencies", async () => {
  const entries = await readdir(join(root, "src"), { recursive: true, withFileTypes: true });
  for (const entry of entries.filter((item) => item.isFile())) {
    const source = await readFile(join(entry.parentPath, entry.name), "utf8");
    assert.doesNotMatch(
      source,
      /from\s+["'](?:node:|@organon\/|@langchain\/|openai|pg|fastify)/,
    );
    assert.doesNotMatch(source, /\b(?:fetch|eval)\s*\(|process\.env|API_KEY/);
  }
  const manifest = JSON.parse(
    await readFile(join(root, "package.json"), "utf8"),
  );
  assert.deepEqual(Object.keys(manifest.dependencies), ["zod"]);
  assert.equal(manifest.private, true);
});

it(
  "packs and installs a standalone JavaScript module with working type declarations",
  { timeout: 120000 },
  async () => {
    const temp = await mkdtemp(join(tmpdir(), "organon-soul-package-"));
    try {
      const output = JSON.parse(
        run(
          "npm",
          ["pack", "--ignore-scripts", "--json", "--pack-destination", temp],
          root,
        ),
      );
      // npm 11 returns an array; npm 12 keys the result by package name.
      const packed = Array.isArray(output)
        ? output[0]
        : output["@organon/judgement-soul"];
      assert.ok(packed.files.some((file) => file.path === "dist/index.js"));
      assert.ok(packed.files.some((file) => file.path === "dist/index.d.ts"));
      assert.ok(packed.files.some((file) => file.path === "dist/contracts.js"));
      assert.ok(packed.files.some((file) => file.path === "dist/emergence/index.js"));
      assert.ok(packed.files.some((file) => file.path === "dist/emergence/index.d.ts"));
      for (const file of packed.files) {
        assert.match(
          file.path,
          /^(?:dist\/(?:emergence\/)?[^/]+\.(?:js|d\.ts)|package\.json|README\.md|LICENSE)$/,
        );
      }
      await writeFile(
        join(temp, "package.json"),
        JSON.stringify({ private: true, type: "module" }),
      );
      run(
        "npm",
        [
          "install",
          "--offline",
          "--no-audit",
          "--no-fund",
          join(temp, packed.filename),
        ],
        temp,
      );
      await writeFile(
        join(temp, "consumer.mjs"),
        `
      import { observe, compileEnquiry, applySelection } from '@organon/judgement-soul';
      import { emergentFrameworkSchema, emergentJudgementSchema, soulDirectionSchema } from '@organon/judgement-soul/contracts';
      import { generateFramework, judgeFramework, runEmergence } from '@organon/judgement-soul/emergence';
      const plan = compileEnquiry(applySelection(observe('fictional'), 'select_direction', { choiceId: 'understand' }));
      if (plan.steps[0].capability !== 'knowledge.explain' || !soulDirectionSchema.safeParse('understand').success) process.exit(1);
      const framework = await generateFramework({ purpose: 'Explore', enquiry: 'A fictional request' }, async () => ({
        schema: 'organon.emergent-framework/v1', sections: [{ id: 'one', title: 'A new direction', summary: 'A fictional summary' }], relationships: [],
      }));
      if (!emergentFrameworkSchema.safeParse(framework).success) process.exit(1);
      const judgement = await judgeFramework({ purpose: 'Explore', enquiry: 'A fictional request', framework }, async () => ({
        schema: 'organon.emergent-judgement/v1', reply: 'A reply', pathways: [],
      }));
      if (!emergentJudgementSchema.safeParse(judgement).success) process.exit(1);
      const result = await runEmergence({ purpose: 'Explore', enquiry: 'A fictional request' }, {
        estimateMaxCostMicros: () => 0,
        invoke: async ({ stage }) => ({
          'generate-framework': framework,
          'judge-framework': judgement,
        })[stage] ?? { schema: 'organon.emergence-evaluation/v1', decision: 'accept', issues: [] },
      });
      if (result.status !== 'released' || result.trace.calls.length !== 4) process.exit(1);
    `,
      );
      run(process.execPath, ["consumer.mjs"], temp);
      await writeFile(
        join(temp, "consumer.ts"),
        `
      import { observe, compileEnquiry, type SoulState, type EnquiryPlan } from '@organon/judgement-soul';
      import { soulDirectionSchema, type SoulDirection, type EmergentFramework } from '@organon/judgement-soul/contracts';
      import { generateFramework, type FrameworkModel, type FrameworkRequest } from '@organon/judgement-soul/emergence';
      const state: SoulState = observe('fictional');
      const plan: EnquiryPlan = compileEnquiry(state);
      const direction: SoulDirection = soulDirectionSchema.parse('understand');
      void plan; void direction;
      const model: FrameworkModel = async () => ({});
      const request: FrameworkRequest = { purpose: 'Explore', enquiry: 'A fictional request' };
      const framework: Promise<EmergentFramework> = generateFramework(request, model);
      void framework;
      // @ts-expect-error unregistered directions are not permitted
      const invalid: SoulDirection = 'publish';
      void invalid;
    `,
      );
      run(
        process.execPath,
        [
          join(root, "node_modules/typescript/bin/tsc"),
          "--noEmit",
          "--strict",
          "--skipLibCheck",
          "--module",
          "NodeNext",
          "--target",
          "ES2022",
          "consumer.ts",
        ],
        temp,
      );
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  },
);
