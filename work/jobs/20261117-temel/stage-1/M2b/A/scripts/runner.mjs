// stand-in runner. argv: mode tag pidfile death
// mode: plain | pdeath | pgroup | scope | scope-pdeath ; death: kill9 | term | throw (the test harness sends kill9/term)
import { spawn } from 'node:child_process';
import { writeFileSync, appendFileSync } from 'node:fs';
const [mode, tag, pidfile, death] = process.argv.slice(2);
const seat = '/tmp/m2b-A.NC59/bin/fakeseat.sh';
let cmd, args, opts = { stdio: 'ignore' };
switch (mode) {
  case 'plain': cmd = seat; args = [tag, pidfile]; break;
  case 'pdeath': cmd = 'setpriv'; args = ['--pdeathsig', 'KILL', '--', seat, tag, pidfile]; break;
  case 'pgroup': cmd = seat; args = [tag, pidfile]; opts.detached = true; break;
  case 'scope': cmd = 'systemd-run'; args = ['--user', '--scope', '--quiet', `--unit=m2bA-seat-${tag}`, seat, tag, pidfile]; break;
  case 'scope-pdeath': cmd = 'systemd-run'; args = ['--user', '--scope', '--quiet', `--unit=m2bA-seat-${tag}`, 'setpriv', '--pdeathsig', 'KILL', '--', seat, tag, pidfile]; break;
  case 'bindsto-t2': cmd = 'systemd-run'; args = ['--user', '--scope', '--quiet', `--unit=m2bA-seat-${tag}`, `--property=BindsTo=${process.env.RUNNER_UNIT}`, `--property=After=${process.env.RUNNER_UNIT}`, '--property=TimeoutStopSec=2', seat, tag, pidfile]; break;
  case 'bindsto-kill': cmd = 'systemd-run'; args = ['--user', '--scope', '--quiet', `--unit=m2bA-seat-${tag}`, `--property=BindsTo=${process.env.RUNNER_UNIT}`, `--property=After=${process.env.RUNNER_UNIT}`, '--property=KillSignal=SIGKILL', seat, tag, pidfile]; break;
  case 'bindsto': cmd = 'systemd-run'; args = ['--user', '--scope', '--quiet', `--unit=m2bA-seat-${tag}`, `--property=BindsTo=${process.env.RUNNER_UNIT}`, `--property=After=${process.env.RUNNER_UNIT}`, seat, tag, pidfile]; break;
}
const c = spawn(cmd, args, opts);
appendFileSync(pidfile, `runner ${process.pid}\nlaunched ${c.pid}\n`);
if (mode === 'pgroup') {
  const killGroup = () => { try { process.kill(-c.pid, 'SIGKILL'); } catch {} };
  process.on('exit', killGroup);
  process.on('SIGTERM', () => { killGroup(); process.exit(143); });
}
if (death === 'throw') setTimeout(() => { throw new Error('runner crashes on purpose'); }, 2500);
setInterval(() => {}, 1000);
