import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXPECTED_REAL as THE_REAL_SNAPSHOT } from "../../snapshot/fixtures/the-chains.ts";
import { sortedByBytes } from "../../snapshot/fixtures/the-check.ts";
import { checked, equalVerdict, realText } from "../fixtures/text-check.ts";
import { EVERY_TABLE_PRIVILEGE, FIRST_LINE, bodyOf, grantOf, isAChainRole, isOnTheNewSide, linesOfKind, offencesOf, ownerOf, schemaOf, wordsOf, type Grant } from "../fixtures/text-form.ts";
import {
  DEFINERS_OF_THE_OLD_APPLICATION, EVENT_TRIGGERS, HOLD_REPLICATION, INVOKERS_OF_THE_OLD_APPLICATION, MEMBERSHIPS, NET_FUNCTIONS, PUBLIC_OUTSIDE,
  PUBLIC_OUTSIDE_TOTAL, ROLES, THE_SUPERUSER, VECTOR_FUNCTIONS,
} from "../fixtures/text-measured.ts";

// SPEC §6 A.3 and B.3, and §4's "where the snapshot already spells a thing, this text spells it the same way":
// what is true of expected/real.separation.txt as a file — green before the code: it judges the hand that wrote it,
// against §4's form, against the measurement of §3 and against the committed snapshot text. No case reads the bench.

const grantsOf = (text: string): Grant[] => linesOfKind(text, "grant").flatMap((line) => grantOf(line) ?? []);

/** PUBLIC's items on objects outside the new side: §3 fact 4's subject. */
const publicOutside = (text: string): Grant[] => grantsOf(text).filter((grant) => grant.grantee === "PUBLIC" && !isOnTheNewSide(grant.kind, grant.object));

/** A grant counted as §3 fact 4 counts: by its kind, and by its object's schema where the kind stands in one. */
const countedAs = ({ kind, object }: Grant): string => (kind === "schema" || schemaOf(kind, object) === undefined ? kind : `${kind} ${schemaOf(kind, object)}`);

