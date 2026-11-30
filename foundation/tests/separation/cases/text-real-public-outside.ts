import { describe, expect, it } from "vitest";
import { realText } from "../fixtures/text-check.ts";
import { EVERY_TABLE_PRIVILEGE, bodyOf, grantsOf, isOnTheNewSide, schemaOf, type Grant } from "../fixtures/text-form.ts";
import { NET_FUNCTIONS, PUBLIC_OUTSIDE, PUBLIC_OUTSIDE_TOTAL } from "../fixtures/text-measured.ts";

// SPEC §6 B.3, moved out of text-real.ts word for word when that file passed the repository's size limit (piece 7b):
// PUBLIC's lines outside the new side in expected/real.separation.txt, against the measurement of §3 fact 4.

/** PUBLIC's items on objects outside the new side: §3 fact 4's subject. */
const publicOutside = (text: string): Grant[] => grantsOf(text).filter((grant) => grant.grantee === "PUBLIC" && !isOnTheNewSide(grant.kind, grant.object));

/** A grant counted as §3 fact 4 counts: by its kind, and by its object's schema where the kind stands in one. */
const countedAs = ({ kind, object }: Grant): string => (kind === "schema" || schemaOf(kind, object) === undefined ? kind : `${kind} ${schemaOf(kind, object)}`);

export function theRealTextsPublicLinesOutside(): void {
  describe("B.3 the real text's grant … to PUBLIC lines outside are the measurement of the bench (§3 fact 4)", () => {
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

    it("in public: the schema's USAGE and nothing in it — the schema holds no relation and no routine — and no line of any kind names an object of public", () => {
      expect(outside().filter((grant) => schemaOf(grant.kind, grant.object) === "public").map((grant) => `${grant.kind} ${grant.object} ${grant.privilege}`)).toEqual(["schema public USAGE"]);
      expect(bodyOf(realText()).filter((line) => line.includes(" public."))).toEqual([]);
    });

    it("in net: every privilege on http_request_queue and _http_response, three on the queue's sequence, EXECUTE on ten functions — http_delete and worker_restart among them, http_get and http_post not", () => {
      const privilegesOn = (object: string): string[] => outside().filter((grant) => grant.kind === "relation" && grant.object === object).map((grant) => grant.privilege);
      expect(privilegesOn("net.http_request_queue")).toEqual([...EVERY_TABLE_PRIVILEGE]);
      expect(privilegesOn("net._http_response")).toEqual([...EVERY_TABLE_PRIVILEGE]);
      expect(privilegesOn("net.http_request_queue_id_seq")).toEqual(["SELECT", "UPDATE", "USAGE"]);
      expect(objectsOf("function", "net")).toEqual([...NET_FUNCTIONS]);
      expect(outside().filter((grant) => /^net\.http_(get|post)\(/.test(grant.object))).toEqual([]);
    });

    it("unusable for want of the schema's USAGE, and lines all the same: functions of auth, extensions, graphql_public and realtime, and SELECT on two views of extensions", () => {
      expect(objectsOf("function", "auth")).toEqual(["auth.email()", "auth.jwt()", "auth.role()", "auth.uid()"]);
      expect(objectsOf("function", "graphql_public")).toEqual(["graphql_public.graphql(text,text,jsonb,jsonb)"]);
      expect(objectsOf("function", "extensions").length).toBe(54);
      expect(objectsOf("function", "realtime").length).toBe(15);
      expect(outside().filter((grant) => countedAs(grant) === "relation extensions").map((grant) => `${grant.object} ${grant.privilege}`)).toEqual([
        "extensions.pg_stat_statements SELECT",
        "extensions.pg_stat_statements_info SELECT",
      ]);
    });
  });
}
