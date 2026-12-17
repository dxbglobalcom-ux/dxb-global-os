import { job } from "../../runs/fixtures/stage.ts";
import { deal, scene, channel, put, client as addClient, type Row, type Scene, type Step } from "../fixtures/scene.ts";
import { primary, tries } from "../fixtures/table-probes.ts";

const digest = "a".repeat(64);
const said_at = "2022-01-01T00:00:00Z";
const born_at = "2022-01-01T00:01:00Z";

// These are owner writes, not calls of the birth door. No other client is
// necessary for the seven-field grid: give both controls the same contact to
// isolate the check even on a CEO-shaped row with all seven fields present.
async function controls(w: Scene) {
  const giver_id = w.id();
  await put(w, "principals", { id: giver_id, kind: "external", contact_id: w.contact });
  const common = { company_id: w.company, client_id: w.client, job_type_id: w.type,
    giver_id, source_key: w.id(), deal_id: w.deal, turn: 1, said_at, born_at };
  const outside = { source_id: w.source, use_id: w.use, channel_id: w.channel,
    authority_id: w.authority, contact_id: w.contact, party_id: w.party, digest };
  const client = { ...common, job_id: await job(w, { came_through: "client", giver_id }), came_through: "client" };
  const ceo = { ...common, job_id: await job(w, { giver_id }), came_through: "ceo", deal_id: await deal(w) };
  return { client, ceo, outside };
}

export function birthRows(test: Step) {
  test("C Each subset of the seven outside fields on both paths", 120_000, () => scene(async w => {
    const { client, ceo, outside } = await controls(w);
    const bad = tries(w, "job_births", {});
    for (let mask = 0; mask < 128; mask++) {
      const fields: Row = {};
      for (const [i, [name, value]] of Object.entries(outside).entries()) {
        fields[name] = (mask & (1 << i)) ? value : null;
      }
      if (mask !== 127) await bad("_outside_check", { ...client, ...fields });
      if (mask !== 0) await bad("_outside_check", { ...ceo, ...fields });
    }
    await put(w, "job_births", { ...client, ...outside });
    await put(w, "job_births", ceo);
  }));

  test("C The birth binds the job, client, work, deal, giver, authority, use and source", 60_000, () => scene(async w => {
    const { client, ceo, outside } = await controls(w);
    const row = { ...client, ...outside };
    const bad = tries(w, "job_births", row);
    const internal = tries(w, "job_births", ceo);
    const other = await deal(w, { client_id: w.neighbour });
    const anotherType = await deal(w, { job_type_id: w.otherType });
    const foreign = await deal(w, { client_id: w.foreign, company_id: w.otherCompany });
    const ownJob = await job(w, { client_id: null, giver_id: row.giver_id });
    const anotherJob = await job(w, { client_id: w.neighbour, giver_id: row.giver_id });
    const own = { ...ceo, client_id: null, deal_id: null, turn: null, job_id: ownJob };

    await internal("_job_fkey", { ...own, company_id: w.otherCompany });
    await internal("_job_own_fkey", { client_id: null, deal_id: null, turn: null });
    await internal("_job_client_fkey", { job_id: anotherJob });
    await internal("_job_client_fkey", { client_id: w.neighbour, deal_id: other });
    await internal("_commission_check", { deal_id: null, turn: null });
    await internal("_commission_check", { ...own, deal_id: w.deal, turn: 1 });
    await internal("_given_fkey", { giver_id: w.ceo });
    await internal("_given_fkey", { job_id: row.job_id });
    await internal("_given_fkey", { job_type_id: w.otherType, deal_id: anotherType });
    for (const deal_id of [other, anotherType, foreign, w.missing]) await bad("_deal_fkey", { deal_id });

    // A real principal of the wrong contact, a real authority of the wrong
    // person and one of the right person for a different client relationship.
    const contact_id = w.id(), giver_id = w.id(), authority_id = w.id();
    await put(w, "contacts", { id: contact_id, party_id: w.party, name: "Other" });
    await put(w, "principals", { id: giver_id, kind: "external", contact_id });
    await put(w, "contact_authorities", { id: authority_id, party_id: w.party, contact_id, relationship_id: w.client });
    await bad("_giver_fkey", { contact_id, authority_id });
    await bad("_contact_fkey", { authority_id });
    await bad("_contact_fkey", { party_id: w.missing });
    const different = w.id();
    await addClient(w, different, w.otherCompany, w.party);
    const wrongAuthority = w.id();
    await put(w, "contact_authorities", { id: wrongAuthority, party_id: w.party, contact_id: w.contact,
      relationship_id: different });
    await bad("_authority_fkey", { authority_id: wrongAuthority });

    const newChannel = await channel(w);
    const source_id = w.id(), use_id = w.id();
    await put(w, "message_sources", { id: source_id, name: "account", channel_id: newChannel });
    await put(w, "channel_uses", { id: use_id, channel_id: w.channel, company_id: w.otherCompany,
      serves: "own", role: "owner" });
    await bad("_use_fkey", { use_id });
    await bad("_message_source_fkey", { source_id });
    await bad("_message_source_fkey", { source_id: w.missing });
    await bad("_channel_fkey", { source_id, channel_id: newChannel });

    await put(w, "job_births", row);
    await put(w, "job_births", own);
    const next = { source_key: "43", job_id: await job(w, { came_through: "client", giver_id: row.giver_id }) };
    await bad("_deal_key", next);
    await put(w, "job_births", { ...row, ...next, turn: 2 });
    await bad("_source_key", { deal_id: await deal(w), job_id: await job(w, { came_through: "client", giver_id: row.giver_id }) });
    await internal("_source_key");
    const fresh = w.id();
    await internal(await primary(w, "job_births"), { ...own, source_key: fresh });
    await put(w, "job_births", { ...ceo, source_key: fresh });
  }));

  test("T The birth checks the key in bytes, digest, finite instants and their order", 30_000, () => scene(async w => {
    const { client, outside } = await controls(w);
    const row = { ...client, ...outside };
    const bad = tries(w, "job_births", row);
    for (const source_key of ["", "a\tb", "a\u007fb", "a".repeat(1001), "🌐".repeat(250) + "a"]) {
      await bad("_source_check", { source_key });
    }
    for (const value of ["", "A".repeat(64), "a".repeat(63), digest + "a", "g".repeat(64)]) {
      await bad("_digest_check", { digest: value });
    }
    await bad("_times_check", { said_at: "-infinity" });
    await bad("_times_check", { born_at: "infinity" });
    await bad("_times_check", { said_at: "2022-01-01T00:01:00.000001Z" });
    await put(w, "job_births", { ...row, source_key: "🌐".repeat(250), said_at: born_at });
  }));
}
