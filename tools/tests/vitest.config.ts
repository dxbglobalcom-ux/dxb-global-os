import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The construction's own tools' tests: the git hooks' rulers, the research engine, the governance,
// backup and ops scripts, the board, the records ruler, the film tool and the recipe cupboard.
// No global set-up, no database, no package of the earlier build: these tests run on the tools'
// own files and on fakes. The root is the repository, as several of them read it from process.cwd().
export default defineConfig({
  root: fileURLToPath(new URL("../..", import.meta.url)),
  test: {
    include: ["tools/tests/**/*.test.ts"],
    // One file at a time, as under the root config they came from: they were measured that way.
    fileParallelism: false,
  },
});