export function theRealTextCases(): void {
  describe("A.3 expected/real.separation.txt is canonical and says only what §4 lets it say", () => {
    it("the judge is seen to work first: it finds each offence planted in a text that is otherwise in the form", () => {
      const good = `${FIRST_LINE}\nbecomes postgres os_owner\nowner schema os_chain postgres\npower postgres signals by pg_signal_backend\n`;
      expect(offencesOf(good)).toEqual([]);
      const planted: [string, string][] = [
        [`${FIRST_LINE}\nbecomes postgres os_owner`, "no final newline"],
        [`${FIRST_LINE}\r\nbecomes postgres os_owner\r\n`, "a carriage return"],
        ["snapshot-format 1\nbecomes postgres os_owner\n", `line 1 is not "${FIRST_LINE}"`],
        [`${FIRST_LINE}\nowner schema os_chain postgres\nbecomes postgres os_owner\n`, "line 3 is out of order"],
        [`${FIRST_LINE}\n\nbecomes postgres os_owner\n`, "line 2 is empty"],
        [`${FIRST_LINE}\nschema os owner os_owner\n`, "line 2 is of no kind §4 names: schema"],
        [`${FIRST_LINE}\npower postgres flies by attribute\n`, "line 2 is not of its kind's shape: power postgres flies by attribute"],
        [`${FIRST_LINE}\nowner index os_chain.ledger_pkey postgres\n`, "line 2 is not of its kind's shape: owner index os_chain.ledger_pkey postgres"],
        [`${FIRST_LINE}\ndepends on table os.parts\n`, "line 2 is not of its kind's shape: depends on table os.parts"],
        [`${FIRST_LINE}\nevent-trigger watch on sql_drop enabled Q executes public.watch() owner postgres\n`, "line 2 is not of its kind's shape: event-trigger watch on sql_drop enabled Q executes public.watch() owner postgres"],
        [`${FIRST_LINE}\npublishes supabase_realtime everything\n`, "line 2 is not of its kind's shape: publishes supabase_realtime everything"],
        [`${FIRST_LINE}\nbecomes my role os_owner\n`, "line 2 is not of its kind's shape: becomes my role os_owner"],
        [`${FIRST_LINE}\ngrant type os_chain.ledger to PUBLIC USAGE option f by postgres default\n`, "line 2 is a grant on a type, which §4 leaves out"],
        [`${FIRST_LINE}\nbecomes postgres  os_owner\n`, "line 2 has a double space"],
        [`${FIRST_LINE}\nbecomes postgres "os_a\\b"\n`, "line 2 holds a backslash that begins no escape"],
      ];
      for (const [text, offence] of planted) expect(offencesOf(text), text).toContain(offence);
    });

    it("the first line, sorted by bytes, no \\r, no empty line, no double space, a final newline, every line of §4's kinds and shapes, no grant on a type", () => {
      expect(offencesOf(realText())).toEqual([]);
    });

    it("the readers of a line are seen to work", () => {
      expect(grantOf("grant function public.f(double precision,text[]) to PUBLIC EXECUTE option f by postgres default")).toEqual({
        kind: "function", object: "public.f(double precision,text[])", grantee: "PUBLIC", privilege: "EXECUTE", option: "f", grantor: "postgres", how: "default",
      });
      expect(ownerOf("owner function os.f(double precision) supabase_admin")).toEqual({ kind: "function", object: "os.f(double precision)", role: "supabase_admin" });
      expect(["os_owner", "os_engine", "os_"].map(isAChainRole)).toEqual([true, true, true]);
      expect(["postgres", "PUBLIC", "anon", "osprey", "pg_read_all_data"].map(isAChainRole)).toEqual([false, false, false, false, false]);
      expect([schemaOf("schema", "net"), schemaOf("relation", "net._http_response"), schemaOf("function", 'realtime."cast"(text,regtype)'), schemaOf("column", '"a.b".t.c')]).toEqual(["net", "net", "realtime", '"a.b"']);
      expect([schemaOf("database", "postgres"), schemaOf("language", "sql")]).toEqual([undefined, undefined]);
      expect([isOnTheNewSide("schema", "os"), isOnTheNewSide("relation", "os_chain.ledger"), isOnTheNewSide("function", "os.f()")]).toEqual([true, true, true]);
      expect([isOnTheNewSide("schema", "os_elsewhere"), isOnTheNewSide("relation", "public.os"), isOnTheNewSide("database", "os")]).toEqual([false, false, false]);
    });

    it("a name the server quoted — spaces inside it, a double quote said twice — is read whole by the judge and by the readers, as the check itself accepts it", () => {
      const QUOTED = '"my  role"';
      const OTHER = '"an ""other"""';
      const becomes = `becomes ${QUOTED} os_owner`;
      const granted = `grant schema os to ${QUOTED} USAGE option f by ${OTHER} stored`;
      const member = `member os_owner has ${QUOTED} admin f inherit f set t by ${OTHER}`;
      const owned = `owner function os.f(double precision) ${QUOTED}`;
      const lines = [
        becomes,
        `default-acl for ${QUOTED} in "my schema" on r to ${OTHER} SELECT option f`,
        granted,
        member,
        owned,
        `power ${QUOTED} signals by pg_signal_backend`,
        `role ${QUOTED} super f inherit t createrole f createdb f login f replication f bypassrls f connlimit -1 validuntil -`,
      ];
      const text = [FIRST_LINE, ...lines].map((line) => `${line}\n`).join("");
      expect(checked(text, text)).toEqual({ lines: [equalVerdict(lines.length + 1)], code: 0 });
      expect(offencesOf(text)).toEqual([]);
      expect(grantOf(granted)).toMatchObject({ object: "os", grantee: QUOTED, grantor: OTHER });
      expect(ownerOf(owned)).toEqual({ kind: "function", object: "os.f(double precision)", role: QUOTED });
      expect([wordsOf(becomes), wordsOf(member).at(-1)]).toEqual([[QUOTED, "os_owner"], OTHER]);
      expect(['"os_my role"', '"my os_role"'].map(isAChainRole)).toEqual([true, false]);
    });

    it("no grant to a chain role — outside (A.3), and on the new side such an item is no line (§4)", () => {
      expect(grantsOf(realText()).filter((grant) => isAChainRole(grant.grantee))).toEqual([]);
    });

    it("every grant is §4's (a) or (b): on an object outside to PUBLIC or a chain role, or on a new-side object to a role that is not the chain's", () => {
      const isALine = ({ kind, object, grantee }: Grant): boolean => (isOnTheNewSide(kind, object) ? !isAChainRole(grantee) : grantee === "PUBLIC" || isAChainRole(grantee));
      expect(isALine({ kind: "relation", object: "public.agents", grantee: "anon", privilege: "SELECT", option: "f", grantor: "postgres", how: "stored" })).toBe(false);
      expect(isALine({ kind: "schema", object: "os", grantee: "os_owner", privilege: "USAGE", option: "f", grantor: "os_owner", how: "default" })).toBe(false);
      expect(grantsOf(realText()).filter((grant) => !isALine(grant))).toEqual([]);
    });

    it("no owner line of a chain role: every owner line is of a new-side object another role owns", () => {
      const owners = linesOfKind(realText(), "owner").flatMap((line) => ownerOf(line) ?? []);
      expect(owners.length).toBe(linesOfKind(realText(), "owner").length);
      expect(owners.filter((owner) => isAChainRole(owner.role) || !isOnTheNewSide(owner.kind, owner.object))).toEqual([]);
    });

    it("no power and no becomes line whose first role is a chain role; every becomes line ends in one", () => {
      const first = (kind: string): string[] => linesOfKind(realText(), kind).map((line) => wordsOf(line)[0] ?? "");
      expect(first("power").filter(isAChainRole)).toEqual([]);
      expect(first("becomes").filter(isAChainRole)).toEqual([]);
      expect(linesOfKind(realText(), "becomes").filter((line) => !isAChainRole(wordsOf(line)[1] ?? ""))).toEqual([]);
    });

    it("the power reads-changes lines are the five measured: every role whose own role line says replication t — the superuser by superuser, the others by attribute", () => {
      const text = realText();
      const rolesSaying = (flag: string): string[] => linesOfKind(text, "role").filter((line) => line.includes(` ${flag} `)).map((line) => wordsOf(line)[0] ?? "");
      expect(rolesSaying("super t")).toEqual([THE_SUPERUSER]);
      expect(rolesSaying("replication t")).toEqual([...HOLD_REPLICATION]);
      expect(linesOfKind(text, "power").filter((line) => wordsOf(line)[1] === "reads-changes")).toEqual([
        "power dashboard_user reads-changes by attribute",
        "power postgres reads-changes by attribute",
        "power supabase_admin reads-changes by superuser",
        "power supabase_etl_admin reads-changes by attribute",
        "power supabase_replication_admin reads-changes by attribute",
      ]);
    });

    it("no depends line: nothing of one side is built on the other's today — and no publishes line: the bench's one publication carries no table and no schema", () => {
      expect(linesOfKind(realText(), "depends")).toEqual([]);
      expect(linesOfKind(realText(), "publishes")).toEqual([]);
    });

    it("the event-trigger lines are the six measured, the platform superuser's, each enabled", () => {
      expect(EVENT_TRIGGERS.length).toBe(6);
      expect(linesOfKind(realText(), "event-trigger")).toEqual([...EVENT_TRIGGERS]);
    });

    it(`§3 fact 1: ${ROLES} role lines, ${MEMBERSHIPS} member lines — and every role a member, power, becomes, owner or grant line names has its role line`, () => {
      const text = realText();
      const roles = new Set(linesOfKind(text, "role").map((line) => wordsOf(line)[0]));
      expect(roles.size).toBe(ROLES);
      expect(linesOfKind(text, "member").length).toBe(MEMBERSHIPS);
      const named: string[] = [
        ...linesOfKind(text, "member").flatMap((line) => [wordsOf(line)[0] ?? "", wordsOf(line)[2] ?? "", wordsOf(line).at(-1) ?? ""]),
        // A power is held by `superuser`, by `attribute`, or by a predefined role — a role like any other.
        ...linesOfKind(text, "power").flatMap((line) => [wordsOf(line)[0] ?? "", wordsOf(line).at(-1) ?? ""]).filter((word) => word !== "superuser" && word !== "attribute"),
        ...linesOfKind(text, "becomes").flatMap((line) => wordsOf(line)),
        ...linesOfKind(text, "owner").map((line) => ownerOf(line)?.role ?? ""),
        ...grantsOf(text).flatMap((grant) => [grant.grantee, grant.grantor]),
      ];
      expect(named.length).toBeGreaterThan(ROLES);
      expect([...new Set(named)].filter((role) => role !== "PUBLIC" && !roles.has(role))).toEqual([]);
    });
  });

  describe("§4 where the snapshot already spells a thing, the real text spells it the same way, byte for byte", () => {
    const snapshot = bodyOf(readFileSync(THE_REAL_SNAPSHOT, "utf8"));
    const real = (): string[] => bodyOf(realText());

    it("every role and member line of expected/real.snapshot.txt is a line of the real text", () => {
      const theirs = snapshot.filter((line) => line.startsWith("role ") || line.startsWith("member "));
      expect(theirs.length).toBe(11);
      expect(theirs.filter((line) => !real().includes(line))).toEqual([]);
    });

    it("its default-acl lines for every schema are lines of the real text, and the real text holds one more: the installer's own", () => {
      const theirs = snapshot.filter((line) => line.startsWith("default-acl for ") && line.includes(" in * on "));
      expect(theirs.length).toBe(2);
      expect(linesOfKind(realText(), "default-acl").filter((line) => !theirs.includes(line))).toEqual(["default-acl for postgres in * on f to postgres EXECUTE option f"]);
      expect(theirs.filter((line) => !real().includes(line))).toEqual([]);
    });

    it("its grant lines on the new side to a role that is not the chain's, and PUBLIC's on the database, are the real text's — no other grant of the real text is on the new side or on that database", () => {
      const grantLinesWhere = (lines: readonly string[], holds: (grant: Grant) => boolean): string[] =>
        lines.filter((line) => {
          const grant = grantOf(line);
          return grant !== undefined && holds(grant);
        });
      // §4 leaves a type's USAGE out; outside, the real snapshot holds PUBLIC's items of its own database and no other.
      const theirs = grantLinesWhere(snapshot, ({ kind, object, grantee }) => kind !== "type" && (isOnTheNewSide(kind, object) ? !isAChainRole(grantee) : grantee === "PUBLIC"));
      expect(theirs.length).toBe(12);
      expect(grantLinesWhere(real(), ({ kind, object }) => isOnTheNewSide(kind, object) || (kind === "database" && object === "postgres"))).toEqual(theirs);
    });

    it("its schema, relation and function lines that name an owner who is not the chain's are the real text's owner lines", () => {
      // A composite type (kind c) and an index have no owner line: §4 names schemas, relations, sequences and functions.
      const OWNED = /^(?:(schema) (\S+)|(relation) (\S+) kind [rpvmSf]|(function) (\S.*\)) kind [fpaw]) owner (\S+)/;
      const theirs = snapshot.flatMap((line) => {
        const read = OWNED.exec(line);
        if (read === null) return [];
        const [kind, object] = read.slice(1, 7).filter((part) => part !== undefined);
        const owner = read[7] ?? "";
        return isAChainRole(owner) ? [] : [`owner ${kind} ${object} ${owner}`];
      });
      expect(theirs).toContain("owner schema os_chain postgres");
      expect(linesOfKind(realText(), "owner")).toEqual(sortedByBytes(theirs));
    });
  });

  describe("B.3 the real text's grant … to PUBLIC lines outside are the measurement taken before any code existed (§3 fact 4), less the 22 the chain closed (piece 7b)", () => {
    const outside = (): Grant[] => publicOutside(realText());
    const objectsOf = (kind: string, schema: string): string[] => [...new Set(outside().filter((grant) => countedAs(grant) === `${kind} ${schema}`).map((grant) => grant.object))];

    it(`${PUBLIC_OUTSIDE_TOTAL} of them, none with a grant option — and PUBLIC holds nothing on the new side`, () => {
      expect(Object.values(PUBLIC_OUTSIDE).reduce((sum, count) => sum + count, 0)).toBe(PUBLIC_OUTSIDE_TOTAL);
      expect(outside().length).toBe(PUBLIC_OUTSIDE_TOTAL);
      expect(outside().filter((grant) => grant.option !== "f")).toEqual([]);
      expect(grantsOf(realText()).filter((grant) => grant.grantee === "PUBLIC").length).toBe(PUBLIC_OUTSIDE_TOTAL);
    });

    it("counted by kind and schema as the measurement counted them", () => {
      const counted: Record<string, number> = {};
      for (const grant of outside()) counted[countedAs(grant)] = (counted[countedAs(grant)] ?? 0) + 1;
      expect(counted).toEqual(PUBLIC_OUTSIDE);
    });

    it("CONNECT on four databases and TEMPORARY on two; USAGE on four languages; USAGE on the schemas public and net, and on no other", () => {
      const said = (kind: string): string[] => outside().filter((grant) => grant.kind === kind).map((grant) => `${grant.object} ${grant.privilege}`);
      expect(said("database")).toEqual(["_supabase CONNECT", "_supabase TEMPORARY", "postgres CONNECT", "postgres TEMPORARY", "template0 CONNECT", "template1 CONNECT"]);
      expect(said("language")).toEqual(["c USAGE", "internal USAGE", "plpgsql USAGE", "sql USAGE"]);
      expect(said("schema")).toEqual(["net USAGE", "public USAGE"]);
    });

    it("in public: EXECUTE on the 23 invoker functions of the old application, named — the installer's — and on 118 more, the platform superuser's; on no definer function: none of the 22 the chain closed is named by any line", () => {
      const ofPublic = outside().filter((grant) => countedAs(grant) === "function public");
      expect(ofPublic.filter((grant) => grant.privilege !== "EXECUTE")).toEqual([]);
      const by = (grantor: string): string[] => ofPublic.filter((grant) => grant.grantor === grantor).map((grant) => grant.object);
      expect(INVOKERS_OF_THE_OLD_APPLICATION.length).toBe(23);
      expect(by("postgres")).toEqual([...INVOKERS_OF_THE_OLD_APPLICATION].sort());
      expect(by("supabase_admin").length).toBe(VECTOR_FUNCTIONS);
      expect(ofPublic.length).toBe(23 + VECTOR_FUNCTIONS);
      // Handed by name to the old system's roles, on objects outside: no item §4 makes a line of. So no line at all.
      expect(DEFINERS_OF_THE_OLD_APPLICATION.length).toBe(22);
      expect(bodyOf(realText()).filter((line) => DEFINERS_OF_THE_OLD_APPLICATION.some((closed) => line.includes(closed)))).toEqual([]);
    });

    it("in net: every privilege on http_request_queue and _http_response, three on the queue's sequence, EXECUTE on ten functions — http_delete and worker_restart among them, http_get and http_post not", () => {
      const privilegesOn = (object: string): string[] => outside().filter((grant) => grant.kind === "relation" && grant.object === object).map((grant) => grant.privilege);
      expect(privilegesOn("net.http_request_queue")).toEqual([...EVERY_TABLE_PRIVILEGE]);
      expect(privilegesOn("net._http_response")).toEqual([...EVERY_TABLE_PRIVILEGE]);
      expect(privilegesOn("net.http_request_queue_id_seq")).toEqual(["SELECT", "UPDATE", "USAGE"]);
      expect(objectsOf("function", "net")).toEqual([...NET_FUNCTIONS]);
      expect(outside().filter((grant) => /^net\.http_(get|post)\(/.test(grant.object))).toEqual([]);
    });

    it("unusable for want of the schema's USAGE, and lines all the same: functions of auth, extensions, graphql_public, pgboss and realtime, and SELECT on two views of extensions", () => {
      expect(objectsOf("function", "auth")).toEqual(["auth.email()", "auth.jwt()", "auth.role()", "auth.uid()"]);
      expect(objectsOf("function", "graphql_public")).toEqual(["graphql_public.graphql(text,text,jsonb,jsonb)"]);
      expect(objectsOf("function", "pgboss").length).toBe(5);
      expect(objectsOf("function", "extensions").length).toBe(54);
      expect(objectsOf("function", "realtime").length).toBe(15);
      expect(outside().filter((grant) => countedAs(grant) === "relation extensions").map((grant) => `${grant.object} ${grant.privilege}`)).toEqual([
        "extensions.pg_stat_statements SELECT",
        "extensions.pg_stat_statements_info SELECT",
      ]);
    });
  });
}
