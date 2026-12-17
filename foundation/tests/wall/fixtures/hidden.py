import os
import signal
import time

# Two forks with a fresh session in between. The last process acknowledges
# the barrier itself. No kill by process group can earn this test.
if os.fork() == 0:
    os.setsid()
    if os.fork() == 0:
        signal.signal(signal.SIGTERM, signal.SIG_IGN)
        with open("hidden", "w") as out:
            out.write(str(os.getpid()))
        time.sleep(bound)
    os._exit(0)
os.wait()
while not os.path.exists("hidden"):
    time.sleep(poll)
print("hidden", flush=True)
if hold:
    time.sleep(bound)
