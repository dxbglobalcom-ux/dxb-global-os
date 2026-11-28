import { describe, expect, it } from "vitest";
import { realText } from "../fixtures/text-check.ts";
import { EVERY_TABLE_PRIVILEGE, bodyOf, grantsOf, isOnTheNewSide, schemaOf, type Grant } from "../fixtures/text-form.ts";
import { DEFINERS_OF_THE_OLD_APPLICATION, INVOKERS_OF_THE_OLD_APPLICATION, NET_FUNCTIONS, PUBLIC_OUTSIDE, PUBLIC_OUTSIDE_TOTAL, VECTOR_FUNCTIONS } from "../fixtures/text-measured.ts";

// SPEC §6 B.3, moved out of text-real.ts word for word when that file passed the repository's size limit (piece 7b):
// PUBLIC's lines outside the new side in expected/real.separation.txt, against the measurement of §3 fact 4.

/** PUBLIC's items on objects outside the new side: §3 fact 4's subject. */
const publicOutside = (text: string): Grant[] => grantsOf(text).filter((grant) => grant.grantee === "PUBLIC" && !isOnTheNewSide(grant.kind, grant.object));

/** A grant counted as §3 fact 4 counts: by its kind, and by its object's schema where the kind stands in one. */
const countedAs = ({ kind, object }: Grant): string => (kind === "schema" || schemaOf(kind, object) === undefined ? kind : `${kind} ${schemaOf(kind, object)}`);

export function theRealTextsPublicLinesOutside(): void {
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
