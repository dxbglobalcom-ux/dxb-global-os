import { defineConfig } from "vitest/config";

// The break harness of T1 only (evidence, not a locked test): run from the repository's root through bench-run.sh green.
export default defineConfig({
  root: "/home/dxb/DxB Global OS",
  css: { postcss: { plugins: [] } },
  test: {
    include: [".planning/quick/20261117-temel/stage-0/piece-9/evidence/t1-runs/breaks.test.ts"],
    fileParallelism: false,
  },
});
