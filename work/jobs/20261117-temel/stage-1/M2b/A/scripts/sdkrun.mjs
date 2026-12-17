// Live seat runner for M2b-A. argv[2] = config JSON file. Every SDK message goes to cfg.log (JSONL).
import { spawn } from 'node:child_process';
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
const { query } = await import('/home/dxb/DxB Global OS/node_modules/.pnpm/@anthropic-ai+claude-agent-sdk@0.3.337_@anthropic-ai+sdk@1.17.0_zod@4.6.7__@modelcontex_620dccc33c72edbe18eacff0a72c66b7/node_modules/@anthropic-ai/claude-agent-sdk/sdk.mjs');
const cfg = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const B = '/home/dxb/DxB Global OS/node_modules/.pnpm/@anthropic-ai+claude-agent-sdk-linux-x64@0.3.337/node_modules/@anthropic-ai/claude-agent-sdk-linux-x64/claude';
const log = (o) => appendFileSync(cfg.log, JSON.stringify(o) + '\n');
writeFileSync(cfg.log, '');
log({ runner: process.pid, start: new Date().toISOString() });
const spawnHook = (o) => {
  let cmd = o.command, args = o.args;
  if (cfg.spawn === 'pdeath') { args = ['--pdeathsig', 'KILL', '--', cmd, ...args]; cmd = 'setpriv'; }
  if (cfg.spawn === 'scope-bind') { const u = process.env.RUNNER_UNIT;
    args = ['--user', '--scope', '--quiet', `--unit=m2bA-seat-${cfg.tag}`, `--property=BindsTo=${u}`, `--property=After=${u}`, '--property=KillSignal=SIGKILL', '--', 'env', '-u', 'XDG_RUNTIME_DIR', cmd, ...args]; cmd = 'systemd-run'; o = { ...o, env: { ...o.env, XDG_RUNTIME_DIR: '/run/user/1000' } }; }
  if (cfg.spawn === 'wrap') { args = [...cfg.wrapArgs, cmd, ...args]; cmd = cfg.wrapCmd; }
  const c = spawn(cmd, args, { cwd: o.cwd, env: o.env, stdio: ['pipe', 'pipe', 'pipe'], signal: o.signal });
  c.stderr.on('data', (d) => appendFileSync(cfg.log + '.stderr', d));
  log({ spawned: c.pid, cmd, argsHead: args.slice(0, 12) });
  return c;
};
const opts = {
  cwd: cfg.cwd, model: 'claude-haiku-5-5', settingSources: [], strictMcpConfig: true, persistSession: false,
  maxTurns: cfg.maxTurns ?? 4, pathToClaudeCodeExecutable: B,
  env: { HOME: '/home/dxb', PATH: '/usr/bin:/bin', CLAUDE_CODE_MAX_RETRIES: '2', ...(cfg.env || {}) },
  stderr: (d) => appendFileSync(cfg.log + '.stderr', d),
};
for (const k of ['tools', 'allowedTools', 'disallowedTools', 'sandbox', 'settings', 'permissionMode', 'additionalDirectories', 'allowDangerouslySkipPermissions', 'agents']) if (cfg[k] !== undefined) opts[k] = cfg[k];
if (cfg.spawn && cfg.spawn !== 'default') opts.spawnClaudeCodeProcess = spawnHook;
if (cfg.canUseTool) opts.canUseTool = async (name, input) => { log({ canUseTool: name, input }); return cfg.canUseTool === 'allow' ? { behavior: 'allow', updatedInput: input } : { behavior: 'deny', message: 'denied by the runner' }; };
if (cfg.die === 'throw') process.on('SIGUSR2', () => setTimeout(() => { throw new Error('runner crashes on purpose'); }, 0));
try { for await (const m of query({ prompt: cfg.prompt, options: opts })) log(m); }
catch (e) { log({ error: String(e) }); }
log({ end: new Date().toISOString() });
