"""One-off paired CLI benchmark. Consumes included Max quota. No real user requests."""
from pathlib import Path
import datetime
import hashlib
import json
import os
import statistics
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[3]
HOME = Path.home()
CLI = HOME / '.local/bin/claude'
MODEL = 'claude-opus-5-6'
LEVEL = 'high'
SYSTEM = 'You are a non-interactive internal arithmetic benchmark worker. No tools or actions are available.'
TASK = 'Internal arithmetic fixture. Return exactly the decimal integer equal to 19 + 23. No other text.'
ENV = dict(HOME=str(HOME), USER=HOME.name, PATH='/usr/local/bin:/usr/bin:/bin', LANG='C.UTF-8',
           CLAUDE_CODE_DISABLE_AUTO_MEMORY='1', DISABLE_AUTOUPDATER='1')


def preflight(cwd):
    status = json.loads(subprocess.check_output([CLI, 'auth', 'status'], cwd=cwd, env=ENV))
    if not (status.get('loggedIn') and status.get('authMethod') == 'claude.ai' and
            status.get('subscriptionType') == 'max' and status.get('apiProvider') == 'firstParty'):
        raise RuntimeError('No verified Max login')
    rates = json.loads(Path(f'/run/user/{os.getuid()}/claude-ctx/rate-limits.json').read_text())
    age = time.time() - datetime.datetime.fromisoformat(rates['written_at']).timestamp()
    if not 0 <= age < 1800 or any(rates[k]['used_percentage'] > 70 for k in ('five_hour','seven_day')):
        raise RuntimeError('No recent sufficient included quota reading')
    receipt = HOME/'.local/share/dxb/b43-nolib-1230/afternoon/review-1515/evidence/engineer5.receipt.json'
    if time.time() - receipt.stat().st_mtime > 3600 or json.loads(receipt.read_text()).get('overage') != 'rejected':
        raise RuntimeError('No recent overage rejection evidence')


def test(cwd, extra):
    args = [CLI, '-p', '--model', MODEL, '--effort', LEVEL, '--safe-mode', '--disable-slash-commands',
            '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}', '--tools', '',
            '--permission-mode', 'dontAsk', '--no-session-persistence', '--system-prompt', SYSTEM + extra,
            '--output-format', 'stream-json', '--verbose', '--include-partial-messages']
    first = None
    rates, models = [], set()
    result = init = None
    start = time.perf_counter()
    with subprocess.Popen(args, cwd=cwd, env=ENV, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL, text=True) as proc:
        proc.stdin.write(TASK + '\n')
        proc.stdin.close()
        for line in proc.stdout:
            dt = time.perf_counter() - start
            row = json.loads(line)
            if row.get('subtype') == 'init':
                init = row
            if row.get('type') == 'rate_limit_event' and row['rate_limit_info'].get('unifiedWindows'):
                rates.append(row['rate_limit_info'])
            if row.get('type') == 'assistant':
                models.add(row['message'].get('model'))
            if row.get('type') == 'stream_event':
                block = row['event'].get('delta', {})
                if block.get('type') == 'text_delta' and block.get('text') and first is None:
                    first = dt
            if row.get('type') == 'result':
                result = row
        rc = proc.wait()
    end = time.perf_counter() - start
    if rc or not result or result.get('is_error'):
        raise RuntimeError(f'No valid completion, exit {rc}, init {bool(init)}')
    if not init or init.get('tools') or init.get('mcp_servers') or models != {MODEL}:
        raise RuntimeError('Unexpected tool or model configuration')
    if not rates or any(r.get('overageStatus') != 'rejected' or
                        any(w.get('utilization', 1) > 0.8 for w in r['unifiedWindows'].values()) for r in rates):
        raise RuntimeError('No confirmed rejection of overage or insufficient quota')
    if result.get('result', '').strip() != '42' or first is None:
        raise RuntimeError('Response format or first text event differs')
    usage = result['usage']
    inputs = sum(usage.get(k, 0) for k in ['input_tokens','cache_creation_input_tokens','cache_read_input_tokens'])
    return {'first':round(first, 3), 'exit':round(end, 3), 'input':inputs,
            'cached':usage.get('cache_read_input_tokens',0), 'output':usage.get('output_tokens',0),
            'overage':'rejected'}


def main():
    if sys.argv[1:] != ['--run-six']:
        raise SystemExit('Explicit --run-six required. Consumes included Claude Max usage.')
    # Compare one fixed reviewed snapshot only, with the personal form of address removed.
    import re
    core = re.sub(r'“[A-Za-z]+ Bey” or “CEO Bey”', '“CEO Bey” or “CEO Bey”',
                  (ROOT/'.claude/CLAUDE.md').read_text())
    digest = hashlib.sha256(core.encode()).hexdigest()
    if digest != '86281c508886ce99698a08077ed3f47609202142cd7d16da73e63713f3275dad':
        raise RuntimeError('Project core changed. Recheck the intended scope before a new measurement.')
    with tempfile.TemporaryDirectory(prefix='dxb-claude-time-') as cwd:
        preflight(cwd)
        print('Opus 5.6, High requested, extra bytes',len(core.encode()),flush=True)
        trials = []
        for n in range(3):
            pair = {}
            for variant in (['base','core'] if n%2==0 else ['core','base']):
                pair[variant] = test(cwd, '\n\n'+core if variant=='core' else '')
                print(n+1,variant,pair[variant],flush=True)
            trials.append(pair)
        for k in ('first','exit'):
            print(k,'paired median delta (s)',round(statistics.median(t['core'][k]-t['base'][k] for t in trials),3))


if __name__ == '__main__':
    main()
