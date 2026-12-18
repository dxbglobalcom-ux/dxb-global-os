import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { THE_ROOT } from "./fixtures/the-root.ts";
import {
  THE_BYTES_AT_FILE_ELEVEN,
  THE_CHECKS_END,
  THE_CHECKS_END_NOT_VALID,
  THE_ELEVEN_SCHEMA_FILES,
  THE_RULE_AS_0008_WROTE_IT,
  THE_SERVICE_BRANCH,
  THE_SERVICE_BRANCH_ASKING_AN_AGENT,
  THE_TEN,
  THE_TEXT_AT_FILE_ELEVEN,
  THE_TRUE_FILES_HASH,
  aCopyOfTheWholeRoot,
  ledgerTwelve,
  theChainAtFileEleven,
  theRulesLine,
  whereTheCopyDiffers,
} from "./fixtures/the-rows-that-stand.ts";

// Piece 18's SPEC §5 T3, the half that needs no instance: what its files on an instance stand on, held to disk — the
// text of the chain's form at file 11 (the real snapshot's committed text as this system's last commit before piece 18
// holds it, taken by `git show HEAD:foundation/tests/snapshot/expected/real.snapshot.txt` and kept as an expected text of
// this directory), the hand-listed root of the chain as it stood at file 11 and the bytes it reads — its function and
// vocabulary files pinned by their hashes as they stood at file 11, its schema files by the ledger lines of that text —
// and the copies the two red twins deliver. Nothing started, nothing connected; the roots are temporary directories of
// the system's, removed when the file ends.

/** Every file under a directory, by its path from it, sorted. */
function filesUnder(directory: string, under = ""): string[] {
  return readdirSync(join(directory, under), { withFileTypes: true })
    .flatMap((entry) => (entry.isDirectory() ? filesUnder(directory, join(under, entry.name)) : [join(under, entry.name)]))
    .sort();
}

const sameBytes = (one: string, other: string): boolean => readFileSync(one).equals(readFileSync(other));

/** A snapshot line's first four words: `ledger <position> <file> <kind>`. */
const opening = (line: string): string => line.split(" ").slice(0, 4).join(" ");

/** The rule's line of a snapshot text. */
const theRulesLines = (lines: readonly string[]): string[] => lines.filter((line) => line.startsWith("constraint os.principals principals_stands_for_check "));

/** The principal rule 0020 leaves in the real snapshot. */
const THE_RULE_AS_0020_REWRITES_IT =
  "CHECK ((((kind = 'external'::text) = (contact_id IS NOT NULL)) AND\\nCASE kind\\n    WHEN 'service'::text THEN ((login IS NOT NULL) AND (sign_in IS NULL) AND (agent_id IS NULL))\\n    WHEN 'human'::text THEN ((login IS NULL) AND (agent_id IS NULL))\\n    WHEN 'agent'::text THEN ((agent_id IS NOT NULL) AND (login IS NULL) AND (sign_in IS NULL))\\n    WHEN 'external'::text THEN ((login IS NULL) AND (sign_in IS NULL) AND (agent_id IS NULL))\\n    ELSE false\\nEND))";

