import { expect } from "vitest";
import { end, rejected, refusal } from "../../artifacts/fixtures/world.ts";
import type { Step } from "../../birth/fixtures/scene.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { call } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "../fixtures/authority.ts";
import { bind, content, current, doubt, fault, read, record, report } from "../fixtures/content.ts";
import { readDelivery } from "../fixtures/delivery.ts";

export function limits(test: Step) {
  content(test, "C13 Strict UTF-8 reads all four formats and counts characters across file boundaries", async w => {
    const d = await readDelivery(w, { files: {
      "a.html": Buffer.from("Ü".repeat(99_990)), "b.css": Buffer.from("X"),
      "c.js": Buffer.from("字".repeat(100_000)), "z.txt": Buffer.from("絵 quvreni"),
    } });
    expect(d.files.reduce((sum, b) => sum + Array.from(b.toString("utf8")).length, 0)).toBe(200_000);
    await writeRuling(w.owner, w.slug, [["quvreni", "word"]], { refuses: true });
    const at = await bind(w, d, { key: w.slug, hit: true });
    await deny(w, report(d, at), "screen.say_why");
    await record(w, d, at, { about: "Example" });
  });

  content(test, "C14 One more character, even across files, leaves no partial mark or pass", async w => {
    const d = await readDelivery(w, { files: {
      "a.html": Buffer.from("Ü".repeat(99_990)), "b.css": Buffer.from("X"),
      "c.js": Buffer.from("字".repeat(100_000)), "z.txt": Buffer.from("絵 quvreni!"),
    } });
    await deny(w, read(d), "screen.too_large");
    await deny(w, report(d, await current(w)), "screen.not_read");
  });

  content(test, "C15 Two thousand separate binary parameters at exactly 16 MiB, then an extra file", async w => {
    const total = 16 * 1024 * 1024;
    const files: Record<string, Buffer> = {};
    for (let i = 0; i < 2000; i++) {
      const file = Buffer.alloc(Math.floor(total / 2000) + Number(i < total % 2000), 113);
      file[0] = 255;
      file[1] = 0;
      files["file" + String(i).padStart(4, "0") + ".bin"] = file;
    }
    const d = await readDelivery(w, { files });
    expect(d.files).toHaveLength(2000);
    expect(d.files.reduce((sum, b) => sum + b.length, 0)).toBe(total);
    await deny(w, read({ ...d, files: [...d.files, Buffer.alloc(0)] }), "screen.too_large");
    const at = await bind(w, d);
    await deny(w, report(d, at), "screen.doubt_required");
    await record(w, d, at, doubt, "asked");
  });

  content(test, "C16 A valid stored version one byte over the inspection limit is not readable", async w => {
    const d = await readDelivery(w, { files: { "one.bin": Buffer.alloc(16 * 1024 * 1024, 255), "two.bin": Buffer.alloc(1) } });
    await deny(w, read(d), "screen.too_large");
    expect((await w.engine.query(...fault(d, "oversize"))).rows).toEqual([{ delivery_unreadable: "unreadable" }]);
    await end(w, d.readRun);
  });

  for (const [encoding, bytes] of [["incomplete", [226, 130]], ["overlong", [192, 175]],
    ["isolated surrogate", [237, 160, 128]], ["out of Unicode range", [244, 144, 128, 128]]] as const) {
    content(test, "C17 Text decoding fails closed / " + encoding, async w => {
      const d = await readDelivery(w, { files: { "a.txt": Buffer.from("Leaf"), "z.js": Buffer.from(bytes) } });
      await deny(w, read(d), "screen.bad_encoding");
      for (const [outcome, rule] of [["done", "part.not_screened"], ["failed", "part.screen_cannot_fail"]]) {
        const error = await unchanged(w, () => rejected(w.engine, call("run_end", d.readRun, outcome)));
        refusal("part_transition", rule, error);
      }
      expect((await w.engine.query(...fault(d, "unreadable"))).rows).toEqual([{ delivery_unreadable: "unreadable" }]);
      await end(w, d.readRun);
    });
  }
}
