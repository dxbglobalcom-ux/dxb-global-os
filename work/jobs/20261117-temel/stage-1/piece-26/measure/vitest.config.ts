import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
const root = fileURLToPath(new URL("../../../../../../", import.meta.url));
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  css: { postcss: { plugins: [] } },
  resolve: { alias: [{ find: /^@dxb-foundation\/(.*)$/, replacement: root + "foundation/$1" }] },
  test: { include: [process.env.MEASURE_FILE ?? "a.test.ts"], fileParallelism: false },
});
