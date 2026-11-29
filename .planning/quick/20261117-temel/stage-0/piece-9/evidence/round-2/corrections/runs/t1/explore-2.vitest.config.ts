import { defineConfig } from "vitest/config";

// The exploration of T1, the corrections (evidence, not a locked test): run from the repository's root through
// bench-run.sh new — pnpm -s exec vitest run --config <this directory>/explore-2.vitest.config.ts
export default defineConfig({
  root: "/home/dxb/DxB Global OS",
  css: { postcss: { plugins: [] } },
  test: {
    include: [".planning/quick/20261117-temel/stage-0/piece-9/evidence/round-2/corrections/runs/t1/explore-2.test.ts"],
    fileParallelism: false,
  },
});
