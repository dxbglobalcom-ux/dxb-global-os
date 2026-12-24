import { expect, test } from "vitest";
import { Fixture, response, text, user, result, noNotes } from "./fixtures";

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
    // CONTRACT? §5.5 R2 reversed markers. Name RUN NOTES, the first marker encountered out of order.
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
