import { chmodSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { createServer } from "node:net";
import { once } from "node:events";
import { join } from "node:path";
import ts from "typescript";
import { expect, it } from "vitest";
import { foundation, main, Room, unit } from "./fixtures/process.ts";
import { limit } from "./fixtures/time.ts";
import { frames } from "./fixtures/relay.ts";

it("wire reader separates a split startup and coalesced simple and extended questions", () => {
  const seen: string[] = [];
  const read = frames(true, (tag, frame) => seen.push(tag + frame.length));
  const wire = Buffer.from("000000080003000051000000060100500000000600005300000004", "hex");
  for (const chunk of [wire.subarray(0, 3), wire.subarray(3, 10), wire.subarray(10)]) read(chunk);
  expect(seen).toEqual(["8", "Q7", "P7", "S5"]);
});

it("serve is exported only by the seat entry point", async () => {
  const seat = await import("@dxb-foundation/engine/seat");
  const engine = await import("@dxb-foundation/engine");
  expect(typeof seat.serve, "seat entry point").toBe("function");
  expect("serve" in engine, "loop entry point").toBe(false);
});

it("only the clock imports pg-boss, and the engine uses the clock package", () => {
  const libraries = new Set<string>();
  const clocks = new Set<string>();
  for (const name of readdirSync(foundation)) {
    const dir = join(foundation, name);
    if (!existsSync(join(dir, "package.json")) || name === "tests") continue;
    function scan(path: string) {
      for (const file of readdirSync(path, { withFileTypes: true })) {
        const next = join(path, file.name);
        if (file.isDirectory() && file.name !== "node_modules") scan(next);
        if (!file.isFile() || !/\.[cm]?[jt]sx?$/.test(next)) continue;
        const source = ts.createSourceFile(next, readFileSync(next, "utf8"), ts.ScriptTarget.Latest);
        function visit(node: ts.Node) {
          const ref = ts.isImportDeclaration(node) || ts.isExportDeclaration(node) ? node.moduleSpecifier
            : ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword
              || /require$/.test(node.expression.getText(source))) ? node.arguments[0]
            : ts.isExternalModuleReference(node) ? node.expression : undefined;
          if (ref && ts.isStringLiteralLike(ref)) {
            if (/^pg-boss(\/|$)/.test(ref.text)) libraries.add(name);
            if (ref.text === "@dxb-foundation/clock") clocks.add(name);
          }
          ts.forEachChild(node, visit);
        }
        visit(source);
      }
    }
    scan(dir);
  }
  expect([...libraries]).toEqual(["clock"]);
  expect(clocks.has("engine")).toBe(true);
});

