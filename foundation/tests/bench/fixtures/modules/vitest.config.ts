import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The run of one module by itself (fixtures/a-module-run-by-itself.ts): the root is foundation/tests, so the packages
// resolve as they do for the battery, and only the modules beside this file are taken. The battery's own run never
// loads this file — its config is foundation/tests/vitest.config.ts, which takes `*.test.ts` alone.
export default defineConfig({
  root: fileURLToPath(new URL("../../../", import.meta.url)),
  // Given inline, as the battery's config gives it: no PostCSS configuration above is searched for and loaded.
  css: { postcss: { plugins: [] } },
  test: {
    include: ["bench/fixtures/modules/*.module.ts"],
    fileParallelism: false,
  },
});
