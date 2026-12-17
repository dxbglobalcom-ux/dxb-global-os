import type { Client } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, byKeys, signedHere } from "../../shape/fixtures/the-owners-acts.ts";
import { contact, inserted as shape, party } from "../../shape/fixtures/the-shape.ts";
import { ANOTHER_HASH, agent, book, department, inserted, jobType, maker, model, principal, seatRole, slugsOf, tool } from "../../workers/fixtures/the-workers.ts";
import {
  ACCEPTED,
  THE_GUARD,
  actedOut,
  answered,
  asTheOwnerTheReplicationRoleSetAside,
  changed,
  everyColumnAsItself,
  keysOf,
  refusedEach,
  theSameValuesAgain,
  type Act,
} from "../fixtures/the-guards-road.ts";

// Piece 19's SPEC §5 T1.1 and T1.2 on the five tables of pieces 15 and 18 the guard holds (§2 decision 6): one case per
// table, over a list the case spells by hand from decision 6 — each fixed column changed alone to a value the table's
// own rules accept, each refused 23001 by os.fn_fixed in its own words, naming that column and that table; a column
// dropped from the trigger's arguments turns its own line red. Beside them: every column written again with the value
// it holds and every column written as itself, accepted; and what stays free (decision 6, "not taken from the lists"),
// each changed and accepted — a model's status and tier, a tool's reach, a principal's sign-in, an agent's status — each
// row read back whole. A principal's kind has no change alone its rules accept (SPEC §3): the stands-for rule binds it
// to its login and its agent, so it is changed together with its agent, on the owner's road and again with the
// replication role set aside. Each is the owner's act in a transaction rolled back: nothing of it stays.