it("unit orders the database first, restarts with a rising delay to one minute and limits memory", () => {
  const file = readFileSync(unit, "utf8").replace(/\\\n\s*/g, " ").replace(/^\s*[#;].*$/gm, "");
  const field = (key: string) => [...file.matchAll(new RegExp("^\\s*" + key + "\\s*=\\s*(.+)$", "gm"))].at(-1)?.[1].trim();
  expect(/postgres(ql)?:\/\/|PGPASSWORD|DATABASE_URL/i.test(file), "inline login").toBe(false);
  expect(/\bAfter\s*=.*(db|database|postgres|supabase).*\.service/i.test(file)).toBe(true);
  expect(field("Restart")).toBe("always");
  expect(Number(field("RestartSteps"))).toBeGreaterThan(0);
  expect(field("RestartMaxDelaySec")).toMatch(/^(60(s|sec)?|1(min|m)|60000ms)$/);
  expect(field("MemoryMax")).toMatch(/^[1-9]\d*[KMGT%]?$/);
  for (const flag of ["name", "seats", "program", "address"]) {
    expect(field("ExecStart")?.includes("--" + flag), "unit flag " + flag).toBe(true);
  }
});

it("ask shape, CLI shape, file mode and abstract name precede even a first connection", { timeout: limit.test }, async () => {
  let touches = 0;
  const sentinel = createServer(socket => { touches++; socket.destroy(); });
  sentinel.listen(0, "127.0.0.1");
  await once(sentinel, "listening");
  const bound = sentinel.address();
  if (!bound || typeof bound === "string") throw new Error("no sentinel port");
  try {
    const room = new Room(new URL("postgresql://127.0.0.1:" + bound.port + "/unused").href);
    try {
      const probe = room.launch([join(import.meta.dirname, "fixtures/shape.ts"), room.path, room.program, room.name]);
      await probe.ended(0, "ask shape and refusal code");
      expect(probe.out === "shape checked", "field refusals").toBe(true);
      const held = createServer(socket => socket.destroy());
      held.listen("\0dxb-engine-" + room.name);
      await once(held, "listening");
      try {
        const args = room.args();
        for (const invalid of [
          [...args, "--extra"], [...args, "stray"], [...args, "--seats", "3"],
          ...[0, 2, 4, 6].map(i => args.filter((_, n) => n !== i && n !== i + 1)),
          ...["0", "17", "1.5", "2x"].map(value => args.with(3, value)),
          args.with(1, "X"), args.with(5, "relative"),
        ]) await room.launch([main, ...invalid]).ended(2, "invalid CLI " + invalid.join(" "));
        for (const mode of [0o644, 0o640, 0o604, 0o700, 0o400]) {
          chmodSync(room.path, mode);
          await room.start(1, true).ended(2, "file mode " + mode.toString(8));
        }
        chmodSync(room.path, 0o600);
        await room.start(1, true).ended(4);
        await room.start(16).ended(4);
        expect(touches, "refused before connecting").toBe(0);
      } finally { held.close(); }
    } finally { await room.clean(); }
  } finally { sentinel.close(); }
});

it("relay distinguishes clock, LISTEN, seat and loop, withholds COMMIT and drops a split reply", async () => {
  const { Socket } = await import("node:net");
  const { Relay } = await import("./fixtures/relay.ts");
  const relay = new Relay();
  const packet = (tag: string, value: string) => {
    const data = Buffer.from(tag + "____" + value);
    data.writeInt32BE(data.length - tag.length, tag.length);
    return data;
  };
  const lines = ["", "", "", "application_name\0os_clock\0"].map(startup => {
    const client = new Socket();
    const upstream = new Socket();
    const delivered: Buffer[] = [];
    client.write = (frame: Buffer) => { delivered.push(frame); return true; };
    upstream.write = () => true;
    relay.bridge(client, upstream);
    client.emit("data", packet("", "\0\x03\0\0" + startup + "\0"));
    upstream.emit("data", packet("Z", "I"));
    const ask = (sql: string) => client.emit("data", packet("Q", sql + "\0"));
    const reply = (tx: string) => upstream.emit("data", packet("Z", tx));
    return { client, upstream, ask, reply, delivered };
  });
  try {
    const [loop, ear, seat, clock] = lines;
    ear.ask("LISTEN os_wake");
    ear.reply("I");
    seat.ask("select os.run_renew($1)");
    seat.reply("I");
    clock.ask("select version()");
    clock.reply("I");
    loop.ask("select os.engine_start()");
    loop.reply("I");
    expect(relay.lines.map(l => l.role)).toEqual(["loop", "ear", "seat", "clock"]);
    const hit = relay.trap("run_claim", "hold");
    loop.ask("begin");
    loop.reply("T");
    loop.client.emit("data", packet("P", "\0select * from os.run_claim($1,$2)\0\0\0"));
    loop.client.emit("data", packet("B", "\0\0seat"));
    loop.upstream.emit("data", packet("D", "\0\x01\0\0\0\x05taken"));
    loop.reply("T");
    const taken = await hit();
    expect(taken.committed).toBeUndefined();
    const count = loop.delivered.length;
    loop.ask("commit");
    loop.reply("I");
    expect(taken.answer).toBe("taken");
    expect(taken.committed).toBeDefined();
    expect(loop.delivered).toHaveLength(count);
    taken.release!();
    expect(loop.delivered).toHaveLength(count + 1);
    relay.trap("run_end", { code: "40P01" });
    seat.ask("select os.run_end()");
    expect(relay.calls("run_end")[0].state).toBe("40P01");
    relay.trap("engine_sweep", "lose");
    loop.ask("select os.engine_sweep()");
    const wire = packet("D", "\0\x01\0\0\0\x05ended");
    loop.upstream.emit("data", wire.subarray(0, 7));
    loop.upstream.emit("data", wire.subarray(7));
    loop.reply("I");
    expect(loop.delivered).toHaveLength(count + 1);
    expect(loop.client.destroyed).toBe(true);
    expect(relay.faults).toEqual([]);
  } finally { for (const { client, upstream } of lines) { client.destroy(); upstream.destroy(); } }
});
