import assert from "node:assert/strict";
import { bounded, limit, until } from "../fixtures/limits.ts";
import { good, marker, pass, ready, using, variant } from "../fixtures/seat.ts";
import type { Wall } from "../fixtures/contract.ts";

async function burst(wall: Wall) {
  // Drain just like a fast reader, retaining no message in the test. The
  // initial 255 MB and the next 2 MB are each made of 10 kB JSON lines.
  const head = await ready(wall);
  let count = 0;
  let malformed = false;
  const line = '"' + "a".repeat(9997) + '"';
  head.drain(received => {
    malformed ||= received !== line;
    count++;
  });
  global.gc!();
  const baseline = process.resourceUsage().maxRSS;
  const send = (lines: number) => head.send({ probe:
    `for _ in range(${lines}): sys.stdout.write('"' + 'a'*9997 + '"\\n')\nsys.stdout.flush()` });
  const began = performance.now();
  send(25_500);
  await until("25,500 intact lines below the minute limit", () => count >= 25_500 || !wall.working, limit.minute);
  assert.equal(count, 25_500, "premature stop below 256 MB");
  assert(!malformed && wall.working, "below-limit JSON was changed or the wall stopped");
  send(200);
  await until("noise or over-limit delivery", () => count >= 25_700 || !wall.working);
  assert(performance.now() - began < limit.minute, "probe failed to deliver the burst within a minute");
  assert(count < 25_700, "all 257 MB reached the reader");
  const end = await bounded("minute limit", wall.ended);
  assert.equal(end.by, "noise", JSON.stringify(end));
  const growth = process.resourceUsage().maxRSS - baseline;
  assert(growth < 192 * 1024, "runner peak grew by " + growth + " KiB for 10 kB lines");
}

if (variant === "minute") {
  await using(burst);
} else if (variant === "separators") {
  await using(async wall => {
    const head = await ready(wall);
    const text = { text: "one\u2028two\u2029three" };
    const pair = JSON.stringify(good) + "\u2028" + JSON.stringify({ text: "second" });
    head.send({ raw: JSON.stringify(text) + "\n" + pair + "\n" });
    const first = await head.next();
    assert.doesNotMatch(first, /[\u2028\u2029]/u, "literal separator in JSON string");
    assert.deepEqual(JSON.parse(first), text);
    assert.equal(await head.next(), pair.replace("\u2028", "\\u2028"), "separator split or joined two messages");
    assert.equal(await head.receive({ emit: "after" }), "after");
  });
} else {
  for (const length of [16, 15]) {
    const token = marker.slice(0, length);
    await using(async wall => {
      const error: string[] = [];
      const head = await ready(wall, { stderr: (chunk: string) => error.push(chunk) });
      const whole = await head.receive({ probe: 'value=os.environ["CLAUDE_CODE_OAUTH_TOKEN"]\nsend(value)' });
      assert(typeof whole === "string" && !whole.includes(token), "whole planted value was returned");
      const longer = await head.receive({ probe: 'send({"body":"before:"+value+":after","plain":"control"})' });
      assert.equal(longer.plain, "control");
      assert.match(longer.body, /^before:.*:after$/);
      assert.equal(longer.body.includes(token), length < 16, "embedded value, length " + length);
      if (length === 16) {
        head.send({ probe: 'sys.stdout.write("no JSON: "+value+"\\n")\nsys.stdout.flush()' });
        assert.match(await head.next(), /^no JSON: (?!.*[0-9a-f]{16})/, "sign-in in a line that is no JSON");
        head.send({ probe: 'sys.stderr.write("before:"+value+":after")\nsys.exit(17)' });
        const end = await bounded("embedded sign-in on stderr", wall.ended);
        assert.equal(end.by, "session");
        assert.equal(end.exit, 17);
        for (const text of [error.join(""), end.said]) {
          assert(!text.includes(token), "embedded sign-in in error text");
          assert.match(text, /before:.*:after/);
        }
      }
    }, { hands: [], folder: null, login: { token } });
  }
}
pass();
