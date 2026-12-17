// The cost of each form to the child's first line: spawn() call to the first byte of the child's stdout, 20 runs each, interleaved.
import { spawn, execFileSync } from "node:child_process";
const node = process.execPath, js = "/tmp/p33-2IpQ/m4/child.mjs";
const forms = {
  plain: () => [node, [js]],
  direct: () => ["/usr/bin/setpriv", ["--pdeathsig", "KILL", "--", node, js]],
  scope: (u) => ["/usr/bin/systemd-run", ["--user", "--scope", "--quiet", "--collect", "--unit", u, "--", "/usr/bin/setpriv", "--pdeathsig", "KILL", "--", node, js]],
};
const res = { plain: [], direct: [], scope: [] };
for (let i = 0; i < 20; i++) for (const f of Object.keys(forms)) {
  const [cmd, args] = forms[f](`p33-cost-${process.pid}-${i}`);
  const t = performance.now();
  const c = spawn(cmd, args, { stdio: ["ignore", "pipe", "ignore"] });
  await new Promise((r) => c.stdout.once("data", r));
  res[f].push(performance.now() - t);
  c.kill("SIGKILL");
  await new Promise((r) => c.once("exit", r));
}
for (const [f, v] of Object.entries(res)) { v.sort((a, b) => a - b); console.log(`${f}: min ${v[0].toFixed(1)} median ${v[10].toFixed(1)} p90 ${v[17].toFixed(1)} max ${v[19].toFixed(1)} ms (n=20)`); }
