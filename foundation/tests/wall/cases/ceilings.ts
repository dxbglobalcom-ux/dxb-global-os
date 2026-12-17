import assert from "node:assert/strict";
import { pass, ready, shell, source, using, variant, waitFor } from "../fixtures/seat.ts";
import { bounded } from "../fixtures/limits.ts";

await using(async wall => {
  await ready(wall);
  if (variant === "entries" || variant === "space") {
    const fill = variant === "entries" ?
      "python3 -c 'for i in range(50001): open(str(i),\"w\").close()'" :
      "for i in {1..5}; do head -c 220M /dev/zero > file$i || exit 44; done; sleep 60";
    const running = wall.shell("touch watching; sleep 60");
    await waitFor("watching");
    const full = wall.shell(fill);
    const end = await bounded("disk over " + variant, wall.ended);
    assert.equal(end.by, "disk");
    assert.equal(end.said, variant === "entries" ? "entries" : "bytes", JSON.stringify(end));
    const result = await full;
    assert(result.stopped === "disk" || (variant === "entries" && result.exit === 0), JSON.stringify(result));
    assert.equal((await running).stopped, "disk");
    return;
  }
  if (variant === "tasks") {
    const tasks = Number(await shell(wall, "python3 - <<'PY'\n" + source("tasks.py") + "\nPY"));
    assert(tasks > 230 && tasks < 256, "children before EAGAIN: " + tasks);
  } else if (variant === "file") {
    assert.equal(await shell(wall, "truncate -s 256M ok && ! truncate -s 257M large 2>/dev/null && stat -c %s ok"),
      "268435456\n");
  } else {
    // A fixed allocation, never an unbounded eater. If only the child dies,
    // a surviving shell would report success.
    const result = await bounded("memory ceiling", wall.shell(
      "python3 -c 'x=[bytearray(16*1024*1024) for _ in range(140)]'; echo survived"));
    assert.equal(result.stopped, "machine", JSON.stringify(result));
    assert.equal(result.exit, null);
    assert.equal(result.signal, "SIGKILL");
    assert(!result.out.includes("survived"));
  }
  assert.equal(await shell(wall, "printf alive"), "alive");
});
pass();
