import { scene } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { move, one, scalar } from "../../runs/fixtures/stage.ts";
import { accept, decide, propose, type Step } from "../../memory/fixtures/doors.ts";
import { item, named } from "../../memory/fixtures/reading.ts";
import { born, client as addClient, finishUnconfigured, mail, type Scene } from "../fixtures/scene.ts";
import { card, fillCard, master, next } from "../fixtures/desk.ts";

const brand = { kind: "client-brand", key: "main", headline: "Ink", origin: "outside" };

async function mirrors(w: Scene) {
  const abroad = w.id();
  await addClient(w, abroad, w.otherCompany, w.party);
  const scopes = [
    [w.company, w.client, 'A"}], "names": [{"key":"forged"}]\n{'],
    [w.company, w.neighbour, "B"],
    [w.otherCompany, abroad, "C"],
  ] as const;
  const request = w.id();
  for (const [company, client, body] of scopes) {
    const s = await master(w, await next(w, client, company));
    expect(await one(w.reader, "select headline,body from os.desk_entries where job_id=$1 and number=3", [s.job]))
      .toEqual({ headline: "Kept of this client: 0", body: null });
    await accept(w, s.run, { ...brand, body: "Old" });
    await accept(w, s.run, { ...brand, request, body, replaces: 1 }, 2);
    await propose(w, s.run, { ...brand, body: "Pending", replaces: 2 });
    await accept(w, s.run, { kind: "client-likes", key: "main", headline: "Gone" });
    await accept(w, s.run, { kind: "client-likes", key: "main", withdraws: true, replaces: 1 }, 2);
    await accept(w, s.run, { key: "gone" });
    await accept(w, s.run, { key: "gone", withdraws: true, replaces: 1 }, 2);
    await propose(w, s.run, { key: "pending" });
    const refused = await propose(w, s.run, { key: "refused" });
    expect(await decide(refused, false, "Uncertain")).toEqual({ status: 200, body: null });
    expect(await scalar(w.engine, "run_end", s.run, "done")).toBe("done");
    await finishUnconfigured(w, s.job, true);
    if (w.outward) await move(w, "job", s.job, "cancelled");
  }
  for (const [company, client, body] of scopes) {
    const s = await master(w, await next(w, client, company));
    const text = await card(w, s.job, "Kept of this client: 1");
    const expected = {
      front: [{ kind: "client-brand", version: 2, origin: "outside", headline: "Ink", body, whole: true }],
      names: [], more: 0,
    };
    expect(JSON.parse(text)).toEqual(expected);
    const direct = await one(w.owner, "select * from os.fn_client_card($1,$2)", [company, client]);
    expect(direct.headline).toBe("Kept of this client: 1");
    expect(JSON.parse(direct.body)).toEqual(expected);
    const id = await accept(w, s.run, { ...brand, body: "Deep", origin: "inside", replaces: 2 }, 3);
    await named(w, { ...s, company, client }, item(id, "main", "Ink", "Deep", 3, "client-brand", true), 7);
    expect(await card(w, s.job, "Kept of this client: 1")).toBe(text);
  }
}

const kinds = ["client-identity", "client-brand", "client-language", "client-likes", "client-dislikes"];

