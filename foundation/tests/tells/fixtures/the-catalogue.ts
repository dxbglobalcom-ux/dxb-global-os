import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Client } from "pg";
import { expect } from "vitest";
import { asTheOwner, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { THE_ROOT } from "./the-root.ts";

// Pieces 20, 23, 24, 25, 26 and 27. The test words precede verdict.given in byte order.
export const THE_WORDS = [
  { slug: "action.requested" },
  { slug: "action.voided" },
  { slug: "approval.answered" },
  { slug: "approval.asked" },
  { slug: "artifact.added" },
  { slug: "artifact.checked" },
  { slug: "choice.answered" },
  { slug: "choice.asked" },
  { slug: "delivery.unreadable" },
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
  { slug: "outbox.queued" },
  { slug: "part.blocked" },
  { slug: "part.done" },
  { slug: "part.failed" },
  { slug: "part.opened" },
  { slug: "part.ready" },
  { slug: "part.waiting" },
  { slug: "part.working" },
  { slug: "release.answered" },
  { slug: "ruling.written" },
  { slug: "screen.answered" },
  { slug: "screen.asked" },
  { slug: "screen.refused" },
  { slug: "verdict.given" },
];

export const bySlug = (a: { slug: string }, b: { slug: string }) => Buffer.compare(Buffer.from(a.slug), Buffer.from(b.slug));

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
  expect(added).toEqual([...words, { slug: "t4.read" }].sort(bySlug));
  expect(await asTheOwner(theCatalogueRows), "after rollback").toEqual(file);
}
