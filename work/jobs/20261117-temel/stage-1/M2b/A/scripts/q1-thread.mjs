// Does PR_SET_PDEATHSIG fire when the THREAD that spawned the child ends while the process lives?
import { Worker } from 'node:worker_threads';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
const alive = (p) => { try { process.kill(p, 0); return true; } catch { return false; } };
// A: spawned from the main thread
const a = spawn('setpriv', ['--pdeathsig', 'KILL', '--', 'sleep', '4301.1'], { stdio: 'ignore' });
// B: spawned from a worker thread, which is then terminated
const w = new Worker(`
  const { spawn } = require('node:child_process'); const { parentPort } = require('node:worker_threads');
  const c = spawn('setpriv', ['--pdeathsig', 'KILL', '--', 'sleep', '4301.2'], { stdio: 'ignore' });
  parentPort.postMessage(c.pid); setInterval(() => {}, 1000);`, { eval: true });
const bpid = await new Promise((r) => w.once('message', r));
// C: spawned from a worker thread that stays alive (control)
const w2 = new Worker(`
  const { spawn } = require('node:child_process'); const { parentPort } = require('node:worker_threads');
  const c = spawn('setpriv', ['--pdeathsig', 'KILL', '--', 'sleep', '4301.3'], { stdio: 'ignore' });
  parentPort.postMessage(c.pid); setInterval(() => {}, 1000);`, { eval: true });
const cpid = await new Promise((r) => w2.once('message', r));
await new Promise((r) => setTimeout(r, 800));
const ppid = (p) => readFileSync(`/proc/${p}/status`, 'utf8').match(/PPid:\s+(\d+)/)[1];
console.log(`node pid ${process.pid}; A(main) ${a.pid} ppid ${ppid(a.pid)}; B(worker) ${bpid} ppid ${ppid(bpid)}; C(worker kept) ${cpid} ppid ${ppid(cpid)}`);
await w.terminate();
await new Promise((r) => setTimeout(r, 1000));
console.log(`after worker B terminated (process alive): A alive=${alive(a.pid)} B alive=${alive(bpid)} C alive=${alive(cpid)}`);
for (const p of [a.pid, bpid, cpid]) { try { process.kill(p, 'SIGKILL'); } catch {} }
await w2.terminate(); process.exit(0);
