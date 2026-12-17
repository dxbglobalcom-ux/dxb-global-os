import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Client } from "pg";
import { expect } from "vitest";
import { asTheOwner, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { THE_ROOT } from "./the-root.ts";

// Pieces 20, 23, 24 and 25. The t4.* words follow these in byte order.
export const THE_WORDS = [
  { slug: "job.cancelled" },
  { slug: "job.closed" },
  { slug: "job.delivered" },
  { slug: "job.failed" },
  { slug: "job.opened" },
  { slug: "job.routed" },
  { slug: "job.waiting" },
  { slug: "job.working" },
  { slug: "memory.accepted" },
  { slug: "memory.proposed" },
  { slug: "memory.refused" },
  { slug: "part.blocked" },
  { slug: "part.done" },
  { slug: "part.failed" },
  { slug: "part.opened" },
  { slug: "part.ready" },
  { slug: "part.waiting" },
  { slug: "part.working" },
  { slug: "ruling.written" },
  { slug: "screen.answered" },
  { slug: "screen.asked" },
  { slug: "screen.refused" },
];

export const theCatalogueRows = (owner: Client) => rowsOf(owner, "os.event_types", 'true order by t.slug collate "C"');

// T4.3 on either root. Prove the same read sees an extra word, then sees the rollback.
export async function expectCatalogue(words: readonly { slug: string }[], root = THE_ROOT): Promise<void> {
  const file: unknown = JSON.parse(readFileSync(join(root, "reference", "event_types.json"), "utf8"));
  expect(file, "the file").toEqual(words);
  expect(await asTheOwner(theCatalogueRows), "the table").toEqual(file);
  const added = await asTheOwner(async (owner) => {
    await owner.query("insert into os.event_types (slug) values ('t4.read')");
    return theCatalogueRows(owner);
  });
  expect(added).toEqual([...words, { slug: "t4.read" }]);
  expect(await asTheOwner(theCatalogueRows), "after rollback").toEqual(file);
}
