// The package's own starter, on the typecheck and on the battery's runner over two pure files, each three times:
// does any of them end leaving something of its group (§9.1 item 3 — `left-running` would be a false red)?
import { startClosed } from "@dxb-foundation/bench-command";
const R = "/home/dxb/DxB Global OS";
const start = startClosed(R);
const runs: [string, string[]][] = [
  ["typecheck", [`${R}/node_modules/typescript/bin/tsc`, "-p", "foundation/tsconfig.json"]],
  ["battery (two pure files)", [`${R}/foundation/tests/node_modules/vitest/vitest.mjs`, "run", "--config", "foundation/tests/vitest.config.ts", "--allowOnly=false", "--retry=0", "--expect.requireAssertions", "foundation/tests/bench-command/the-look.test.ts", "foundation/tests/bench-command/the-witness.test.ts"]],
];
for (const [name, args] of runs) {
  for (let n = 1; n <= 3; n += 1) {
    const began = Date.now();
    try {
      const ran = await start({ file: process.execPath, args, timeoutMs: 120_000 });
      console.log(`${name} #${n}: exit=${ran.code} ${Date.now() - began} ms — ended, its group with it`);
    } catch (thrown) {
      console.log(`${name} #${n}: ${(thrown as Error).message} ${Date.now() - began} ms`);
    }
  }
}
