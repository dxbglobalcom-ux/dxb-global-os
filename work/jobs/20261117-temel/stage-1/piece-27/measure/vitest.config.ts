import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL("../../../../../../", import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: [
      { find: /^@dxb-foundation\/(.*)$/, replacement: root + "foundation/$1" },
      { find: /^pg$/, replacement: root + "foundation/tests/node_modules/pg" },
    ],
  },
  test: { include: ["*.test.ts"], fileParallelism: false },
});
