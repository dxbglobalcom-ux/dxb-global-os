import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { agent, inserted, theSeats } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.5: the agents — a worker in one seat, without a persona (§2 decision 6): a slug, a proper name
// (decision 22), its seat role, its home department (decision 8) and its status, one column of three words (decision
// 9), each given by whoever makes the agent. Each refused row breaks the one rule it is named for and is otherwise
// whole; the expected answers are written here by hand from the contract and settled at evidence/trial-2-cases.txt;
// each accepted row is read back whole by its key. The owner's acts, in a transaction rolled back.

export function theAgents(aCase: Step): void {
  aCase("T1.5 each status accepted — active, suspended, archived — and read back whole: its key, slug, name, seat role, home department and status, no other column; another word — retired, training — a capital — Active — or an empty word refused (23514 agents_status_check); none at all refused (23502 at agents.status)", LOOK_MS, async () => {
    const S = theSeats(5, 1);
    const active = agent(S.K(10), S.slug("a1"), S.id.walled, S.id.home, "active", "Web Master One");
    const suspended = agent(S.K(11), S.slug("a2"), S.id.walled, S.id.home, "suspended", "Web Master Two");
    const archived = agent(S.K(12), S.slug("a3"), S.id.unwalled, S.id.home, "archived", "Writer One");
    const withStatus = (n: number, status: string | null) => inserted("agents", agent(S.K(n), S.slug(`a${n}`), S.id.walled, S.id.home, status));
    const acts: Act[] = [
      ...S.acts,
      ["an active agent", inserted("agents", active), ACCEPTED],
      ["a suspended agent", inserted("agents", suspended), ACCEPTED],
      ["an archived agent", inserted("agents", archived), ACCEPTED],
      ["another word: retired", withStatus(13, "retired"), "23514 agents_status_check"],
      ["another word: training", withStatus(14, "training"), "23514 agents_status_check"],
      ["a capital: Active", withStatus(15, "Active"), "23514 agents_status_check"],
      ["an empty word", withStatus(16, ""), "23514 agents_status_check"],
      ["no status at all", withStatus(17, null), "23502 column agents.status"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.agents", Array.from({ length: 8 }, (_, at) => S.K(at + 10)))).toEqual([active, suspended, archived]);
    });
  });

  aCase("T1.5 an agent's seat role and home: no seat role (23502 at agents.seat_role_id) and no department (23502 at agents.home_department_id) refused; a seat role no row holds (23503 agents_seat_role_id_fkey) and a department no row holds (23503 agents_home_department_id_fkey) refused; with an agent standing, its seat role removed (23503 agents_seat_role_id_fkey) and its home department removed (23503 agents_home_department_id_fkey) refused — the agent, its role and its department read back", LOOK_MS, async () => {
    const S = theSeats(5, 2);
    const NONE = S.K(99);
    const standing = agent(S.K(10), S.slug("a10"), S.id.walled, S.id.home, "active");
    const placed = (n: number, role: string | null, home: string | null) => inserted("agents", agent(S.K(n), S.slug(`a${n}`), role, home, "active"));
    const acts: Act[] = [
      ...S.acts,
      ["an agent", inserted("agents", standing), ACCEPTED],
      ["no seat role", placed(11, null, S.id.home), "23502 column agents.seat_role_id"],
      ["no department", placed(12, S.id.walled, null), "23502 column agents.home_department_id"],
      ["a seat role no row holds", placed(13, NONE, S.id.home), "23503 agents_seat_role_id_fkey"],
      ["a department no row holds", placed(14, S.id.walled, NONE), "23503 agents_home_department_id_fkey"],
      ["the agent's seat role removed", ["delete from os.seat_roles where id = $1", [S.id.walled]], "23503 agents_seat_role_id_fkey"],
      ["the agent's home department removed", ["delete from os.departments where id = $1", [S.id.home]], "23503 agents_home_department_id_fkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.agents", [S.K(10), S.K(11), S.K(12), S.K(13), S.K(14)])).toEqual([standing]);
      expect(await byKeys(owner, "os.seat_roles", [S.id.walled])).toEqual([S.walled]);
      expect(await byKeys(owner, "os.departments", [S.id.home])).toEqual([S.home]);
    });
  });

  aCase("T1.5 the slug's forms and the name's: one slug twice refused (23505 agents_slug_key); a slug that begins with a digit accepted — read back (a tool's slug may not begin so; an agent's may); a slug with a capital, an underscore, a space, two hyphens in a row, a hyphen at its start or at its end, or none at all refused (23514 agents_slug_check); a name empty, or opening or ending with a space, a tab or a line end refused (23514 agents_name_check); two agents of one name, one seat role and one department accepted, each read back by its key — a guard against a later unique on the name, said as that (§7)", LOOK_MS, async () => {
    const S = theSeats(5, 3);
    const one = agent(S.K(10), S.slug("web-master-1"), S.id.walled, S.id.home, "active", "Web Master One");
    const sameName = agent(S.K(11), S.slug("web-master-2"), S.id.walled, S.id.home, "active", "Web Master One");
    const digitFirst = agent(S.K(27), "1-t5-3-web", S.id.walled, S.id.home, "active");
    const sluggedAs = (n: number, form: string) => inserted("agents", agent(S.K(n), form, S.id.walled, S.id.home, "active"));
    const namedAs = (n: number, name: string) => inserted("agents", agent(S.K(n), S.slug(`a${n}`), S.id.walled, S.id.home, "active", name));
    const acts: Act[] = [
      ...S.acts,
      ["an agent", inserted("agents", one), ACCEPTED],
      ["a second agent of the same name, seat role and department", inserted("agents", sameName), ACCEPTED],
      ["the first one's slug again, under another key", sluggedAs(12, S.slug("web-master-1")), "23505 agents_slug_key"],
      ["a slug that begins with a digit", inserted("agents", digitFirst), ACCEPTED],
      ["a slug with a capital", sluggedAs(13, "T5-3-web"), "23514 agents_slug_check"],
      ["a slug with an underscore", sluggedAs(14, "t5_3_web"), "23514 agents_slug_check"],
      ["a slug with a space", sluggedAs(15, "t5-3 web"), "23514 agents_slug_check"],
      ["a slug with two hyphens in a row", sluggedAs(16, "t5-3--web"), "23514 agents_slug_check"],
      ["a slug that opens with a hyphen", sluggedAs(17, "-t5-3-web"), "23514 agents_slug_check"],
      ["a slug that ends with a hyphen", sluggedAs(18, "t5-3-web-"), "23514 agents_slug_check"],
      ["no slug at all", sluggedAs(19, ""), "23514 agents_slug_check"],
      ["an empty name", namedAs(20, ""), "23514 agents_name_check"],
      ["a name that opens with a space", namedAs(21, " Ali"), "23514 agents_name_check"],
      ["a name that ends with a space", namedAs(22, "Ali "), "23514 agents_name_check"],
      ["a name that opens with a tab", namedAs(23, "\tAli"), "23514 agents_name_check"],
      ["a name that ends with a tab", namedAs(24, "Ali\t"), "23514 agents_name_check"],
      ["a name that opens with a line end", namedAs(25, "\nAli"), "23514 agents_name_check"],
      ["a name that ends with a line end", namedAs(26, "Ali\n"), "23514 agents_name_check"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.agents", Array.from({ length: 18 }, (_, at) => S.K(at + 10)))).toEqual([one, sameName, digitFirst]);
    });
  });
}