export function eachFixedColumnOfWhoWorks(aCase: Step): void {
  aCase("T1.1 and T1.2 os.principals — decision 6's list: id (another key) and login (another login), changed alone on a service's row, agent_id (another agent) on an agent's row, and since piece 24 contact_id on an external row — each refused 23001 by os.fn_fixed, naming that column of os.principals; its kind, which the stands-for rule binds, changed together with its agent — an agent's row turned a human's, its agent emptied — refused 23001 naming kind, on the owner's road and again with the replication role set aside; beside them, every column written again with its value and written as itself, accepted; what stays free, accepted and read back — a human's sign-in changed, and an agent's status turned suspended (os.agents carries no guard); the rows read back, on both roads", LOOK_MS, async () => {
    const K = keysOf(1, 4);
    const { slug } = slugsOf(1, 4);
    const service = principal(K(20), "service", null, "t1_1_4_service");
    const agentsRow = principal(K(21), "agent", K(10));
    const human = principal(K(22), "human", null, null, K(90));
    const external = { ...principal(K(23), "external", null), contact_id: K(31) };
    const third = agent(K(12), slug("a12"), K(2), K(1), "active");
    const setUp: Act[] = [
      ["set-up: a department", inserted("departments", department(K(1), slug("studio"))), ACCEPTED],
      ["set-up: a walled seat role", inserted("seat_roles", seatRole(K(2), slug("walled"), "walled")), ACCEPTED],
      ["set-up: an agent", inserted("agents", agent(K(10), slug("a10"), K(2), K(1), "active")), ACCEPTED],
      ["set-up: another agent", inserted("agents", agent(K(11), slug("a11"), K(2), K(1), "active")), ACCEPTED],
      ["set-up: a third agent", inserted("agents", third), ACCEPTED],
      ["set-up: a service's principal", inserted("principals", service), ACCEPTED],
      ["set-up: the first agent's principal", inserted("principals", agentsRow), ACCEPTED],
      ["set-up: a human's principal, with a sign-in", inserted("principals", human), ACCEPTED],
      ["set-up: a party", shape("parties", party(K(30), "organisation")), ACCEPTED],
      ["set-up: a contact", shape("contacts", contact(K(31), K(30), "Ali", null)), ACCEPTED],
      ["set-up: another contact", shape("contacts", contact(K(32), K(30), "Can", null)), ACCEPTED],
      ["set-up: the first contact's principal", inserted("principals", external), ACCEPTED],
    ];
    const kindWithItsAgent: Act = [
      "its kind changed together with its agent — the agent's row turned a human's, its agent emptied",
      ["update os.principals set kind = 'human', agent_id = null where id = $1", [K(21)]],
      THE_GUARD.fixed("principals", "kind"),
    ];
    const asTheyWereWritten = async (owner: Client): Promise<void> => {
      expect(await byKeys(owner, "os.principals", [K(20), K(21), K(23), K(29)])).toEqual([service, agentsRow, external]);
    };
    const onTheOwnersRoad: Act[] = [
      ...setUp,
      ...refusedEach("principals", [
        ["id", "update os.principals set id = $2 where id = $1", [K(20), K(29)]],
        ["login", "update os.principals set login = 't1_1_4_other' where id = $1", [K(20)]],
        ["agent_id", "update os.principals set agent_id = $2 where id = $1", [K(21), K(11)]],
        ["contact_id", "update os.principals set contact_id = $2 where id = $1", [K(23), K(32)]],
      ]),
      kindWithItsAgent,
      ["every column written again with its value", theSameValuesAgain("principals", service), ACCEPTED],
      ["every column written as itself", everyColumnAsItself("principals", agentsRow), ACCEPTED],
      ["a human's sign-in changed", changed("principals", "update os.principals set sign_in = $2 where id = $1", [K(22), K(91)], { ...human, sign_in: K(91) }), ACCEPTED],
      ["an agent's status turned suspended", changed("agents", "update os.agents set status = 'suspended' where id = $1", [K(12)], { ...third, status: "suspended" }), ACCEPTED],
    ];
    await actedOut(onTheOwnersRoad, asTheyWereWritten);
    await actedOut([...setUp, kindWithItsAgent], asTheyWereWritten, asTheOwnerTheReplicationRoleSetAside);
  });

  aCase("T1.1 and T1.2 os.tools — decision 6's list, each changed alone: id (another key), slug (another slug) — each refused 23001 by os.fn_fixed, naming that column of os.tools; beside them, every column written again with its value and written as itself, accepted; a tool's reach, which stays free, turned machine where no grant and no need names the tool — accepted, read back; nothing under the key it was not given", LOOK_MS, async () => {
    const K = keysOf(1, 5);
    const { toolSlug } = slugsOf(1, 5);
    const deskRead = tool(K(1), toolSlug("desk_read"), "door");
    const acts: Act[] = [
      ["set-up: a door's tool", inserted("tools", deskRead), ACCEPTED],
      ...refusedEach("tools", [
        ["id", "update os.tools set id = $2 where id = $1", [K(1), K(9)]],
        ["slug", "update os.tools set slug = $2 where id = $1", [K(1), toolSlug("desk_write")]],
      ]),
      ["every column written again with its value", theSameValuesAgain("tools", deskRead), ACCEPTED],
      ["every column written as itself", everyColumnAsItself("tools", deskRead), ACCEPTED],
      ["its reach turned machine", changed("tools", "update os.tools set reach = 'machine' where id = $1", [K(1)], { ...deskRead, reach: "machine" }), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.tools", [K(1), K(9)])).toEqual([{ ...deskRead, reach: "machine" }]);
    });
  });

  aCase("T1.1 and T1.2 os.books — decision 6's list, a signed version fixed whole, each changed alone to a value the table's rules accept: id (another key), job_type_id (another job type), version (2), path (another path), hash (another hash), signed_in (a different transaction) — each refused 23001 by os.fn_fixed, naming that column of os.books; beside them, every column written again with its value and written as itself, accepted; the version read back as written, nothing under the key it was not given", LOOK_MS, async () => {
    const K = keysOf(1, 6);
    const { slug } = slugsOf(1, 6);
    const signed = book(K(4), K(2), 1, "offices/t1-6/books/site/v1.md");
    const acts: Act[] = [
      ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("web-master"), "walled")), ACCEPTED],
      ["set-up: a job type it owns", inserted("job_types", jobType(K(2), slug("one-page-site"), K(1))), ACCEPTED],
      ["set-up: another job type it owns", inserted("job_types", jobType(K(3), slug("logo"), K(1))), ACCEPTED],
      ["set-up: the first type's book, version 1", inserted("books", signed), ACCEPTED],
      ...refusedEach("books", [
        ["id", "update os.books set id = $2 where id = $1", [K(4), K(9)]],
        ["job_type_id", "update os.books set job_type_id = $2 where id = $1", [K(4), K(3)]],
        ["version", "update os.books set version = 2 where id = $1", [K(4)]],
        ["path", "update os.books set path = $2 where id = $1", [K(4), "offices/t1-6/books/site/v1-moved.md"]],
        ["hash", "update os.books set hash = $2 where id = $1", [K(4), ANOTHER_HASH]],
        ["signed_in", "update os.books set signed_in = '0'::xid8 where id = $1", [K(4)]],
      ]),
    ];
    await actedOut(acts, async (owner) => {
      const [whole] = await signedHere(owner, [signed]);
      const repeats: Act[] = [
        ["every column written again with its value", theSameValuesAgain("books", whole), ACCEPTED],
        ["every column written as itself", everyColumnAsItself("books", whole), ACCEPTED],
      ];
      expect(await answered(owner, repeats)).toEqual(asExpected(repeats));
      expect(await byKeys(owner, "os.books", [K(4), K(9)])).toEqual([whole]);
    });
  });

  aCase("T1.1 and T1.2 os.model_makers — decision 6's list (the lead's), each changed alone: id (another key), slug (another slug) — each refused 23001 by os.fn_fixed, naming that column of os.model_makers; beside them, every column written again with its value and written as itself, accepted; the maker read back as written, nothing under the key it was not given", LOOK_MS, async () => {
    const K = keysOf(1, 7);
    const { slug } = slugsOf(1, 7);
    const theMaker = maker(K(1), slug("anthropic"));
    const acts: Act[] = [
      ["set-up: a maker", inserted("model_makers", theMaker), ACCEPTED],
      ...refusedEach("model_makers", [
        ["id", "update os.model_makers set id = $2 where id = $1", [K(1), K(9)]],
        ["slug", "update os.model_makers set slug = $2 where id = $1", [K(1), slug("openai")]],
      ]),
      ["every column written again with its value", theSameValuesAgain("model_makers", theMaker), ACCEPTED],
      ["every column written as itself", everyColumnAsItself("model_makers", theMaker), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.model_makers", [K(1), K(9)])).toEqual([theMaker]);
    });
  });

  aCase("T1.1 and T1.2 os.models — decision 6's list, each changed alone to a value the table's rules accept: id (another key), maker_id (another maker), maker_ref (another name) — each refused 23001 by os.fn_fixed, naming that column of os.models; beside them, every column written again with its value and written as itself, accepted; a model's tier and status, which stay free, changed — tier 10, then retired — each accepted and read back; nothing under the key it was not given", LOOK_MS, async () => {
    const K = keysOf(1, 8);
    const { slug } = slugsOf(1, 8);
    const theModel = model(K(3), K(1), "t1-8-model", "active", 20);
    const retired = { ...theModel, tier: 10, status: "retired" };
    const acts: Act[] = [
      ["set-up: a maker", inserted("model_makers", maker(K(1), slug("anthropic"))), ACCEPTED],
      ["set-up: another maker", inserted("model_makers", maker(K(2), slug("openai"))), ACCEPTED],
      ["set-up: an active model of the first maker, tier 20", inserted("models", theModel), ACCEPTED],
      ...refusedEach("models", [
        ["id", "update os.models set id = $2 where id = $1", [K(3), K(9)]],
        ["maker_id", "update os.models set maker_id = $2 where id = $1", [K(3), K(2)]],
        ["maker_ref", "update os.models set maker_ref = 't1-8-another-model' where id = $1", [K(3)]],
      ]),
      ["every column written again with its value", theSameValuesAgain("models", theModel), ACCEPTED],
      ["every column written as itself", everyColumnAsItself("models", theModel), ACCEPTED],
      ["its tier changed to 10", changed("models", "update os.models set tier = 10 where id = $1", [K(3)], { ...theModel, tier: 10 }), ACCEPTED],
      ["its status turned retired", changed("models", "update os.models set status = 'retired' where id = $1", [K(3)], retired), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.models", [K(3), K(9)])).toEqual([retired]);
    });
  });
}