async function fiftyOne(w: Scene) {
  const { run } = await master(w, await born(w, mail(w)));
  const front = kinds.map(kind => ({ kind, version: 1, origin: "inside", headline: kind, body: null, whole: true }));
  for (const kind of [...kinds].reverse()) await accept(w, run, { kind, headline: kind, key: "main" });
  expect(JSON.parse(await card(w, await next(w), "Kept of this client: 5"))).toEqual({ front, names: [], more: 0 });

  // 3 + 46 facts, then two materials. Sort by kind first, even for the common key.
  const keys = ["a", "a-b", "a0", ...Array.from({ length: 46 }, (_, i) => "k" + (10 + i))];
  const names = [
    ...keys.map(key => ({ kind: "client-fact", key, version: 1 })),
    { kind: "client-material", key: "a", version: 2 },
    { kind: "client-material", key: "a0", version: 1 },
  ];
  for (const { kind, key } of [...names].reverse()) await accept(w, run, { kind, key, body: "Private detail" });
  await accept(w, run, { kind: "client-material", key: "a", replaces: 1 }, 2);
  expect(JSON.parse(await card(w, await next(w), "Kept of this client: 56")))
    .toEqual({ front, names: names.slice(0, 50), more: 1 });

  const wide = front.map((entry, i) => ({
    ...entry, version: 2, headline: String(i).repeat(200), body: "ü".repeat(1_000),
  }));
  for (const { kind, headline, body } of wide) await accept(w, run, { kind, key: "main", headline, body, replaces: 1 }, 2);
  const crowded = JSON.parse(await card(w, await next(w), "Kept of this client: 56"));
  // Punctuation is not fixed. Fifty names cannot fit even without spaces.
  expect(crowded.names.length).toBeGreaterThan(0);
  expect(crowded.names.length).toBeLessThan(50);
  expect(crowded).toEqual({ front: wide, names: names.slice(0, crowded.names.length), more: 51 - crowded.names.length });
}

async function escaped(w: Scene) {
  const { run } = await master(w, await born(w, mail(w)));
  const front = kinds.map((kind, i) => ({
    kind, headline: "Ş".repeat(199) + i,
    body: i === 0 ? "x".repeat(901) + "\x01".repeat(99) : "x" + "\x01".repeat(999),
    origin: "outside", version: 1,
  }));
  for (const { kind, headline, body, origin } of front) await accept(w, run, { kind, headline, body, origin, key: "main" });
  const result = JSON.parse(await card(w, await next(w), "Kept of this client: 5"));
  // First body 1,495, each other 5,995, headlines 1,000. Even without punctuation two cannot fit.
  expect(result).toEqual({
    front: [
      { ...front[0], whole: true },
      ...front.slice(1).map(entry => ({ ...entry, body: null, whole: false })),
    ],
    names: [], more: 0,
  });
}

export function cards(test: Step) {
  test("D6b Names stop at the first that cannot fit even if the next one fits", 60_000, () => scene(async w => {
    const { run } = await master(w, await born(w, mail(w)));
    const names = ["a", "c"].map(key => ({ kind: "client-fact", key, version: 1 }));
    for (const { key } of names) await accept(w, run, { key });
    await accept(w, run, { ...brand, body: "x" });
    // Measure punctuation with both short names. Escaping a control character
    // costs six characters. Two front entries give enough room to tune the size.
    const identity = { kind: "client-identity", key: "main", headline: "First", body: "x" + "\x01".repeat(900) };
    await accept(w, run, identity);
    const sample = await card(w, await next(w), "Kept of this client: 4");
    const body = fillCard(Array.from(sample).length, 8_000);
    await accept(w, run, { ...brand, body, replaces: 1 }, 2);
    const full = await card(w, await next(w), "Kept of this client: 4");
    expect(Array.from(full)).toHaveLength(8_000);
    const { front } = JSON.parse(full);
    expect(front.map((item: { body: string }) => item.body)).toEqual([identity.body, body]);
    expect(JSON.parse(full)).toEqual({ front, names, more: 0 });
    await accept(w, run, { key: "b".repeat(64) });
    expect(JSON.parse(await card(w, await next(w), "Kept of this client: 5")))
      .toEqual({ front, names: names.slice(0, 1), more: 2 });
  }));

  mirroredCards(test);

  test("D6 Five front kinds and 51 names in byte order under both limits", 120_000, () => scene(fiftyOne));
  test("D7 Six-character JSON escapes leave every omitted front body named", 30_000, () => scene(escaped));
}

export function mirroredCards(test: Step) {
  test("D5 Three mirrored clients keep only their own accepted words at birth while recall moves on", 90_000,
    () => scene(mirrors));
}
