import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { binary } from "./fixtures/delivery.ts";
import { verified } from "./fixtures/delivery-site.ts";

test("D0 Verify all bytes, order and empty files before binding individual binary parameters", async () => {
  const bytes = Buffer.from([0, 0x80, 0xff]);
  const empty = Buffer.alloc(0);
  const text = Buffer.from("Ü");
  const input = { "z/image.bin": bytes, "a.txt": empty, "page.html": text };
  const { files, hash, manifest } = await verified(input);
  expect(files).toEqual([empty, text, bytes]);
  const digest = (v: string | Buffer) => createHash("sha256").update(v).digest("hex");
  expect(manifest).toBe("artifact 1\n" + digest(empty) + " 0 a.txt\n" +
    digest(text) + " 2 page.html\n" + digest(bytes) + " 3 z/image.bin\n");
  expect(hash).toBe(digest(manifest));
  bytes.fill(1);
  expect(files[2]).toEqual(Buffer.from([0, 0x80, 0xff]));
  expect(binary("rulings_read", ["run", 7], files)).toEqual([
    "select * from os.rulings_read($1,$2,array[$3::bytea,$4::bytea,$5::bytea]::bytea[])", ["run", 7, ...files],
  ]);
});
