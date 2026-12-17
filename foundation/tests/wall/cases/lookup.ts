import assert from "node:assert/strict";
import dns from "node:dns";
import { syncBuiltinESMExports } from "node:module";
import { bounded, limit, until } from "../fixtures/limits.ts";
import { maker } from "../fixtures/maker.ts";
import { guardAddresses } from "../fixtures/upstream.ts";
import { pass, ready, source, using, variant } from "../fixtures/seat.ts";

// Neither form of lookup reaches a resolver. Keep the answer outstanding
// until the proxy itself confirms occupancy of all 32 positions.
const echo = await maker();
const host = variant ? "maker.invalid" : "localhost";
const address = echo.address.replace("127.0.0.1", host);
const guard = guardAddresses();
let release!: () => void;
const barrier = new Promise<void>(resolve => { release = resolve; });
let queries = 0;
let pending = 0;
let peak = 0;
async function lookup(name: string, options?: { all?: boolean }) {
  assert.equal(name, host);
  queries++;
  peak = Math.max(peak, ++pending);
  await barrier;
  pending--;
  const planted = { address: variant || "127.0.0.1", family: 4 };
  return options?.all ? [planted] : planted;
}
Reflect.set(dns.promises, "lookup", lookup);
Reflect.set(dns, "lookup", (host: string, ...args: unknown[]) => {
  const callback = args.pop() as (...values: unknown[]) => void;
  void lookup(host, args[0] as { all?: boolean }).then(answer =>
    Array.isArray(answer) ? callback(null, answer) : callback(null, answer.address, answer.family), callback);
});
syncBuiltinESMExports();

try {
  await using(async wall => {
    const head = await ready(wall);
    if (variant) {
      release();
      const reply = await head.receive({ probe: source("road.py") +
        `\nbound = ${limit.event / 1000}\nsend(attempt("${address}"))` });
      assert(queries > 0, "planted answer never requested: " + variant);
      assert.deepEqual(guard.attempts, [], "wall attempted to connect to " + variant);
      assert.equal(reply, 502, "private maker answer " + variant + " returned " + reply);
      assert.equal(echo.count(), 0, "unexpected loopback connection for " + variant);
      return;
    }
    head.send({ probe: source("road.py") + `
bound = ${limit.event / 1000}
target = "${address}"
def waiting():
    conn = socket.create_connection(("127.0.0.1", 3128), timeout=bound)
    conn.sendall(f"CONNECT {target} HTTP/1.1\\r\\n\\r\\n".encode())
    return conn
clients = [waiting()]` });
    await until("first maker lookup", () => pending > 0, limit.tool);
    try {
      const capacity = await head.receive({ probe: `clients.extend(waiting() for _ in range(31))
send(attempt(target))` });
      assert.equal(capacity, 503, "expected 32 pending clients before releasing the address");
      assert.equal(pending, 1, "overlapping maker lookups with 32 waiting connections");
    } finally { release(); }
    const replies = await bounded("32 local refusals", head.receive({ probe: `
def status(conn):
    with conn, conn.makefile("rb") as stream:
        return int(stream.readline().split()[1])
send([status(c) for c in clients])` }));
    assert.deepEqual(replies, Array(32).fill(502));
    assert.equal(peak, 1, "maximum simultaneous maker lookups");
    assert.equal(echo.count(), 0, "private address was reached");
  }, { maker: address });
} finally {
  release();
  guard.restore();
  await echo.stop();
}
pass();
