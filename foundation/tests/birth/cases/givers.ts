import { check } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { one } from "../../runs/fixtures/stage.ts";
import { rejected, transaction } from "../../memory/fixtures/doors.ts";
import {
  accountant, add, authority, born, channel, client, deal, mail, refuse, said, source,
  unchanged, use, type Scene, type Step,
} from "../fixtures/scene.ts";

export async function neighbour(w: Scene) {
  const party = (await one(w.owner, "select party_id from os.clients where id=$1", [w.neighbour])).party_id;
  const contact = await accountant(w, party);
  const grant = await authority(w, { contact_id: contact, relationship_id: w.neighbour, party_id: party });
  const signed = await deal(w, { client_id: w.neighbour });
  return { party, contact, args: { ...mail(w), authority: grant, deal: signed } };
}

export async function mailbox(w: Scene) {
  const id = await channel(w);
  return { source: await source(w, id), use: await use(w, null, { channel_id: id }) };
}
export async function endAt(w: Scene, table: string, id: string, time: string) {
  await one(w.owner, "update os." + table + " set ends_at=$2 where id=$1 returning id", [id, time]);
}

const early = "2021-12-31T23:59:59.999999Z";
const late = "2022-01-01T00:00:00.000001Z";
export function givers(test: Step) {
  check(test, "G1 Authority and use intervals", async w => {
    for (const ends_at of [early, said, late]) {
      const grant = await authority(w, { ends_at });
      const account = await use(w, null, { ends_at });
      if (ends_at === late) {
        await born(w, { ...mail(w), authority: grant });
        await born(w, { ...mail(w), use: account, deal: await deal(w) });
      } else {
        await refuse(w, { ...mail(w), authority: grant }, "birth.not_authorised");
        await refuse(w, { ...mail(w), use: account }, "birth.channel_not_theirs");
      }
    }
    await born(w, { ...mail(w), said_at: "2021-01-01T00:00:00Z", deal: await deal(w) });
    await endAt(w, "contact_authorities", w.authority, late);
    const fresh = await deal(w);
    await refuse(w, { ...mail(w), deal: fresh, authority: await authority(w, { starts_at: late }) }, "birth.not_authorised");
    await refuse(w, { ...mail(w), deal: fresh, use: await use(w, w.client, { starts_at: late }) },
      "birth.channel_not_theirs");
  });

  check(test, "G2 Relationship boundaries", async w => {
    const second = w.id();
    await client(w, second, w.otherCompany, w.party, said);
    const grant = await authority(w, { relationship_id: second });
    const q = { ...mail(w), authority: grant, use: await use(w, null, { company_id: w.otherCompany }),
      deal: await deal(w, { company_id: w.otherCompany, client_id: second }) };
    await refuse(w, { ...q, said_at: early }, "birth.not_authorised");
    await born(w, q);
    const fields = await unchanged(w, () => rejected(w.owner,
      ["update os.relationships set ends_at=$2 where id=$1", [w.client, said]]));
    expect(fields).toMatchObject({ code: "23514", constraint: "relationships_client_check" });
    // 0010 disallows a client end. Isolate the door's independent interval
    // rule with just that check absent, rolled back even on assertion failure.
    for (const at of [early, said, late]) {
      await transaction(w.owner, async () => {
        await w.owner.query("alter table os.relationships drop constraint relationships_client_check");
        await endAt(w, "relationships", w.client, at);
        if (at === late) await born(w, mail(w));
        else await refuse(w, mail(w), "birth.not_authorised");
      });
    }
  });

  check(test, "G3 Partner, erased contact and foreign source", async w => {
    const partner = await add(w, "relationships", { kind: "partner", party_id: w.party,
      company_id: w.company, starts_at: "2020-01-01T00:00:00Z" });
    await refuse(w, { ...mail(w), authority: await authority(w, { relationship_id: partner }) },
      "birth.not_authorised");
    const b = await neighbour(w);
    await refuse(w, { ...mail(w), source: await source(w, w.channel, b.party) }, "birth.not_authorised");
    await one(w.owner, `update os.contacts set name=null,email=null,erased_at=clock_timestamp()
      where id=$1 returning id`, [w.contact]);
    await refuse(w, mail(w), "birth.not_authorised");
  });

  check(test, "G4 A channel use has a scope", async w => {
    const theirs = await use(w, w.neighbour);
    await refuse(w, { ...mail(w), use: theirs }, "birth.channel_not_theirs");
    await refuse(w, { ...mail(w), use: theirs, deal: null }, "birth.channel_not_theirs");
    await refuse(w, { ...mail(w), use: await use(w, null, { company_id: w.otherCompany }) },
      "birth.channel_not_theirs");
    await refuse(w, { ...mail(w), use: (await mailbox(w)).use }, "22023");
    await born(w, { ...mail(w), use: await use(w, w.client) });
    await born(w, { ...mail(w), deal: await deal(w) });
  });

  check(test, "G5 One accountant, two principals", async w => {
    const b = await neighbour(w);
    await refuse(w, { ...mail(w), deal: b.args.deal }, "birth.no_commission");
    const aId = await born(w, mail(w));
    const bId = await born(w, b.args);
    const principals = await w.reader.query(`select j.id,p.contact_id,p.id as giver from os.jobs j
      join os.principals p on j.giver_id=p.id where j.id=any($1) and p.kind='external'`, [[aId, bId]]);
    expect(principals.rows).toHaveLength(2);
    expect(principals.rows).toEqual(expect.arrayContaining([
      { id: aId, contact_id: w.contact, giver: expect.any(String) },
      { id: bId, contact_id: b.contact, giver: expect.any(String) },
    ]));
    expect(principals.rows[0].giver).not.toBe(principals.rows[1].giver);
    expect(await one(w.engine, "select os.fn_actor() as actor")).toEqual({ actor: w.service });
  });
}
