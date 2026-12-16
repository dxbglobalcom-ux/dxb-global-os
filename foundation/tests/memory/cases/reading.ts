import { stage } from "../../runs/fixtures/stage.ts";
import { accept, deny, fact, open, propose, read, type Step } from "../fixtures/doors.ts";
import { item, list, named } from "../fixtures/reading.ts";

export function reading(test: Step) {
  test("R Only the latest accepted words at one, two and five, including origin and front", 40_000, () => stage(async w => {
    const s = await open(w);
    const later = await open(w);
    const front = await accept(w, s.run, { kind: "client-brand", key: "main", headline: "İ", body: "🌊" });
    const brand = item(front, "main", "İ", "🌊", 1, "client-brand", true);
    await named(w, later, brand, 2);
    for (const [base, version, headline, body, origin] of [
      [0, 1, "Aş", "🐟", "outside"], [1, 2, "Bç", "🐙", "inside"], [2, 3, "Cü", "🌑", "inside"],
      [3, 4, "Dğ", "🌟", "outside"], [4, 5, "Eı", "🌕", "outside"],
    ] as const) {
      const id = await accept(w, s.run, { headline, body, origin, replaces: base }, version);
      await propose(w, s.run, { replaces: version, headline: "canary pending" });
      const current = item(id, "ink", headline, body, version, fact, false, origin);
      await named(w, later, current, 3);
      await list(w, later, [brand, current], 3);
      await list(w, later, [current], 2, fact);
    }
  }));

  test("R Invalid name, list and cursor shapes leave no reading", 40_000, () => stage(async w => {
    const s = await open(w);
    await accept(w, s.run);
    for (const q of [
      read(null), read(null, fact, "ink"), read(s.run, null, "ink"), read(s.run, fact, "ink", "client-fact/a"),
      read(s.run, "canary-kind"), read(s.run, "canary-kind", "ink"), read(s.run, ""),
      ...["", "A", "a--b", "ç", "-a", "a-", "a_1", "x".repeat(65)].map(k => read(s.run, fact, k)),
      ...["", "ink", "a/b/c", "client-fact/", "/ink", "client-fact/a/b", "client-fact/-ink",
        "client-fact/A", "client-fact/x--y", "Client-fact/ink", "client-fact/" + "a".repeat(65)]
        .flatMap(after => [read(s.run, fact, null, after), read(s.run, null, null, after)]),
    ]) await deny(w, q, "22023");
  }));

  test("R Byte order across kinds, hyphens and digits, with cursors limited to the requested kind", 30_000, () => stage(async w => {
    const s = await open(w);
    const make = async (key: string, kind = fact) => item(
      await accept(w, s.run, { key, kind, body: "Omitted" }), key, "Blue", "Omitted", 1, kind);
    const material = await make("a", "client-material");
    const digit = await make("a0");
    const hyphen = await make("a-b");
    const short = await make("a");
    const leading = await make("0");
    const compound = await make("a-1");
    await list(w, s, [leading, short, compound, hyphen, digit, material], 24);
    await list(w, s, [compound, hyphen, digit], 12, fact, "client-fact/a");
    await list(w, s, [digit, material], 8, null, "client-fact/a-b");
    await list(w, s, [material], 4, null, "client-fact/a9");
    await list(w, s, [], 0, null, "client-material/a");
    await list(w, s, [], 0, "client-material", "client-material/a");
    await deny(w, read(s.run, fact, null, "client-material/a"), "22023");
    await deny(w, read(s.run, "client-material", null, "client-fact/a"), "22023");
  }));

  test("R Pages of zero, fifty, fifty-one and 120 survive inserts and a withdrawn cursor", 150_000, () => stage(async w => {
    const s = await open(w);
    const reader = await open(w);
    await list(w, reader, [], 0);
    const make = async (key: string) => item(await accept(w, s.run,
      { key, headline: "ş", body: "Never on a page" }), key, "ş", "Never on a page");
    // Insert each block backwards. The expected positions are the named
    // ranges, independent of the order returned or the server collation.
    const rows: ReturnType<typeof item>[] = [];
    async function block(start: number, last: number) {
      for (let i = last; i >= start; i--) rows[i] = await make("n" + String(i).padStart(3, "0"));
    }
    await block(1, 50);
    await list(w, reader, rows.slice(1, 51), 50);
    await list(w, reader, [], 0, null, "client-fact/n050");
    await block(51, 51);
    await list(w, reader, rows.slice(1, 51), 50);
    await list(w, reader, [rows[51]], 1, null, "client-fact/n050");
    await block(52, 120);
    for (const kind of [null, fact]) {
      await list(w, reader, rows.slice(1, 51), 50, kind);
      await list(w, reader, rows.slice(51, 101), 50, kind, "client-fact/n050");
      await list(w, reader, rows.slice(101, 121), 20, kind, "client-fact/n100");
      await list(w, reader, [], 0, kind, "client-fact/n120");
    }
    await list(w, reader, rows.slice(1, 51), 50);
    const earlier = await make("n049-a");
    const later = await make("n050-a");
    await accept(w, s.run, { key: "n050", replaces: 1, withdraws: true }, 2);
    await list(w, reader, [later, ...rows.slice(51, 100)], 50, null, "client-fact/n050");
    await list(w, reader, rows.slice(100, 121), 21, null, "client-fact/n099");
    await list(w, reader, [], 0, null, "client-fact/n120");
    await list(w, reader, [...rows.slice(1, 50), earlier], 50);
  }));
}
