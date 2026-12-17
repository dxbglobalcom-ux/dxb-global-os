import { Worker } from 'node:worker_threads';
import { readdirSync, readFileSync } from 'node:fs';
const tasks = () => new Set(readdirSync('/proc/self/task'));
const before = tasks();
const w = new Worker(`
  const { spawn } = require('node:child_process'); const { parentPort } = require('node:worker_threads');
  const fs = require('node:fs');
  const c = spawn('setpriv', ['--pdeathsig', 'KILL', '--', 'sleep', '4301.4'], { stdio: 'ignore' });
  parentPort.postMessage(c.pid); setInterval(() => {}, 1000);`, { eval: true });
const bpid = await new Promise((r) => w.once('message', r));
await new Promise((r) => setTimeout(r, 500));
const during = tasks(); const added = [...during].filter((t) => !before.has(t));
const names = added.map((t) => `${t}:${readFileSync(`/proc/self/task/${t}/comm`, 'utf8').trim()}`);
await w.terminate(); await new Promise((r) => setTimeout(r, 800));
const after = tasks();
console.log(`threads added by the worker: ${names.join(' ')}; still present after terminate: ${added.filter((t) => after.has(t)).join(' ') || 'none'}`);
let alive; try { alive = readFileSync(`/proc/${bpid}/status`,'utf8').match(/State:\s+(.*)/)[1]; } catch { alive = 'gone'; }
console.log(`child ${bpid} spawned in worker: state after worker terminated = ${alive}`);
try { process.kill(bpid, 'SIGKILL'); } catch {}
process.exit(0);
