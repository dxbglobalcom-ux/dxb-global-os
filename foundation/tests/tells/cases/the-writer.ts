import { expect } from "vitest";
import { aPrivateBroadcast } from "../../broadcast/fixtures/the-door.ts";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { ACCEPTED, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, asTheOwner } from "../../shape/fixtures/the-owners-acts.ts";
import { THE_SHARED_TOPIC, theCompanysTopic, writtenOn } from "../fixtures/the-looks.ts";
import { THE_TESTS_ACTOR, THE_WORD, aBrandAndALegalCompanysClient, keysOf } from "../fixtures/the-rows.ts";
import { asWritten, itsAlerts, theEvent, theWriterCalled, told, type Told } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §5 T4.5 — the writer, the plain road (§2 decisions 10, 13, 14, 16 and 17), as the owner's doors will
// call it, in transactions rolled back. It answers the event's number; the event's row is what it was told, its time
// the server's clock at the row's writing, look_failed empty; asked for one, the alert names it and holds nothing else;
// and the "look" is one private row of realtime.messages, read by the installer, on the topic the writer forms from the
// event's company — os:company:<its key>, or os:shared where it names none — the event `look`, its payload the message's
// own id and nothing of the event. An empty argument is refused by name before anything is sent (22023); an event that
// is itself refused takes its send back with it. And os.fn_look alone: nothing answered and the row written, a topic
// that is no topic of os raised. Said as limits, each with its case (SPEC §7): an event's time is its row's own, and a
// door undone leaves a gap in the numbers.

