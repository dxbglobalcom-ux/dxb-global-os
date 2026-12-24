import { expect, test } from "vitest";
import { Fixture, base, response, text, user, result, noNotes } from "./fixtures";

const args = ["result", "--agent", "r"];
const first = "=== RESULT ===", last = "=== RUN NOTES ===";
test("R1 collect all text blocks of only the final message", () => {
  const t = new Fixture();
  t.raw("r", [
    user,
    response("early", [text(result("Early."))], {}, "10:00", "end_turn"),
    ...[first + "\nFirst half.", "Second half.", last + "\nnote"].map(s => response("final", [text(s)], {}, "10:05", "end_turn"))
  ]);
  expect(t.ok(...args)).toBe("First half.\nSecond half.\n");
  expect(t.ok(...args, "--part", "notes")).toBe("note\n");
});

test("R2 absent, repeated, reversed and empty markers", () => {
  const t = new Fixture();
  for (const [final, marker] of [
    ["answer\n" + last + "\nnote", first],
    [noNotes, last],
    [first + "\n" + result("twice"), first],
    [last + "\nnote\n" + first + "\nanswer", last],
    [result("    "), first]
  ]) {
    t.agent("r", { final });
    t.command(args, "E_MARKER", [marker]);
  }
});

test("R3 inline marker is not a marker", () => {
  const t = new Fixture();
  t.agent("r", { final: "Under === RESULT === I write" });
  t.command(args, "E_MARKER", [first]);
});

test("R4 unfinished text is withheld", () => {
  const t = new Fixture();
  t.agent("r", { unfinished: true });
  t.command(args, "E_UNFINISHED");
});

test("R5 protect all parts and descendants before checking completion", () => {
  const t = base(6, { runs: { un1: { child: {} } } });
  t.add("later", "un", 3, "12:10", { unfinished: true });
  for (const options of [
    ["--agent", "uo1"], ["--agent", "uo1", "--part", "notes"], ["--transcript", t.transcript("un1")],
    ["--agent", "later"], ["--agent", "un1kid"], ["--agent", "j3", "--part", "reply"]
  ]) t.command(["result", ...options], "E_UNSEEN");
  expect(t.ok("result", "--agent", "sn1")).toBe("Result of seen run 4.\n");
  expect(t.ok("result", "--agent", "j1", "--part", "reply")).toBe(t.replies.j1 + "\n");
  t.run("close", "--why", "done");
  expect(t.ok("result", "--agent", "uo1")).toBe("Result of unseen run 1.\n");
});
