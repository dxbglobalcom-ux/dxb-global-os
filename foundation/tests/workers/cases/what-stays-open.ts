import { expect } from "vitest";
import { ACCEPTED, THE_GUARD, actedOut, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, byKeys, signedHere, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { THE_KEEPER } from "../../tells/fixtures/the-keeper.ts";
import { committedWhole } from "../fixtures/rows-a-case-commits.ts";
import { ANOTHER_HASH, agent, book, changed, grant, inserted, jobType, keysOf, maker, model, need, principal, seatRole, slugsOf, theSeats, tool, signedNeed } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.14 and §7: what the database still takes after a row is written, held as it is — each case
// named OPEN, with what closes it: stage 2's lifecycle door (an agent's seat role where nothing names the agent, an
// agent's status in any direction), stage 2's policy doors (a model's tier and status), stage 3's library (a version
// withdrawn), and —
// decision 12's limit — the runner of pieces 32 and 39 for a tool's reach, which here is what its row declares. Each is
// the owner's act. Only the signing case commits its setup on the module's disposable instance. A case named OPEN is turned by the piece that
// closes it — into a refusal where the change must not be made, or into that door's own act where the change is a
// rightful one (an agent suspended, archived or brought back by the lifecycle, decision 7; a model's tier and status
// set by his policy) — so not every OPEN case becomes a refusal. Two were turned by piece 19 (its SPEC §5, "The turned
// cases"): os.fn_fixed(), hung by db/schema/0014-what-stands-fixed.sql, holds what a record's meaning hangs on fixed
// once written, for everyone, the owner included — a book's row whole, since a job pins the version; a principal's kind
// and agent, since every actor column names the principal (cases/what-stays-open-once-written.ts holds the rest it was
// given). Each is now refused with its SQLSTATE and the guard's own words — the guard, the column, the table (piece 19
// §2 decision 22) — through the guards' road (fixed/fixtures).

/** A case's own seat role, a job type it owns and the type's book, version 1 — under its keys 1, 2 and 3. */
const aTypeWithABook = (item: number, nth: number) => {
  const K = keysOf(item, nth);
  const { slug } = slugsOf(item, nth);
  const signed = book(K(3), K(2), 1, `offices/t${item}-${nth}/books/site/v1.md`);
  const acts: Act[] = [
    ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("web-master"), "walled")), ACCEPTED],
    ["set-up: a job type it owns", inserted("job_types", jobType(K(2), slug("one-page-site"), K(1))), ACCEPTED],
    ["set-up: the type's book, version 1", inserted("books", signed), ACCEPTED],
  ];
  return { K, signed, acts };
};

