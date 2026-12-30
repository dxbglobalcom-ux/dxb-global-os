"""One-off local measurement. No model or live session invocation."""
import collections
import concurrent.futures
import json
import os
from pathlib import Path
import re
import statistics
import subprocess
import sys
import time
import uuid

ROOT = Path(__file__).resolve().parents[3]
HOME = Path('/home/dxb')
SETTINGS = [HOME / '.claude/settings.json', ROOT / '.claude/settings.json', ROOT / '.claude/settings.local.json']
EVENTS = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'Stop']


def stats(rows):
    return [len(rows), *[round(fn(rows), 2) for fn in (min, statistics.median, max)]]


def live():
    # Aggregate only timings and lengths of hook outputs. Never return message bodies.
    path = next((HOME / '.claude/projects/-home-dxb-DxB-Global-OS').glob('903ab67c-*.jsonl'))
    durations = collections.defaultdict(list)
    turn_durations = []
    for line in path.open():
        if '"hook_success"' not in line and '"stop_hook_summary"' not in line and '"turn_duration"' not in line:
            continue
        row = json.loads(line)
        if not row.get('timestamp', '').startswith('2026-12-30T14:'):
            continue
        a = row.get('attachment', {})
        if a.get('type') == 'hook_success':
            durations[a['hookEvent']].append(a['durationMs'])
        if row.get('subtype') == 'stop_hook_summary':
            durations['StopSlowest'].append(max(item['durationMs'] for item in row['hookInfos']))
        if row.get('subtype') == 'turn_duration':
            turn_durations.append(row['durationMs'])
    print('Observed durations, ms', {k: stats(v) for k, v in durations.items()}, flush=True)
    print('Observed turns, ms', turn_durations, flush=True)


def isolated():
    # Fresh home, no live quota record, no network, private /tmp, read-only project.
    assert os.environ.get('HOME') == '/tmp/claude-test' and not os.access(ROOT, os.W_OK)
    Path.home().mkdir()
    ctx = Path('/tmp/runtime/claude-ctx')
    ctx.mkdir(parents=True, mode=0o700)
    (ctx / 'usage-scoped.asked').write_text(str(time.time()))
    commands = json.load(sys.stdin)
    sid = str(uuid.uuid4())
    event = {'session_id': sid, 'cwd': str(ROOT), 'prompt_id': str(uuid.uuid4()),
             'prompt': 'Show the working directory.', 'tool_name': 'Bash',
             'tool_input': {'command': 'pwd'}, 'tool_response': {'stdout': str(ROOT)},
             'last_assistant_message': '**High.** Muhittin Bey, ' + str(ROOT)}
    (ctx / (sid + '.json')).write_text(json.dumps({'used_pct': 10}))
    totals = collections.defaultdict(list)
    out = collections.defaultdict(list)
    clock = time.perf_counter
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        def batched(name):
            payload = json.dumps(dict(event, hook_event_name=name)).encode()
            t = clock()
            calls = [pool.submit(subprocess.run, command, input=payload, capture_output=True,
                                 timeout=5, check=True) for command in commands[name]]
            results = [job.result() for job in calls]
            totals[name].append((clock() - t) * 1000)
            if any(r.stderr for r in results):
                raise RuntimeError('Unexpected hook diagnostics: ' + name)
            out[name].append(sum(len(r.stdout) for r in results))

        def turn(n, hooks):
            t = clock()
            if hooks:
                batched('UserPromptSubmit')
            for _ in range(n):
                if hooks:
                    batched('PreToolUse')
                subprocess.run(['bash', '-c', 'pwd'], capture_output=True, check=True)
                if hooks:
                    batched('PostToolUse')
            if hooks:
                batched('Stop')
            return 1000 * (clock() - t)

        for _ in range(5):
            batched('SessionStart')
        for n in (0, 1, 10):
            delta = []
            for i in range(9):
                pair = {h: turn(n, h) for h in (i % 2 == 0, i % 2 != 0)}
                delta.append(pair[True] - pair[False])
            print('Paired hook overhead, Bash count', n, stats(delta), flush=True)
    print('Event groups, ms', {e: stats(v) for e, v in totals.items()})
    print('Output per event, bytes', {e: stats(v) for e, v in out.items()})


def run():
    live()
    commands = collections.defaultdict(list)
    for path in SETTINGS:
        if not path.exists():
            continue
        for name, groups in json.loads(path.read_text()).get('hooks', {}).items():
            if name not in EVENTS:
                continue
            for group in groups:
                if not re.search(group.get('matcher', ''), 'Bash'):
                    continue
                for hook in group['hooks']:
                    if hook['type'] != 'command' or hook.get('async'):
                        raise RuntimeError('Hook settings changed')
                    commands[name].append(['bash', '-c', hook['command']])
    print('Commands by event', {e: len(v) for e, v in commands.items()}, flush=True)
    assert [len(commands[e]) for e in EVENTS] == [1, 4, 3, 1, 3]
    hooks = str(HOME / '.claude/hooks')
    cmd = ['bwrap', '--ro-bind', '/', '/', '--tmpfs', '/home',
           '--ro-bind', str(ROOT), str(ROOT), '--ro-bind', hooks, hooks,
           '--tmpfs', '/run', '--tmpfs', '/tmp', '--dev', '/dev', '--proc', '/proc',
           '--unshare-net', '--unshare-pid', '--die-with-parent', '--chdir', str(ROOT),
           '--clearenv', '--setenv', 'HOME', '/tmp/claude-test', '--setenv', 'PATH', '/usr/bin:/bin',
           '--setenv', 'LANG', 'C.UTF-8', '--setenv', 'XDG_RUNTIME_DIR', '/tmp/runtime',
           '--setenv', 'PYTHONDONTWRITEBYTECODE', '1', '--setenv', 'CLAUDE_PROJECT_DIR', str(ROOT),
           '--', 'python3', '-B', str(Path(__file__).resolve()), '--inside']
    subprocess.run(cmd, check=True, input=json.dumps(commands).encode())


if __name__ == '__main__':
    isolated() if sys.argv[1:] == ['--inside'] else run()
