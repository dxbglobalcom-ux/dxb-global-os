import assert from "node:assert/strict";
import { holdConnection } from "../fixtures/upstream.ts";
import { maker } from "../fixtures/maker.ts";
import { close, using, pass, ready, source, variant, marker } from "../fixtures/seat.ts";
import { limit, until } from "../fixtures/limits.ts";

const echo = await maker();
const denied = await maker();
const port = echo.address.split(":")[1];
const address = variant === "local" ? "localhost:" + port : echo.address;
try {
  await using(async wall => {
    const head = await ready(wall);
    const command = (probe: string) => head.receive({ probe });
    head.send({ probe: source("road.py") + "\nbound=" + limit.event / 1000 });
    const connect = (name: string) => "attempt(" + JSON.stringify(name) + ")";
    const ask = (expr: string) => command("send(" + expr + ")");
    const report = (name: string, times = 1, allowed = 0) => ({ name, times, let: allowed });
    if (variant === "silent") {
      const stalled = holdConnection(Number(port));
      try {
        const [code, elapsed] = await command(`start=time.monotonic()
send([${connect(address)}, (time.monotonic()-start)*1000])`);
        const detail = `maker accepted ${echo.count()}, notification held ${stalled.held()}, ` +
          `status ${code} after ${elapsed} ms`;
        assert(echo.count() > 0 && stalled.held(), detail);
        assert.equal(code, 502, detail);
        assert(elapsed >= limit.maker - limit.clockSlack && elapsed < limit.event, detail);
      } finally { stalled.restore(); }
    } else if (variant === "local") {
      assert.equal(await ask(connect(address)), 502, "localhost must not reach the echo");
      assert.equal(echo.count(), 0);
    } else if (variant === "names") {
      const names = Array.from({ length: 53 }, (_, i) => "n" + i + ".invalid:443");
      assert([400, 403].includes(await ask(connect("no@" + marker + ":1"))), "unreadable name");
      const replies = await ask("[attempt(n) for n in " + JSON.stringify(names) + "]");
      assert.deepEqual(replies, names.map(() => 403));
      assert.equal(await ask(connect(names[0])), 403);
      assert.deepEqual(await close(wall), { asked: [report("unreadable"), ...names.slice(0, 50).map((n, i) => report(n, i ? 1 : 2)),
        report("others", 3)] });
    } else if (variant === "capacity") {
      assert.deepEqual(await ask(`[attempt("${address}",hold=True) for _ in range(32)]`), Array(32).fill(200));
      assert.equal(echo.sockets.size, 32);
      assert.equal(await ask(connect(address)), 503);
      await close(wall);
      await until("closure of all maker connections", () => !echo.sockets.size);
    } else if (variant === "grammar") {
      assert.equal(await ask('attempt("",raw="nonsense\\r\\n\\r\\n")'), 400);
      assert.equal(await ask(`attempt("${address}",method="GET")`), 405);
      const bad = "no@" + marker + ":1";
      assert([400, 403].includes(await ask(connect(bad))));
      const partial = `attempt("",raw="CONNECT ${address} HTTP/1.1\\r\\n")`;
      const [code, seconds] = await command("start=time.monotonic()\nsend([" + partial + ", time.monotonic()-start])");
      assert([0, 400, 408].includes(code) && seconds >= 9 && seconds < 20, "unfinished request " + [code, seconds]);
      const over = await ask(`attempt("",raw="CONNECT ${address} HTTP/1.1\\r\\nX: "+"a"*16384+"\\r\\n\\r\\n")`);
      assert([0, 400, 413, 431].includes(over), "oversize " + over);
      const result = await close(wall);
      assert(!JSON.stringify(result).includes(marker));
      assert(result.asked.some(r => r.name === "unreadable" && r.times > 0 && !r.let));
      assert.equal(echo.count(), 0);
    } else {
      const other = "other.invalid:" + port;
      for (const target of [address, other, denied.address, address]) {
        assert.equal(await ask(connect(target)), target === address ? 200 : 403, target);
      }
      assert.equal(echo.count(), 2);
      assert.equal(denied.count(), 0);
      assert.deepEqual(await close(wall), { asked: [report(address, 2, 2), report(other), report(denied.address)] });
    }
  }, { maker: address });
} finally { await Promise.all([echo.stop(), denied.stop()]); }
pass();
