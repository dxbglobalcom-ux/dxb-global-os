import { expect } from "vitest";
import type { Step } from "../../birth/fixtures/scene.ts";
import { call } from "../../runs/fixtures/stage.ts";
import { check, deny, make, risky, start } from "../fixtures/world.ts";
import { blank, blue, empty, inspect, send } from "../fixtures/versions.ts";

const header = "artifact 1\n";
const mixed = header + blue + " 4 A\n" + empty + " 0 Z-\n" + blue + " 4 _\n" +
  empty + " 0 a.z\n" + empty + " 0 a/b\n" + blue + " 4 z\n";
const limit = header + blue + " 2147483647 A\n" + blue + " 1 z\n";
const long = header + empty + " 0 " + "a".repeat(200) + "\n";
const many = header + Array.from({ length: 2000 }, (_, i) =>
  empty + " 0 m" + String(i).padStart(4, "0") + "\n").join("");

function invalid() {
  const lines = (...paths: string[]) => header + paths.map(path => empty + " 0 " + path + "\n").join("");
  return [
    null, "", header, blank.files.slice(header.length), "artifact 2\n" + empty + " 0 q\n",
    blank.files.slice(0, -1), blank.files + "\n", blank.files.replaceAll("\n", "\r\n"),
    lines("a", "Z"), lines("a", "a"), lines("x", "x-y", "x/y"), lines("a/b", "a/b.c", "a/b/c"),
    lines("a", "a/b"), lines("a", "b", "a"), lines("a".repeat(201)),
    ...["", "..", "/a", "a//b", ".env", "-a", " ", "ş", "q/", "a b", "a\\b", "a/..", "a/.b", "a/-b",
      "a:b", "a\tb"].map(path => lines(path)),
    ...["00", "01", "-1", "+1", "1.0", "1e2", " 1", "1 ", "1\t", "100000000000"]
      .map(size => header + blue + " " + size + " A\n"),
    ...[empty.slice(1), empty + "a", empty.toUpperCase(), "g" + empty.slice(1)].map(hash => header + hash + " 0 q\n"),
    many + empty + " 0 m2000\n", limit.replace(" 1 z", " 2 z"),
  ];
}

export function lists(test: Step) {
  check(test, "V1 Byte order, empty files, exact path, count and sum limits", async w => {
    const { run } = await start(w);
    for (const [number, name, files, hash] of [
      [1, "z", mixed, "9b6a756c9e9b1217a18a82f3036d2054249199f1805e51c3ea10168f82063ace"],
      [2, "0", limit, "c81b96eb86fef337d25dc6a4692e5e18be59aca611a2acdb1a5da92db09ec56c"],
      [3, "aa", long, "22175b5cff3b431b859c68a0c1b57c80c3027c4d989280d10cbbe48a29343623"],
      [4, "a".repeat(64), many, "00ac5e35b72ee19779f94c3e52a20e9928abdc4ee82688fe4c07391ee1dc8e1a"],
    ] as const) {
      expect(await make(w, run, name, 0, "🌐".repeat(200), files)).toBe(number);
      await inspect(w, run, number, { files, hash });
    }
  });

  check(test, "V2 One malformed list or path refuses the entire hand-in", async w => {
    const { run } = await start(w);
    for (const files of invalid()) await deny(w, call("artifact_put", run, "leaf", 0, "Page", files), "22023");
    expect(await make(w, run, "leaf", 0, "Page", blank.files)).toBe(1);
    await inspect(w, run, 1, blank);
  });

  check(test, "V2b A malformed 600001-byte list is refused (parse order untested)", async w => {
    const { run } = await start(w);
    const files = header.padEnd(600_001, "x");
    expect(Buffer.byteLength(files)).toBe(600_001);
    await deny(w, send(run, 0, files), "22023");
  });

  const third = "c/" + risky + ".txt";
  const files = (last: string) => header + ["a", "b", third, "d", last]
    .map(path => empty + " 0 " + path + "\n").join("");
  for (const [field, name, line, list, expected] of [
    ["name", risky, "Page", blank.files, /\bname\b/i],
    ["line", "page", risky, blank.files, /\b(line|about|description)\b/i],
    ["file 3 of 5", "page", "Page", files("e"), /\b(file|path)\s*#?\s*3\b/i],
    ["files 3 and 5", "page", "Page", files("e/" + risky), /\b(file|path)\s*#?\s*3\b/i],
  ] as const) {
    check(test, "V3b Private marker located without disclosure / " + field, async w => {
      const { run } = await start(w);
      const error = await deny(w, call("artifact_put", run, name, 0, line, list), "artifact.looks_secret");
      const reason = String(error.message).split("artifact.looks_secret:")[1];
      expect(reason).toMatch(expected);
      // A generic list of all possible fields would match the name and line individually.
      expect([/\bname\b/i, /\b(line|about|description)\b/i, /\b(files?|paths?)\b/i]
        .filter(location => location.test(reason))).toHaveLength(1);
      expect(JSON.stringify(error).includes(third)).toBe(false);
    });
  }

  check(test, "V3 Slug, base, line and private markers in each field", async w => {
    const { run } = await start(w);
    const put = (name: string | null, base: number | null, about: string | null) =>
      call("artifact_put", run, name, base, about, blank.files);
    for (const name of [null, "", "-", "hi-", "-hi", "hi--a", "A", "a_b", "a.b", "ş", "a".repeat(65)]) {
      await deny(w, put(name, 0, "Site"), "22023");
    }
    for (const base of [null, -1, 2147483647]) await deny(w, put("page", base, "Site"), "22023");
    for (const about of [null, "", " a", "a ", "e\nf", "e\tf", "e\u2029f", "\u200ba", "a\ufeff",
      "a\u{E0000}b", "a\u{E007F}b", "ş".repeat(201)]) await deny(w, put("page", 0, about), "22023");
    await deny(w, send(run, 2147483646), "artifact.moved_on");
    for (const q of [put(risky, 0, "Site"), put("page", 0, risky),
      send(run, 0, header + empty + " 0 a\n" + empty + " 0 z/" + risky + ".txt\n"),
      call("artifact_put", w.missing, "page", 0, risky, blank.files)]) {
      await deny(w, q, "artifact.looks_secret");
    }
    await deny(w, put(risky, -1, "Site"), "22023");
  });
}