const A_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function theWriter(aCase: Step): void {
  aCase("T4.5 the writer, the plain road — a brand's event, its alert asked: the writer answers the event's number; the event's row as written — that number, the word, the actor, the brand, no client, the payload, look_failed empty, and its time between two readings of the server's clock around the call, after the transaction's start; the alert's row, a key of its own and the event's number, nothing else; the look, one row of realtime.messages read by the installer on os:company:<the brand's key> — the event look, private, extension broadcast, its payload the message's id and nothing else — and none on os:shared", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(5, 1);
      const { brand, acts: setUp } = aBrandAndALegalCompanysClient(K);
      expect(await answered(owner, setUp)).toEqual(asExpected(setUp));
      const topic = theCompanysTopic(brand);
      const said: Told = { type: THE_WORD, actor: THE_TESTS_ACTOR, company: brand, client: null, payload: '{"state": "done", "count": 3}', alert: true };
      const clock = "select pg_catalog.clock_timestamp()::pg_catalog.text";
      const before = await valueOf(owner, clock);
      const { answered: made, written } = await writtenOn(owner, [topic, THE_SHARED_TOPIC], () => told(owner, said));
      const after = await valueOf(owner, clock);
      expect(await theEvent(owner, made)).toEqual([asWritten(made, said, null)]);
      const itsTime = "select t.happened_at between $2::pg_catalog.timestamptz and $3::pg_catalog.timestamptz and t.happened_at > pg_catalog.now() from os.events t where t.id = $1";
      expect(await valueOf(owner, itsTime, [made, before, after]), `its time, between ${String(before)} and ${String(after)}`).toBe(true);
      expect(await itsAlerts(owner, made)).toEqual([{ id: expect.stringMatching(A_UUID), event_id: made }]);
      expect(written).toEqual([aPrivateBroadcast(topic, "look", { id: written[0]?.id })]);
    }),
  );

  aCase("T4.5 the topic is the writer's to form, from the event's own company: an event that names no company — no alert asked — is told on os:shared, its row with no company and no client, and no alert names it; an event for the legal company's client is told on the company's topic, os:company:<the legal company's key> — not the client's — its row with both; each look one private row, its payload the message's id alone, and nothing on the other topic", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(5, 2);
      const { legal, client, acts: setUp } = aBrandAndALegalCompanysClient(K);
      expect(await answered(owner, setUp)).toEqual(asExpected(setUp));
      const theLegalOnes = theCompanysTopic(legal);
      const noCompany: Told = { type: THE_WORD, actor: THE_TESTS_ACTOR, company: null, client: null, payload: "{}", alert: false };
      const forTheClient: Told = { type: THE_WORD, actor: THE_TESTS_ACTOR, company: legal, client, payload: '{"step": 2}', alert: false };
      const shared = await writtenOn(owner, [THE_SHARED_TOPIC, theLegalOnes], () => told(owner, noCompany));
      expect(await theEvent(owner, shared.answered)).toEqual([asWritten(shared.answered, noCompany, null)]);
      expect(await itsAlerts(owner, shared.answered)).toEqual([]);
      expect(shared.written).toEqual([aPrivateBroadcast(THE_SHARED_TOPIC, "look", { id: shared.written[0]?.id })]);
      const ofTheClient = await writtenOn(owner, [THE_SHARED_TOPIC, theLegalOnes, theCompanysTopic(client)], () => told(owner, forTheClient));
      expect(await theEvent(owner, ofTheClient.answered)).toEqual([asWritten(ofTheClient.answered, forTheClient, null)]);
      expect(ofTheClient.written).toEqual([aPrivateBroadcast(theLegalOnes, "look", { id: ofTheClient.written[0]?.id })]);
    }),
  );

  aCase("T4.5 each empty argument refused by name, 22023, before anything is sent — no type, no actor, no payload, no word whether an alert is raised; an event refused by its own rules after its look was sent takes the send back with it — a type that is no word (23503 events_type_fkey), an actor that is no principal (23503 events_actor_id_fkey), a company no row holds (23503 events_company_id_fkey), a payload that is a list (23514 events_payload_check), a client with no company (23514 events_client_check), a client of another company (23503 events_client_fkey); no look stands on any topic they would have used. The instrument: the same event told plainly — its one look is read there", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(5, 3);
      const { brand, client, acts: setUp } = aBrandAndALegalCompanysClient(K);
      expect(await answered(owner, setUp)).toEqual(asExpected(setUp));
      const plain: Told = { type: THE_WORD, actor: THE_TESTS_ACTOR, company: brand, client: null, payload: "{}", alert: false };
      const acts: Act[] = [
        ["no type", theWriterCalled({ ...plain, type: null }), "22023 os.fn_event: an event names its type"],
        ["no actor", theWriterCalled({ ...plain, actor: null }), "22023 os.fn_event: an event names who acted"],
        ["no payload", theWriterCalled({ ...plain, payload: null }), "22023 os.fn_event: the payload is an object, empty when there is nothing to say"],
        ["no word whether an alert is raised", theWriterCalled({ ...plain, alert: null }), "22023 os.fn_event: whether an alert is raised is said, yes or no"],
        ["a type that is no word", theWriterCalled({ ...plain, type: "t4.no_such_word" }), "23503 events_type_fkey"],
        ["an actor that is no principal", theWriterCalled({ ...plain, actor: K(99) }), "23503 events_actor_id_fkey"],
        ["a company no row holds", theWriterCalled({ ...plain, company: K(98) }), "23503 events_company_id_fkey"],
        ["a payload that is a list", theWriterCalled({ ...plain, payload: "[1]" }), "23514 events_payload_check"],
        ["a client with no company", theWriterCalled({ ...plain, company: null, client }), "23514 events_client_check"],
        ["a client of another company: the brand's event for the legal company's client", theWriterCalled({ ...plain, client }), "23503 events_client_fkey"],
        ["the same event, told plainly", theWriterCalled(plain), ACCEPTED],
      ];
      const topics = [theCompanysTopic(brand), theCompanysTopic(K(98)), THE_SHARED_TOPIC];
      const { answered: answers, written } = await writtenOn(owner, topics, () => answered(owner, acts));
      expect(answers).toEqual(asExpected(acts));
      expect(written, "the plain event's look alone").toEqual([aPrivateBroadcast(theCompanysTopic(brand), "look", { id: written[0]?.id })]);
    }),
  );

  aCase("T4.5 os.fn_look called alone, as the owner's door of a look that is no event will call it: on os:t4-5-alone it answers nothing, and one private look is written there — its payload the message's id alone; a topic that is no topic of os raised, 22023 in its own words — none, x, os: with nothing after it, OS:x, an empty text — and nothing written for them", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const topic = "os:t4-5-alone";
      const alone = await writtenOn(owner, [topic], () => valueOf(owner, "select os.fn_look($1)", [topic]));
      expect(alone.answered).toBeNull();
      expect(alone.written).toEqual([aPrivateBroadcast(topic, "look", { id: alone.written[0]?.id })]);
      const notOfOs = (said: string | null, as: string): Act => [`the topic ${as}`, ["select os.fn_look($1::pg_catalog.text)", [said]], `22023 os.fn_look: ${as} is not a topic of os`];
      const acts: Act[] = [notOfOs(null, "NULL"), notOfOs("x", "'x'"), notOfOs("os:", "'os:'"), notOfOs("OS:x", "'OS:x'"), notOfOs("", "''")];
      const raised = await writtenOn(owner, [topic, "x", "os:", "OS:x", ""], () => answered(owner, acts));
      expect(raised.answered).toEqual(asExpected(acts));
      expect(raised.written).toEqual([]);
    }),
  );

  aCase("T4.5 said as limits, each with its case (SPEC §7): an event's time is the server's clock at its row's writing, not its transaction's start — two events a twentieth of a second apart in one transaction are at least that far apart, and the first after the transaction's start; a door that is undone leaves a gap in the numbers, never a removal — an event written in a savepoint rolled back keeps its number from the next, which is greater, and none stands under it", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const said: Told = { type: THE_WORD, actor: THE_TESTS_ACTOR, company: null, client: null, payload: "{}", alert: false };
      const first = await told(owner, said);
      await owner.query("select pg_catalog.pg_sleep(0.05)");
      const second = await told(owner, said);
      const apart = `select (select t.happened_at from os.events t where t.id = $2) - (select t.happened_at from os.events t where t.id = $1) >= interval '50 milliseconds'
                        and (select t.happened_at from os.events t where t.id = $1) > pg_catalog.now()`;
      expect(await valueOf(owner, apart, [first, second])).toBe(true);
      await owner.query("savepoint a_door_undone");
      const undone = await told(owner, said);
      await owner.query("rollback to savepoint a_door_undone");
      const next = await told(owner, said);
      expect(next).toBeGreaterThan(undone);
      expect(await theEvent(owner, undone)).toEqual([]);
      expect(await theEvent(owner, next)).toEqual([asWritten(next, said, null)]);
    }),
  );
}
