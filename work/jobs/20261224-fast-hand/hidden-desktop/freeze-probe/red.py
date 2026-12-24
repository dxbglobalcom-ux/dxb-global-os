"""red.py TOOL W H HZ FULL_EVERY SECONDS REOPEN  -> exit 1 and RED when the consumer's process freezes, 0 when it lives."""
import glob, json, os, select, signal, socket, subprocess, sys, time
tool, w, h, hz, every, seconds, reopen = sys.argv[1:8]
producer = subprocess.Popen([os.environ.get("FH_PRODUCER", "/tmp/fh-freeze/probe/producer"), w, h, hz, every], stdout=subprocess.PIPE, stderr=open("/tmp/producer.log", "w"), text=True, env={k: v for k, v in os.environ.items() if k != "LD_PRELOAD"})
node = producer.stdout.readline().strip()
run = subprocess.Popen([sys.executable, "-B", "/tmp/fh-freeze/probe/consumer.py", tool, node, w, h, seconds, reopen], stdout=subprocess.PIPE, stderr=open("/tmp/consumer.log", "w"))
last, began = {}, time.monotonic()
def threads():
    for t in sorted(glob.glob(f"/proc/{run.pid}/task/*"), key=lambda p: int(p.rsplit("/", 1)[1])):
        yield os.path.basename(t), open(t + "/comm").read().strip(), open(t + "/wchan").read().strip()
healthy = None
while True:
    if not select.select([run.stdout], [], [], 8 if not last else 3)[0]:
        break
    line = run.stdout.readline()
    if not line: break
    last = json.loads(line)
    if healthy is None and last.get("s", 0) > 0.8: healthy = list(threads())
if last.get("end") or (select.select([run.stdout], [], [], 0)[0] and not run.stdout.peek(1)):
    try: run.wait(10)
    except subprocess.TimeoutExpired: print("did not exit after its end")
if run.poll() is not None:
    print("GREEN" if run.returncode == 0 else f"BROKEN {run.returncode}", last); print(open("/tmp/producer.log").read()[-160:].strip())
    if run.returncode: print(open("/tmp/consumer.log").read()[-1500:])
    producer.kill(); sys.exit(0 if run.returncode == 0 else 2)
socket.socket(socket.AF_UNIX).connect("/tmp/door"); time.sleep(0.3)      # what `fasthand.py stop` did
print(f"RED after {time.monotonic() - began - 3:.1f} s: the process stands still", last)
print("healthy:", "; ".join(f"{n}={c}" for _, n, c in healthy or []))
for row in threads(): print("  ", *row)
run.send_signal(signal.SIGUSR1); time.sleep(0.5)
print("--- python"); print(open("/tmp/stacks").read()[:int(os.environ.get("FH_CAP", 1800))])
if "gdb" in os.environ.get("FH_FREEZE_EXTRA", ""):
    out = subprocess.run(["gdb", "-nx", "-batch", "-ex", "set debuginfod enabled off", "-ex", "thread apply all bt 22", "-p", str(run.pid)], capture_output=True, text=True).stdout
    open("/tmp/fh-freeze/probe/native.txt", "w").write(out); print("--- native stacks in probe/native.txt", len(out))
run.kill(); producer.kill(); sys.exit(1)
