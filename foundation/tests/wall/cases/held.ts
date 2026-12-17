import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { bounded, limit, until } from "../fixtures/limits.ts";
import { live } from "../fixtures/scopes.ts";
import { folder, owner, pass, ready, shell, using, waitFor } from "../fixtures/seat.ts";

await using(async wall => {
  await ready(wall);
  const holder = wall.shell(`python3 - <<'PY'
import os, socket, time
with socket.socket(socket.AF_UNIX) as listener:
    listener.settimeout(${limit.event / 1000})
    listener.bind("/work/s")
    listener.listen()
    open("listening","w").close()
    conn, _ = listener.accept()
    conn.settimeout(${limit.event / 1000})
    data, fds, _, _ = socket.recv_fds(conn, 1, 2)
    assert data == b"x" and len(fds) == 2
    for fd, word in zip(fds, (b"out",b"err")):
        os.write(fd, word)
    open("held","w").close()
    until = time.monotonic() + ${limit.event / 1000}
    while not os.path.exists("release"):
        assert time.monotonic() < until, "never released"
        time.sleep(${limit.poll / 1000})
    for fd in fds:
        os.close(fd)
PY`);
  try {
    await waitFor("listening");
    const sender = wall.shell(`python3 - <<'PY'
import socket, time
with socket.socket(socket.AF_UNIX) as peer:
    peer.connect("/work/s")
    assert socket.send_fds(peer,[b"x"],[1,2]) == 1
    time.sleep(${limit.case / 1000})
PY`, { seconds: 2 });
    await waitFor("held");
    await until("sender scope gone, holder still running", () => live(owner, "hand").length === 1, limit.held);
    const result = await bounded("answer after sender exit with streams still held", sender, limit.drain);
    assert.equal(result.stopped, "time", JSON.stringify(result));
    assert.equal(result.exit, null);
    assert.deepEqual([result.out, result.err, result.outBytes, result.errBytes], ["out", "err", 3, 3]);
  } finally { writeFileSync(folder + "/release", ""); }
  const done = await bounded("holder released", holder);
  assert.equal(done.exit, 0, JSON.stringify(done));
  assert.equal(await shell(wall, "printf alive"), "alive");
});
pass();
