import type { Client } from "pg";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { ACCEPTED, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, asTheOwner, byKeys, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { JAN, clientsRow, company } from "../../shape/fixtures/the-shape.ts";
import { THE_WORD, aBrandAndALegalCompanysClient, aWord, anActor, keysOf, theActorWritten } from "../fixtures/the-rows.ts";

// Piece 19's SPEC §5 T4.4 — an event's rules (§2 decisions 10, 12, 13 and 14), by direct writes as the owner, past the
// writer: no type, a type that is no word; no actor, an actor that is no principal; a company no row holds; a client
// with no company, a client of another company; the payload's forms — small and flat, a JSON object of texts of sixty-
// four characters at most, numbers, true, false and null, 1,024 bytes at most as the server prints it; look_failed's
// form, five of the server's characters; a time that is not finite; a second alert for one event, an alert that names
// no event; and what an event names cannot be removed — its principal, even removed and written again in one statement
// (its key RESTRICT), its company, its client, its word. Said as a limit, with its case: the owner's direct write is
// taken, with a number, a time and a look_failed of its choosing (SPEC §7). Each case is the owner's acts in a
// transaction rolled back, its word written inside it: nothing of it stays.

/** An event written into os.events directly by the owner: the columns given, each a parameter, the rest the table's own. */
const intoTheLog = (columns: Readonly<Record<string, unknown>>, overriding = false): readonly [string, readonly unknown[]] => {
  const named = Object.keys(columns);
  return [`insert into os.events (${named.join(", ")})${overriding ? " overriding system value" : ""} values (${named.map((_, at) => `$${at + 1}`).join(", ")})`, Object.values(columns)];
};

/** What the server says of a column a row leaves empty that must not be. */
const leftEmpty = (table: string, column: string): string => `23502 null value in column "${column}" of relation "${table}" violates not-null constraint`;

/** The word and the actor, under the case's key 1: the set-up of every case here. */
const theWordAndAnActor = (K: (n: number) => string): Act[] => [
  ["set-up: the word, in the case's transaction", aWord(THE_WORD), ACCEPTED],
  ["set-up: an actor", theActorWritten(K(1)), ACCEPTED],
];

/** Of the case's events — those its actor names — in the order of their numbers, the columns `columns` lists. */
const theCasesEvents = async (owner: Client, actor: string, columns: string): Promise<Record<string, unknown>[]> =>
  (await owner.query(`select ${columns} from os.events t where t.actor_id = $1 order by t.id`, [actor])).rows;

/** A payload as text whose form as the server prints a jsonb is `bytes` bytes long, every character one byte: values of `x`, sixty-four long but the last, under two-letter keys — ten bytes an entry beside its value. */
function aPayloadOf(bytes: number): string {
  const entries = Math.ceil(bytes / 74);
  const last = bytes - 10 * entries - 64 * (entries - 1);
  return JSON.stringify(Object.fromEntries(Array.from({ length: entries }, (_, at) => [`k${String.fromCharCode(97 + at)}`, "x".repeat(at === entries - 1 ? last : 64)])));
}

/** Eight texts of sixty-four two-byte letters: 592 characters as the server prints it, and 1,104 bytes. */
const TWO_BYTE_LETTERS = JSON.stringify(Object.fromEntries(Array.from({ length: 8 }, (_, at) => [`k${String.fromCharCode(97 + at)}`, "ğ".repeat(64)])));

/** A payload of one text, `length` characters of `of`; and one whose text holds a line break among its `length`. */
const aText = (length: number, of = "x"): string => JSON.stringify({ text: of.repeat(length) });
const aTextWithABreak = (length: number): string => JSON.stringify({ text: `${"x".repeat(length - 33)}\n${"x".repeat(32)}` });

/** Payloads the check takes, and payloads it refuses — each by what it is. */
const TAKEN_PAYLOADS: readonly (readonly [what: string, payload: string])[] = [
  ["the empty object", "{}"],
  ["texts, numbers, true, false and null", '{"text": "x", "number": 12.5, "negative": -3, "big": 12345678901234567890, "yes": true, "no": false, "nothing": null}'],
  ["a uuid, a hash, a slug and an instant", JSON.stringify({ uuid: "00040002-0019-4004-8000-000000000001", hash: "0123456789abcdef".repeat(4), slug: "t4-4-a-slug", at: "2026-12-14T10:00:00Z" })],
  ["a text of sixty-four characters", aText(64)],
  ["one of sixty-four with a line break inside", aTextWithABreak(64)],
  ["one of sixty-four two-byte letters", aText(64, "ğ")],
  ["1,024 bytes as the server prints it", aPayloadOf(1024)],
];
const REFUSED_PAYLOADS: readonly (readonly [what: string, payload: string])[] = [
  ["an object inside", '{"a": {"b": 1}}'],
  ["an empty object inside", '{"a": {}}'],
  ["a list inside", '{"a": [1, 2]}'],
  ["an empty list inside", '{"a": []}'],
  ["a text of sixty-five characters", aText(65)],
  ["one of sixty-five with a line break inside", aTextWithABreak(65)],
  ["one of sixty-five two-byte letters", aText(65, "ğ")],
  ["1,025 bytes as the server prints it", aPayloadOf(1025)],
  ["592 characters that are 1,104 bytes", TWO_BYTE_LETTERS],
  ["a list", "[1]"],
  ["an empty list", "[]"],
  ["a number", "5"],
  ["a text", '"x"'],
  ["true", "true"],
  ["JSON's null", "null"],
];

export function anEventsRules(aCase: Step): void {
  aCase("T4.4 an event's rules, by direct writes as the owner — who, what, where and when: a plain event taken; no type (23502) and a type that is no word (23503 events_type_fkey); no actor (23502) and an actor that is no principal (23503 events_actor_id_fkey); a company no row holds (23503 events_company_id_fkey); the brand's event, and the legal company's for its client, taken; a client with no company (23514 events_client_check) and a client of another company — the brand's event for the legal company's client (23503 events_client_fkey); a time that is not finite, infinity and -infinity (23514 events_happened_at_check); look_failed's form — 42501 and 55P03 taken; four characters, six, a small letter, a space, none at all refused (23514 events_look_failed_check); a number given (428C9: the key is generated always); the taken events read back, by their actor", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(4, 1);
      const { brand, legal, client, acts: setUp } = aBrandAndALegalCompanysClient(K);
      const plain = { type: THE_WORD, actor_id: K(1), payload: "{}" };
      const refusedLookFailed = ["4250", "425010", "42p01", " 4250", ""];
      const acts: Act[] = [
        ...theWordAndAnActor(K),
        ...setUp,
        ["a plain event: its word, its actor, an empty payload", intoTheLog(plain), ACCEPTED, 1],
        ["no type", intoTheLog({ ...plain, type: null }), leftEmpty("events", "type")],
        ["a type that is no word", intoTheLog({ ...plain, type: "t4.no_such_word" }), "23503 events_type_fkey"],
        ["no actor", intoTheLog({ ...plain, actor_id: null }), leftEmpty("events", "actor_id")],
        ["an actor that is no principal", intoTheLog({ ...plain, actor_id: K(99) }), "23503 events_actor_id_fkey"],
        ["a company no row holds", intoTheLog({ ...plain, company_id: K(98) }), "23503 events_company_id_fkey"],
        ["the brand's event", intoTheLog({ ...plain, company_id: brand }), ACCEPTED, 1],
        ["the legal company's event for its client", intoTheLog({ ...plain, company_id: legal, client_id: client }), ACCEPTED, 1],
        ["a client with no company", intoTheLog({ ...plain, client_id: client }), "23514 events_client_check"],
        ["a client of another company: the brand's event for the legal company's client", intoTheLog({ ...plain, company_id: brand, client_id: client }), "23503 events_client_fkey"],
        ["a time that is not finite: infinity", intoTheLog({ ...plain, happened_at: "infinity" }), "23514 events_happened_at_check"],
        ["a time that is not finite: -infinity", intoTheLog({ ...plain, happened_at: "-infinity" }), "23514 events_happened_at_check"],
        ["look_failed 42501", intoTheLog({ ...plain, look_failed: "42501" }), ACCEPTED, 1],
        ["look_failed 55P03", intoTheLog({ ...plain, look_failed: "55P03" }), ACCEPTED, 1],
        ...refusedLookFailed.map((code): Act => [`look_failed ${JSON.stringify(code)}`, intoTheLog({ ...plain, look_failed: code }), "23514 events_look_failed_check"]),
        ["a number given", intoTheLog({ ...plain, id: 7 }), '428C9 cannot insert a non-DEFAULT value into column "id"'],
      ];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect(await theCasesEvents(owner, K(1), "t.company_id, t.client_id, t.look_failed")).toEqual([
        { company_id: null, client_id: null, look_failed: null },
        { company_id: brand, client_id: null, look_failed: null },
        { company_id: legal, client_id: client, look_failed: null },
        { company_id: null, client_id: null, look_failed: "42501" },
        { company_id: null, client_id: null, look_failed: "55P03" },
      ]);
    }),
  );

  aCase(`T4.4 the payload's forms, by direct writes as the owner — taken: ${TAKEN_PAYLOADS.map(([what]) => what).join("; ")}; refused 23514 events_payload_check, never as a path's error: ${REFUSED_PAYLOADS.map(([what]) => what).join("; ")}; none at all refused 23502; the taken payloads read back, by the case's actor, in order — and the number of twenty digits as the server's own text of it, digit for digit, which a number read back into JavaScript does not hold. The instrument: the server's own count of each sized payload — 1,024 and 1,025 bytes, and 1,104 bytes that are 592 characters`, LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(4, 2);
      const written = (payload: string | null) => intoTheLog({ type: THE_WORD, actor_id: K(1), payload });
      const acts: Act[] = [
        ...theWordAndAnActor(K),
        ...TAKEN_PAYLOADS.map(([what, payload]): Act => [`${what}: taken`, written(payload), ACCEPTED, 1]),
        ...REFUSED_PAYLOADS.map(([what, payload]): Act => [`${what}: refused`, written(payload), "23514 events_payload_check"]),
        ["no payload at all", written(null), leftEmpty("events", "payload")],
      ];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect(await theCasesEvents(owner, K(1), "t.payload")).toEqual(TAKEN_PAYLOADS.map(([, payload]) => ({ payload: JSON.parse(payload) })));
      // JSON.parse reads 12345678901234567890 and its neighbour as one number: the server's text of it is judged.
      expect(await valueOf(owner, "select t.payload ->> 'big' from os.events t where t.actor_id = $1 and t.payload ? 'big'", [K(1)])).toBe("12345678901234567890");
      const measured = async (payload: string) => valueOf(owner, "select pg_catalog.octet_length($1::pg_catalog.jsonb::pg_catalog.text) || ' bytes, ' || pg_catalog.length($1::pg_catalog.jsonb::pg_catalog.text) || ' characters'", [payload]);
      expect([await measured(aPayloadOf(1024)), await measured(aPayloadOf(1025)), await measured(TWO_BYTE_LETTERS)]).toEqual([
        "1024 bytes, 1024 characters",
        "1025 bytes, 1025 characters",
        "1104 bytes, 592 characters",
      ]);
    }),
  );

  aCase("T4.4 an alert's rules, and what an event names cannot be removed, by direct writes as the owner: an alert for the brand's event taken; a second alert for it (23505 alerts_event_id_key); an alert that names no event (23503 alerts_event_id_fkey), that names none and that has no key (23502); the actor an event names removed and written again under its key in one statement, refused at once at its key (23503 events_actor_id_fkey, RESTRICT), and removed (the same); the brand an event names removed (23503 events_company_id_fkey); the client an event names, its clients row removed (23503 events_client_fkey); each also removed and written again in one statement, refused at the same key (RESTRICT); the word removed (23503 events_type_fkey) — and a word no event names, removed: taken; the actor, the brand, the clients row, the word and the alert read back as written", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(4, 3);
      const { brand, legal, theClientsParty, client, acts: setUp } = aBrandAndALegalCompanysClient(K);
      const plain = { type: THE_WORD, actor_id: K(1), payload: "{}" };
      const anAlertForTheBrandsEvent = "insert into os.alerts (id, event_id) select $1, e.id from os.events e where e.company_id = $2";
      const acts: Act[] = [
        ...theWordAndAnActor(K),
        ["set-up: a word no event will name", aWord("t4.unused"), ACCEPTED],
        ...setUp,
        ["the brand's event", intoTheLog({ ...plain, company_id: brand }), ACCEPTED, 1],
        ["the legal company's event for its client", intoTheLog({ ...plain, company_id: legal, client_id: client }), ACCEPTED, 1],
        ["an alert for the brand's event", [anAlertForTheBrandsEvent, [K(10), brand]], ACCEPTED, 1],
        ["a second alert for it", [anAlertForTheBrandsEvent, [K(11), brand]], "23505 alerts_event_id_key"],
        ["an alert that names no event", ["insert into os.alerts (id, event_id) values ($1, $2)", [K(12), 9_000_000_000]], "23503 alerts_event_id_fkey"],
        ["an alert that names none", ["insert into os.alerts (id, event_id) values ($1, null)", [K(13)]], leftEmpty("alerts", "event_id")],
        ["an alert with no key, for the client's event", ["insert into os.alerts (id, event_id) select null, e.id from os.events e where e.client_id = $1", [client]], leftEmpty("alerts", "id")],
        [
          "the actor removed and written again under its key, in one statement",
          ["with gone as (delete from os.principals where id = $1 returning id, kind, login, sign_in, is_ceo, agent_id, contact_id) insert into os.principals (id, kind, login, sign_in, is_ceo, agent_id, contact_id) select * from gone", [K(1)]],
          "23503 events_actor_id_fkey",
        ],
        ["the actor removed", ["delete from os.principals where id = $1", [K(1)]], "23503 events_actor_id_fkey"],
        [
          "the brand removed and written again in one statement",
          ["with gone as (delete from os.companies where id = $1 returning *) insert into os.companies select * from gone", [brand]],
          "23503 events_company_id_fkey",
        ],
        [
          "the client removed and written again in one statement",
          ["with gone as (delete from os.clients where id = $1 returning *) insert into os.clients select * from gone", [client]],
          "23503 events_client_fkey",
        ],
        ["the brand removed", ["delete from os.companies where id = $1", [brand]], "23503 events_company_id_fkey"],
        ["the client's clients row removed", ["delete from os.clients where id = $1", [client]], "23503 events_client_fkey"],
        ["the word removed", ["delete from os.event_types where slug = $1", [THE_WORD]], "23503 events_type_fkey"],
        ["a word no event names, removed", ["delete from os.event_types where slug = $1", ["t4.unused"]], ACCEPTED],
      ];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect(await byKeys(owner, "os.principals", [K(1)])).toEqual([anActor(K(1))]);
      expect(await byKeys(owner, "os.companies", [brand])).toEqual([company(brand, "brand")]);
      expect(await byKeys(owner, "os.clients", [client])).toEqual([{ ...clientsRow(client, legal, theClientsParty), kind: "client" }]);
      expect(await rowsOf(owner, "os.event_types", "t.slug = any($1::pg_catalog.text[]) order by t.slug collate \"C\"", [[THE_WORD, "t4.unused"]])).toEqual([{ slug: THE_WORD }]);
      const theBrandsEvent = Number(await valueOf(owner, "select e.id::pg_catalog.text from os.events e where e.company_id = $1", [brand]));
      expect(await rowsOf(owner, "os.alerts", "t.id = any($1::pg_catalog.uuid[])", [[K(10), K(11), K(12), K(13)]])).toEqual([{ id: K(10), event_id: theBrandsEvent }]);
    }),
  );

  aCase("T4.4 said as a limit, with its case (SPEC §7, decision 10): the owner's direct write is taken — an event under the number 1,000,000 of its choosing, by overriding system value, with a time (January) and a look_failed (ZZZZZ) of its choosing — and read back whole: the database does not refuse it; the owner's doors are the only code that runs as the owner, each a file, and T4.10 reads them", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(4, 4);
      const itsOwn = { id: 1_000_000, happened_at: JAN, type: THE_WORD, actor_id: K(1), payload: "{}", look_failed: "ZZZZZ" };
      const acts: Act[] = [...theWordAndAnActor(K), ["the owner's own event, overriding system value", intoTheLog(itsOwn, true), ACCEPTED, 1]];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect(await rowsOf(owner, "os.events", "t.id = $1", [1_000_000])).toEqual([{ ...itsOwn, payload: {}, company_id: null, client_id: null, job_id: null, part_id: null, run_id: null, own: true }]);
    }),
  );
}
