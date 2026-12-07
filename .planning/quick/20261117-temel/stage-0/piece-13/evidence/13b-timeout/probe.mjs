// Part 13b, the timeout measured (piece-13/SPEC.md §3 decision 3): an outside witness of the bench's database port
// while the locks run. Every 500 ms: a TCP connect to 127.0.0.1:54522, a startup message for a login that does not
// exist, and the time to the server's first byte — the path every test's connect takes before any password is used.
// It reads no secret and logs in to nothing. One line per try: time, state, tcp ms, first-byte ms, load average,
// the lag of this process's own timer (a busy host shows there first).
import net from "node:net";
import os from "node:os";

const PORT = 54522, EVERY = 500, BOUND = 10_000;
const startup = (() => {
  const body = Buffer.from("user\0probe_no_such_login\0database\0postgres\0\0");
  const head = Buffer.alloc(8);
  head.writeInt32BE(8 + body.length, 0);
  head.writeInt32BE(196608, 4);
  return Buffer.concat([head, body]);
})();

function once() {
  return new Promise((done) => {
    const began = performance.now();
    let tcp;
    const socket = net.connect({ host: "127.0.0.1", port: PORT });
    const end = (state) => { socket.destroy(); done({ state, tcp, first: Math.round(performance.now() - began) }); };
    socket.setTimeout(BOUND, () => end(tcp === undefined ? "TIMEOUT_TCP" : "TIMEOUT_FIRST_BYTE"));
    socket.once("connect", () => { tcp = Math.round(performance.now() - began); socket.write(startup); });
    socket.once("data", () => end("ANSWERED"));
    socket.once("error", (error) => end(`ERROR_${error.code ?? "?"}`));
    socket.once("close", () => end("CLOSED_UNANSWERED"));
  });
}

let due = performance.now();
for (;;) {
  const lag = Math.round(performance.now() - due);
  const { state, tcp, first } = await once();
  console.log(`${new Date().toISOString()} ${state} tcp=${tcp ?? "-"} first=${first} load=${os.loadavg()[0].toFixed(2)} lag=${lag}`);
  due += EVERY * Math.max(1, Math.ceil((performance.now() - due) / EVERY));
  await new Promise((wake) => setTimeout(wake, Math.max(0, due - performance.now())));
}
