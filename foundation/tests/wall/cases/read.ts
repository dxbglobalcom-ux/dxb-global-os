import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { folder, pass, ready, using, variant } from "../fixtures/seat.ts";

await using(async wall => {
  const put = (path: string, data: string | Buffer) => writeFileSync(folder + "/" + path, data);
  if (variant === "images") {
    const images = { png: "89504e470d0a1a0a", jpeg: "ffd8ffdb", gif: "474946383961",
      webp: "52494646080000005745425056503820" };
    const files = Object.entries(images).map(([type, hex]) => {
      const bytes = Buffer.concat([Buffer.from(hex, "hex"), Buffer.from("text even here")]);
      put(type, bytes);
      return { type, bytes };
    });
    const full = Buffer.alloc(3500000, "x");
    full.write("GIF87a");
    put("full", full);
    put("large", Buffer.concat([full, Buffer.alloc(1)]));
    await ready(wall);
    for (const { type, bytes } of files) {
      assert.deepEqual(await wall.read(type), { ok: true, kind: "image", type: "image/" + type, data: bytes.toString("base64") });
    }
    const result = await wall.read("full");
    assert(result.ok && result.type === "image/gif" && result.data === full.toString("base64"), "3.5 MB image");
    assert.deepEqual(await wall.read("large"), { ok: false, why: "too_big" });
    return;
  }
  put("empty", "");
  put("mixed", "a\r\nb\rc\nend");
  put("lines", "x\n".repeat(2001));
  put("zero", "a\0b");
  put("bad", Buffer.from([0xc3, 0x28]));
  put("late", Buffer.concat([Buffer.alloc(50000, "a"), Buffer.from([0xff])]));
  put("edge", "a".repeat(29999) + "\nsecond\n");
  put("long", "a".repeat(29999) + "😀\nend\n");
  put("large", Buffer.alloc(20000001, "b"));
  put("full", Buffer.alloc(20000000, "b"));
  await ready(wall);
  async function page(path: string, text: string, from: number, lines: number, total: number,
    more: number | null, cut = false, options?: unknown) {
    assert.deepEqual(await wall.read(path, options), { ok: true, kind: "text", text, from, lines, total, more, cut }, path);
  }
  await page("empty", "", 1, 0, 0, null);
  await page("mixed", "a\r\nb\rc\nend", 1, 3, 3, null);
  await page("/work/mixed", "b\rc\n", 2, 1, 3, 3, false, { from: 2, lines: 1 });
  await page("mixed", "", 9, 0, 3, null, false, { from: 9 });
  await page("lines", "x\n".repeat(2000), 1, 2000, 2001, 2001);
  await page("lines", "x\n", 2001, 1, 2001, null, false, { from: 2001, lines: 2000 });
  await page("edge", "a".repeat(29999) + "\n", 1, 1, 2, 2);
  await page("long", "a".repeat(29999), 1, 1, 2, 2, true);
  await page("full", "b".repeat(30000), 1, 1, 1, null, true);
  for (const path of ["zero", "bad", "late"]) assert.deepEqual(await wall.read(path), { ok: false, why: "binary" }, path);
  assert.deepEqual(await wall.read("large"), { ok: false, why: "too_big" });
  for (const options of [{ from: 0 }, { from: 1.1 }, { lines: "1" }, { lines: 0 }, { lines: 2001 }, { lines: 1.5 }]) {
    assert.deepEqual(await wall.read("mixed", options), { ok: false, why: "shape" }, JSON.stringify(options));
  }
});
pass();
