"""The tool's own ScreenEye (desktop.py from HEAD, or the copy in FH_TOOL) on a stream, beside a main
thread that lives in asyncio and a thread in accept(), as in a run. Prints a beat every 0.2 s."""
import asyncio, ctypes, faulthandler, json, os, signal, socket, sys, threading, time
tool, node, w, h, seconds, reopen = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
sys.path.insert(0, tool)
faulthandler.register(signal.SIGUSR1, file=open("/tmp/stacks", "w"), all_threads=True)
ctypes.CDLL(None).prctl(0x59616d61, ctypes.c_ulong(-1).value, 0, 0, 0)      # gdb may attach to us
import desktop
print("tool", desktop.__file__, file=sys.stderr)

class Op: width, height = w, h
Op.node = node
class Windows:
    now = ((None, "", ()), None, None, 0.0); known = threading.Event()
Windows.known.set()

door = socket.socket(socket.AF_UNIX); door.bind("/tmp/door"); door.listen()
def serve():
    while True:
        door.accept()[0].close()
threading.Thread(target=serve, name="fast-hand-contr", daemon=True).start()

async def main():
    eye = desktop.ScreenEye(Op, Windows, desktop.Sign())
    try:
        eye.wait()
        began, seen, last, opened = time.monotonic(), 0, None, 0
        again = began + reopen if reopen else None
        while time.monotonic() - began < seconds:
            await asyncio.sleep(0.02)
            now = time.monotonic()
            if (t := eye.look().t) != last:
                last, seen = t, seen + 1
            if again and now >= again:
                eye.restart(); opened += 1; again = now + reopen
            print(json.dumps({"s": round(now - began, 1), "pictures": seen, "opened": opened}), flush=True)
    finally:
        eye.close()
    print(json.dumps({"end": True, "pictures": seen, "opened": opened, "cpu_s": round(time.process_time(), 2)}), flush=True)
asyncio.run(main())