describe("piece 18 — the first change over rows that stand, without the bench: the text of the chain's form at file 11, the hand-listed root and the bytes it reads, and the twins' copies", () => {
  afterAll(() => {
    removeTheChainRoots();
  });

  it("T3 the text of the chain's form at file 11 — foundation/tests/workers/expected/the-chain-at-file-11.snapshot.txt — says what it is: its first line snapshot-format 1; 1018 lines, the text ending with its last; its ledger lines exactly positions 0 to 11 — its own row and the eleven schema files, by name and kind — each byte-equal to that line of today's committed text, which alone holds ledger 12 to 20; no line names one of the ten tables or agent_id, where today's names each; its rule's line principals_stands_for_check as 0008 wrote it, where today's holds the rule as 0020 rewrites it and ledger 12 with the true 0012's hash", () => {
    const text = readFileSync(THE_TEXT_AT_FILE_ELEVEN, "utf8");
    const lines = text.split("\n");
    const todaysLines = readFileSync(EXPECTED_REAL, "utf8").split("\n");
    expect(lines[0]).toBe("snapshot-format 1");
    expect(text.endsWith("\n"), "the text ends with its last line's end").toBe(true);
    expect(lines.length - 1, "lines").toBe(1018);
    const ledger = lines.filter((line) => line.startsWith("ledger "));
    expect(ledger.map(opening)).toEqual([
      "ledger 0 (ledger) ledger",
      "ledger 1 0001-roles.sql schema",
      "ledger 10 0010-who-is-dealt-with.sql schema",
      "ledger 11 0011-accounts.sql schema",
      "ledger 2 0002-os.sql schema",
      "ledger 3 0003-definer-functions-closed.sql schema",
      "ledger 4 0004-liveness.sql schema",
      "ledger 5 0005-broadcast.sql schema",
      "ledger 6 0006-clock.sql schema",
      "ledger 7 0007-clock-engine.sql schema",
      "ledger 8 0008-principals.sql schema",
      "ledger 9 0009-his-sign-in.sql schema",
    ]);
    const todaysLedger = todaysLines.filter((line) => line.startsWith("ledger "));
    expect(ledger.filter((line) => !todaysLedger.includes(line)), "a ledger line at file 11 that today's text does not hold byte for byte").toEqual([]);
    expect(todaysLedger.filter((line) => !ledger.includes(line)).map(opening)).toEqual([
      "ledger 12 0012-who-works.sql schema",
      "ledger 13 0013-the-menu-and-the-register.sql schema",
      "ledger 14 0014-what-stands-fixed.sql schema",
      "ledger 15 0015-what-the-system-tells.sql schema",
      "ledger 16 0016-jobs-parts-and-the-law.sql schema",
      "ledger 17 0017-runs-and-the-claim.sql schema",
      "ledger 18 0018-the-desk.sql schema",
      "ledger 19 0019-memory.sql schema",
      "ledger 20 0020-the-birth.sql schema",
      "ledger 21 0021-the-halal-screen.sql schema",
      "ledger 22 0022-what-a-job-makes.sql schema",
      "ledger 23 0023-the-outward-path.sql schema",
    ]);
    const namesOneOfThem = (line: string): boolean => new RegExp(`\\b(${THE_TEN.join("|")}|agent_id)\\b`).test(line);
    expect(lines.filter(namesOneOfThem), "a line of the ten tables or of agent_id at file 11").toEqual([]);
    // The instrument: the same test finds each of them in today's text.
    expect([...THE_TEN, "agent_id"].filter((name) => !todaysLines.some((line) => new RegExp(`\\b${name}\\b`).test(line)))).toEqual([]);
    expect(theRulesLines(lines)).toEqual([theRulesLine("t", THE_RULE_AS_0008_WROTE_IT)]);
    expect(theRulesLines(todaysLines)).toEqual([theRulesLine("t", THE_RULE_AS_0020_REWRITES_IT)]);
    expect(todaysLedger.filter((line) => line.startsWith("ledger 12 "))).toEqual([ledgerTwelve(THE_TRUE_FILES_HASH)]);
  });

  it("T3 the hand-listed root of the chain as it stood at file 11 holds exactly its eleven schema files, four function files and three vocabulary files, by name, each byte-equal to db/'s file of that name — and nothing else: db/'s files numbered after 0011, 0012 and 0013 among them, do not reach it", () => {
    const root = theChainAtFileEleven();
    const held = filesUnder(root);
    expect(held).toEqual([
      "functions/broadcast.sql",
      "functions/fn_actor.sql",
      "functions/fn_is_ceo.sql",
      "functions/liveness_beat.sql",
      "reference/channel_kinds.json",
      "reference/platforms.json",
      "reference/relationship_kinds.json",
      "schema/0001-roles.sql",
      "schema/0002-os.sql",
      "schema/0003-definer-functions-closed.sql",
      "schema/0004-liveness.sql",
      "schema/0005-broadcast.sql",
      "schema/0006-clock.sql",
      "schema/0007-clock-engine.sql",
      "schema/0008-principals.sql",
      "schema/0009-his-sign-in.sql",
      "schema/0010-who-is-dealt-with.sql",
      "schema/0011-accounts.sql",
    ]);
    expect(held.filter((path) => !sameBytes(join(root, path), join(REAL_ROOT, path))), "a file of the root that is not db/'s byte for byte").toEqual([]);
    expect(filesUnder(REAL_ROOT).filter((path) => !held.includes(path))).toEqual(expect.arrayContaining(["schema/0012-who-works.sql", "schema/0013-the-menu-and-the-register.sql"]));
  });

  it("T3 the root's four function files and three vocabulary files are the bytes that stood at file 11: each, by name, hashed SHA-256 and equal to its literal (fixtures/the-rows-that-stand.ts) — red by name when one is not, the root then no longer the chain as it stood at file 11, and the piece that changes such a file gives this root the earlier bytes as a fixture; the literals name exactly those seven files of the root. The eleven schema files need no literal: the ledger lines of the text at file 11 carry their hashes — each schema file of the root hashes to the hash its ledger line carries", () => {
    const root = theChainAtFileEleven();
    const hashOf = (path: string): string => createHash("sha256").update(readFileSync(join(root, path))).digest("hex");
    const held = filesUnder(root);
    expect(Object.keys(THE_BYTES_AT_FILE_ELEVEN).sort(), "the literals name the root's function and vocabulary files").toEqual(held.filter((path) => !path.startsWith("schema/")));
    const notThose = Object.entries(THE_BYTES_AT_FILE_ELEVEN)
      .filter(([path, hash]) => hashOf(path) !== hash)
      .map(([path]) => path);
    expect(notThose, "a file whose bytes are no longer those that stood at file 11: the root is then no longer the chain as it stood at file 11 — the piece that changes it gives this root the earlier bytes as a fixture").toEqual([]);
    const carried = new Map(
      readFileSync(THE_TEXT_AT_FILE_ELEVEN, "utf8")
        .split("\n")
        .filter((line) => line.startsWith("ledger "))
        .map((line) => line.split(" "))
        .map(([, , file, , hash]) => [String(file), String(hash)] as const),
    );
    expect(THE_ELEVEN_SCHEMA_FILES.map((name) => `${name} ${hashOf(join("schema", name))}`)).toEqual(THE_ELEVEN_SCHEMA_FILES.map((name) => `${name} ${String(carried.get(name))}`));
  });

  it("T3 each red twin's copy is the whole root — every file of db/ under the same path — byte for byte but its 0012-who-works.sql, which differs from the true file in exactly one line: twin one's, line 86, the service branch asking an agent; twin two's, line 90, the rewritten check added not valid; and a copy with no line changed differs nowhere — the instrument", () => {
    const whole = filesUnder(THE_ROOT);
    for (const [from, to, at] of [
      [THE_SERVICE_BRANCH, THE_SERVICE_BRANCH_ASKING_AN_AGENT, 86],
      [THE_CHECKS_END, THE_CHECKS_END_NOT_VALID, 90],
    ] as const) {
      const copy = aCopyOfTheWholeRoot(from, to);
      expect(filesUnder(copy), to).toEqual(whole);
      expect(whole.filter((path) => !sameBytes(join(copy, path), join(THE_ROOT, path))), to).toEqual(["schema/0012-who-works.sql"]);
      expect(whereTheCopyDiffers(copy)).toEqual([`${at} ${from} → ${to}`]);
    }
    expect(whereTheCopyDiffers(aCopyOfTheWholeRoot("a line 0012 does not hold", "-- written nowhere"))).toEqual([]);
  });
});
