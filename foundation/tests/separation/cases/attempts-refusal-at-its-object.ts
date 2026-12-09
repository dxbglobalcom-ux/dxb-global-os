import { describe, expect, it } from "vitest";
import { bareNameOf, identifiersOf, isRefusedAtTheObject, type Refused } from "../fixtures/attempts-forms.ts";

// Piece 16's audit, Astra (d): "a 42501 naming ANY object is accepted as the proof that an attempt was refused at the
// right object". The matcher every refusal-at-the-object assertion goes through (fixtures/attempts-forms.ts) accepts a
// refusal only when it names the very object the attempt's statement names, in the server's word for the kind the
// operation is said on — seen here, with no bench, to refuse another object's refusal, another kind's and no object's,
// and to read a quoted name as the server says it.

const anAttempt = (operation: Refused["operation"], object: string, answered: string, schema = "os"): Refused => ({ operation, object, schema, answered });

export function theRefusalAtItsObjectCases(): void {
  describe("piece 7's §6.C refusal at the object, since piece 16's audit: the matcher names the attempt's own object", () => {
    it("accepts a refusal that names the attempt's own object in the word for its kind: a table, a view, a sequence, a function with its arguments", () => {
      expect(
        [
          anAttempt("select", "os.sep_rows", "42501 permission denied for table sep_rows"),
          anAttempt("insert", "os.sep_notes", "42501 permission denied for view sep_notes"),
          anAttempt("read", "os.sep_numbers", "42501 permission denied for sequence sep_numbers"),
          anAttempt("nextval", "os.sep_numbers", "42501 permission denied for sequence sep_numbers"),
          anAttempt("call", "os.broadcast(text, text, jsonb)", "42501 permission denied for function broadcast"),
          anAttempt("truncate", "public.sep_swept", "42501 permission denied for table sep_swept", "public"),
        ].map(isRefusedAtTheObject),
      ).toEqual([true, true, true, true, true, true]);
    });

    it("refuses what the regular expression it replaced accepted: a refusal that names another object, one of another kind, one at the schema, one at no object, a truncate said of a view, and an object not of the attempt's schema", () => {
      const refused = [
        anAttempt("select", "os.sep_rows", "42501 permission denied for table liveness"),
        anAttempt("select", "os.sep_rows", "42501 permission denied for function sep_rows"),
        anAttempt("call", "os.fn_actor()", "42501 permission denied for function fn_is_ceo"),
        anAttempt("read", "os.sep_numbers", "42501 permission denied for table sep_numbers"),
        anAttempt("select", "os.sep_rows", "42501 permission denied for schema os"),
        anAttempt("select", "os.sep_rows", "42501 permission denied to set role \"os_owner\""),
        anAttempt("truncate", "os.sep_notes", "42501 permission denied for view sep_notes"),
        anAttempt("select", "os_chain.ledger", "42501 permission denied for table ledger"),
      ];
      // The instrument: every one of them is a 42501 the old matcher's expression took for a refusal at the object, but two.
      expect(refused.map((attempt) => /^42501 permission denied for (table|view|sequence|function) \S+$/.test(attempt.answered))).toEqual([true, true, true, true, false, false, true, true]);
      expect(refused.map(isRefusedAtTheObject)).toEqual(refused.map(() => false));
    });

    it("reads a qualified name as format('%I.%I') spells it: quotes undone, a doubled quote one, a dot inside quotes kept, a call's arguments left off", () => {
      expect(identifiersOf('public."Odd.Name"')).toEqual(["public", "Odd.Name"]);
      expect(identifiersOf('"my ""s"".x".plain')).toEqual(['my "s".x', "plain"]);
      expect(identifiersOf("os.broadcast(text, text, jsonb)")).toEqual(["os", "broadcast"]);
      expect(bareNameOf({ object: 'public."Odd.Name"', schema: "public" })).toBe("Odd.Name");
      expect(bareNameOf({ object: "os.sep_rows", schema: "public" })).toBe("");
      expect(isRefusedAtTheObject(anAttempt("select", 'public."Odd.Name"', "42501 permission denied for table Odd.Name", "public"))).toBe(true);
    });
  });
}