export function whatStaysOpen(aCase: Step): void {
  aCase("T1.14 OPEN until stage 2's lifecycle door (§2 decision 7): the seat role of an agent no part names is changed — an agent of the walled seat role moved to the unwalled one: accepted, every constraint asked and accepted, read back in the other seat role", LOOK_MS, async () => {
    const S = theSeats(14, 1);
    const theAgent = agent(S.K(10), S.slug("a10"), S.id.walled, S.id.home, "active");
    const acts: Act[] = [
      ...S.acts,
      ["set-up: an agent of the walled seat role", inserted("agents", theAgent), ACCEPTED],
      ["its seat role changed to the unwalled one", ["update os.agents set seat_role_id = $2 where id = $1", [S.K(10), S.id.unwalled]], ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.agents", [S.K(10)])).toEqual([{ ...theAgent, seat_role_id: S.id.unwalled }]);
    });
  });

  aCase("T1.14 OPEN until stage 2's lifecycle door (§2 decision 9): an agent's status goes from archived to active — accepted, read back active", LOOK_MS, async () => {
    const S = theSeats(14, 2);
    const archived = agent(S.K(10), S.slug("a10"), S.id.walled, S.id.home, "archived");
    const acts: Act[] = [
      ...S.acts,
      ["set-up: an archived agent", inserted("agents", archived), ACCEPTED],
      ["its status turned active", ["update os.agents set status = 'active' where id = $1", [S.K(10)]], ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.agents", [S.K(10)])).toEqual([{ ...archived, status: "active" }]);
    });
  });

  aCase("T1.14 held since piece 19, which holds a book's row whole — its job type, version, path and hash — fixed once written: a signed version's path and its hash changed after the row is written — the path refused, 23001, os.fn_fixed naming path of os.books; the hash refused, 23001, os.fn_fixed naming hash of os.books; read back with the path and the hash it was signed with", LOOK_MS, async () => {
    const T = aTypeWithABook(14, 3);
    const acts: Act[] = [
      ...T.acts,
      ["its path changed", ["update os.books set path = $2 where id = $1", [T.K(3), "offices/t14-3/books/site/v1-moved.md"]], THE_GUARD.fixed("books", "path")],
      ["its hash changed", ["update os.books set hash = $2 where id = $1", [T.K(3), ANOTHER_HASH]], THE_GUARD.fixed("books", "hash")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.books", [T.K(3)])).toEqual(await signedHere(owner, [T.signed]));
    });
  });

  aCase("T1.14 held since piece 24. A signed version takes its machine need at signing. A later addition, change and removal are each refused 23001. The first need alone stands", LOOK_MS, async () => {
    const T = aTypeWithABook(14, 4);
    const { toolSlug } = slugsOf(14, 4);
    const first = need(T.K(3), T.K(1), T.K(4));
    // A savepoint still belongs to the signing transaction. Commit the version
    // and its need together so the second insert must meet the signing guard.
    const signing: Act[] = [
      ...T.acts,
      ["a machine tool", inserted("tools", tool(T.K(4), toolSlug("shell"), "machine")), ACCEPTED],
      ["a door tool", inserted("tools", tool(T.K(5), toolSlug("site_check"), "door")), ACCEPTED],
      ["the version needs the machine tool", inserted("book_tools", first), ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    expect(await committedWhole(signing)).toEqual([...asExpected(signing), "commit: accepted"]);
    const attempts: Act[] = [
      ["a door tool added later", inserted("book_tools", need(T.K(3), T.K(1), T.K(5))),
        "23001 os.fn_book_signed: give the needs when signing the version"],
      ["the tool changed", ["update os.book_tools set tool_id = $2 where book_id = $1", [T.K(3), T.K(5)]],
        THE_KEEPER.refused("os.book_tools", "UPDATE")],
      ["the need removed", ["delete from os.book_tools where book_id = $1 and tool_id = $2", [T.K(3), T.K(4)]],
        THE_KEEPER.refused("os.book_tools", "DELETE")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(attempts, async (owner) => {
      expect(await rowsOf(owner, "os.book_tools", "t.book_id = $1", [T.K(3)])).toEqual([first]);
    });
  });

  aCase("T1.14 OPEN until stage 3's library (§7: a version is withdrawn by no row here — a newer one is signed): an unpinned version that names no need is removed — versions 1 and 2 of a type, version 1 naming a door's tool as a need and version 2 none: version 2 removed, accepted; version 1 alone stands, the type's highest again, read back; beside it, version 1 — unpinned too, but naming a need — is not removed (23503 book_tools_book_id_fkey): it stands with its need, read back", LOOK_MS, async () => {
    const T = aTypeWithABook(14, 5);
    const { toolSlug } = slugsOf(14, 5);
    const second = book(T.K(4), T.K(2), 2, "offices/t14-5/books/site/v2.md");
    const siteCheck = tool(T.K(5), toolSlug("site_check"), "door");
    const acts: Act[] = [
      ...T.acts,
      ["set-up: its second version", inserted("books", second), ACCEPTED],
      ["set-up: a door's tool", inserted("tools", siteCheck), ACCEPTED],
      ["set-up: version 1 names it as a need", inserted("book_tools", need(T.K(3), T.K(1), T.K(5))), ACCEPTED],
      ["the second version, which names no need, removed", ["delete from os.books where id = $1", [T.K(4)]], ACCEPTED],
      ["the first version, which names a need, removed", ["delete from os.books where id = $1", [T.K(3)]], "23503 book_tools_book_id_fkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.books", "t.job_type_id = $1 order by t.version", [T.K(2)])).toEqual(await signedHere(owner, [T.signed]));
      expect(await rowsOf(owner, "os.book_tools", "t.book_id = $1", [T.K(3)])).toEqual([need(T.K(3), T.K(1), T.K(5))]);
    });
  });

  aCase("T1.14 OPEN until stage 2's policy doors (the register is his policy, §2 G): a model's tier and status are changed by the owner — an active model of tier 20 given tier 10, then turned retired, then testing with its tier emptied: each step accepted, touching its one row, and read back whole at once — active of tier 10, retired of tier 10, testing with no tier — so that a step that changed nothing is seen at that step; read back so at the end", LOOK_MS, async () => {
    const K = keysOf(14, 6);
    const { slug } = slugsOf(14, 6);
    const theModel = model(K(2), K(1), "t14-6-model", "active", 20);
    const [tierTen, retired, testing] = [{ ...theModel, tier: 10 }, { ...theModel, tier: 10, status: "retired" }, { ...theModel, status: "testing", tier: null }];
    const acts: Act[] = [
      ["set-up: a maker", inserted("model_makers", maker(K(1), slug("anthropic"))), ACCEPTED],
      ["set-up: an active model of tier 20", inserted("models", theModel), ACCEPTED],
      ["its tier changed to 10", changed("models", "update os.models set tier = 10 where id = $1", [K(2)], tierTen), ACCEPTED, 1],
      ["its status turned retired", changed("models", "update os.models set status = 'retired' where id = $1", [K(2)], retired), ACCEPTED, 1],
      ["turned testing, its tier emptied", changed("models", "update os.models set status = 'testing', tier = null where id = $1", [K(2)], testing), ACCEPTED, 1],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.models", [K(2)])).toEqual([testing]);
    });
  });

  aCase("T1.14 held since piece 19 (a principal's kind and agent, fixed once written — every actor column names the principal, §7): a principal's agent re-pointed to another agent — refused, 23001, os.fn_fixed naming agent_id of os.principals; and an agent's principal turned into a human's, its agent emptied — a change the table's own rule accepts — refused, 23001, os.fn_fixed naming kind of os.principals, the first fixed column it changes; each read back as it was written, an agent's principal naming its agent", LOOK_MS, async () => {
    const S = theSeats(14, 7);
    const first = principal(S.K(20), "agent", S.K(10));
    const turned = principal(S.K(21), "agent", S.K(12));
    const acts: Act[] = [
      ...S.acts,
      ["set-up: an agent", inserted("agents", agent(S.K(10), S.slug("a10"), S.id.walled, S.id.home, "active")), ACCEPTED],
      ["set-up: another agent", inserted("agents", agent(S.K(11), S.slug("a11"), S.id.walled, S.id.home, "active")), ACCEPTED],
      ["set-up: a third agent", inserted("agents", agent(S.K(12), S.slug("a12"), S.id.walled, S.id.home, "active")), ACCEPTED],
      ["set-up: the first agent's principal", inserted("principals", first), ACCEPTED],
      ["set-up: the third agent's principal", inserted("principals", turned), ACCEPTED],
      ["the first principal re-pointed to the other agent", ["update os.principals set agent_id = $2 where id = $1", [S.K(20), S.K(11)]], THE_GUARD.fixed("principals", "agent_id")],
      ["the third agent's principal turned into a human's, its agent emptied", ["update os.principals set kind = 'human', agent_id = null where id = $1", [S.K(21)]], THE_GUARD.fixed("principals", "kind")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.principals", [S.K(20), S.K(21)])).toEqual([first, turned]);
    });
  });

  aCase("T1.14 OPEN — decision 12's limit, the database holding the consistency of declarations and no more, until the runner of pieces 32 and 39 (a seat is given only what its rows name; a handler whose reach differs from its row stops the start) and stage 3's library, whose door changes a tool's row: a tool whose reach is the machine, given to a walled seat role, is needed by a signed book and turned door with its grant rows in one statement — accepted, touching its one grant; it is then given to an unwalled seat role — accepted; read back: the tool door, its grant to the walled role saying door, its grant to the unwalled role", LOOK_MS, async () => {
    const S = theSeats(14, 8);
    const signed = signedNeed(S, S.id.walled, S.id.shell);
    const DOOR_WITH_ITS_GRANTS =
      "with t as (update os.tools set reach = 'door' where id = $1 returning id) update os.seat_role_tools g set tool_reach = 'door' from t where g.tool_id = t.id";
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the machine's tool given to the walled seat role", inserted("seat_role_tools", grant(S.id.walled, "walled", S.id.shell, "machine")), ACCEPTED],
      ...signed.acts,
      ["the machine's tool turned door with its grant rows, in one statement", [DOOR_WITH_ITS_GRANTS, [S.id.shell]], ACCEPTED, 1],
      ["it is then given to the unwalled seat role", inserted("seat_role_tools", grant(S.id.unwalled, "unwalled", S.id.shell, "door")), ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.book_tools", "t.book_id = $1", [signed.version])).toEqual([signed.row]);
      expect(await byKeys(owner, "os.tools", [S.id.shell])).toEqual([{ ...S.shell, reach: "door" }]);
      expect(await rowsOf(owner, "os.seat_role_tools", "t.tool_id = $1 order by t.seat_role_id", [S.id.shell])).toEqual([
        grant(S.id.walled, "walled", S.id.shell, "door"),
        grant(S.id.unwalled, "unwalled", S.id.shell, "door"),
      ]);
    });
  });
}
