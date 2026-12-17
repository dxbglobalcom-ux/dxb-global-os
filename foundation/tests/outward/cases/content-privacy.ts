import { randomBytes } from "node:crypto";
import { format } from "node:util";
import { expect, vi } from "vitest";
import { end, list, make, refusal, rejected, start } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { locations } from "../../halal/fixtures/brief.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { linesHolding, openTheLogsWindow, theLogsWindow } from "../../roles/fixtures/server-log.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import { unchanged } from "../fixtures/authority.ts";
import { bind, content, fault, read, record, report, type Query } from "../fixtures/content.ts";
import { readDelivery } from "../fixtures/delivery.ts";

function marker() {
  return randomBytes(12).toString("hex").replace(/\d/g, digit => String.fromCharCode(103 + Number(digit)));
}

// Raw, JSON-escaped, bytea, ASCII-with-spaces and base64 renderings. Match the
// random portion too, so printing a detector hit without its prefix is caught.
function renderings(text: string) {
  const b = Buffer.from(text);
  return [text, JSON.stringify(text).slice(1, -1), b.toString("hex"), b.toString("hex").toUpperCase(),
    text.replaceAll("\0", " "), b.toString("base64"), b.toJSON().data.join(",")];
}

type Inspect = (q: Query, rule: string) => Promise<void>;
async function privateWindow(w: Scene, values: string[], work: (inspect: Inspect) => Promise<void>, term?: string) {
  const needles = [...new Set((term ? [...values, term] : values).flatMap(renderings))];
  const window = await openTheLogsWindow();
  const messages: string[] = [];
  const capture = (...args: unknown[]) => { messages.push(format(...args)); };
  const notices = (note: unknown) => capture(note, JSON.stringify(note));
  const logs = (["error", "warn", "log", "info", "debug"] as const).map(method => vi.spyOn(console, method).mockImplementation(capture));
  const streams = [process.stdout, process.stderr].map(stream => vi.spyOn(stream, "write")
    .mockImplementation((chunk: unknown) => { messages.push(String(chunk)); return true; }));
  w.engine.on("notice", notices);
  try {
    const control = marker();
    console.log(control);
    process.stdout.write(control);
    process.stderr.write(control);
    expect(linesHolding(messages, [control]), "client capture controls").toBe(3);
    await work(async (q, rule) => {
      const fields = await unchanged(w, () => rejected(w.engine, q));
      const text = JSON.stringify(fields);
      expect(needles.some(needle => text.includes(needle)), "error fields").toBe(false);
      refusal(/os\.(\w+)\(/.exec(q[0])![1], rule, fields);
    });
  } catch (error) {
    // Never let an unexpected server reply, assertion diff or thrown value
    // print the very bytes being tested.
    if (needles.some(needle => (format(error) + JSON.stringify(error)).includes(needle))) {
      throw Error("A private fixture value appeared in a client failure");
    }
    throw error;
  } finally {
    w.engine.off("notice", notices);
    for (const log of [...logs, ...streams]) log.mockRestore();
    expect(linesHolding(messages, needles), "client output or server notice").toBe(0);
    expect(linesHolding(await theLogsWindow(window), needles), "server log between observed markers").toBe(0);
  }
  for (const value of values) {
    for (const text of [value, Buffer.from(value).toString("hex")]) {
      if (text.includes("\0")) continue;
      const found = await locations(w, text);
      expect(found.length, "private content outside the verified files").toBe(0);
    }
  }
}

export function privacy(test: Step) {
  for (const mode of ["plain", "zero", "binary", "boundary"]) {
    content(test, "C24 A generated canary in the final file cannot reach a mark, record or log / " + mode, async w => {
      const tail = marker();
      const text = "sk" + "-" + tail;
      const value = mode === "zero" ? text.split("").join("\0") : text;
      const prefix = mode === "boundary" ? Buffer.alloc(65534, 32) : Buffer.from(mode === "binary" ? [255, 254] : [32]);
      const name = mode === "plain" || mode === "boundary" ? "z.txt" : "z.bin";
      const d = await readDelivery(w, { files: { "a.txt": Buffer.from("Leaf"), [name]: Buffer.concat([prefix, Buffer.from(value)]) } });
      await privateWindow(w, [value, tail], async inspect => {
        await inspect(read(d), "screen.looks_secret");
        expect((await w.engine.query(...fault(d, "secret"))).rows).toEqual([{ delivery_unreadable: "unreadable" }]);
        await end(w, d.readRun);
      });
    });
  }

  content(test, "C25 Secret paths stop at the manifest writer before storage", async w => {
    const { run } = await start(w);
    const tail = marker();
    const path = "sk" + "-" + tail + ".txt";
    await privateWindow(w, [tail, path], async inspect => {
      await inspect(call("artifact_put", run, "leaf", 0, "Sheet", list.replace("page.txt", path)), "artifact.looks_secret");
      expect(await make(w, run)).toBe(1);
    });
  });

  content(test, "C26 Successful reads, caught substitutions and report errors never expose words or marked terms", async w => {
    const phrase = marker();
    const privateText = marker();
    const d = await readDelivery(w, { files: { "index.html": Buffer.from(privateText + " " + phrase) } });
    await privateWindow(w, [privateText], async inspect => {
      await writeRuling(w.owner, w.slug, [[phrase, "word"]], { refuses: true });
      const at = await bind(w, d, { key: w.slug, hit: true });
      await inspect(report(d, at), "screen.say_why");
      await inspect(report({ ...d, files: [Buffer.from(phrase + " " + privateText)] }, at), "screen.bad_contents");
      await record(w, d, at, { about: "Example" });
      await end(w, d.readRun);
    }, phrase);
    const terms = await locations(w, phrase);
    expect(terms.map(row => row.location)).toEqual(["os.ruling_terms.phrase"]);
    expect(await one(w.reader, `select count(*)::int total from os.screenings
      where run_id=$1 and answer='passed' and quote is null`, [d.readRun])).toEqual({ total: 1 });
  });
}
