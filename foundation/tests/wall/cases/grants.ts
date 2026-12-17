import assert from "node:assert/strict";
import { bounded } from "../fixtures/limits.ts";
import { good, pass, start, toolChange, using } from "../fixtures/seat.ts";

const outputFormat = { type: "json_schema", schema: { type: "object" } };
const listed = { ...good, tools: ["StructuredOutput"] };
for (const given of [true, false]) {
  await using(async wall => {
    const head = start(wall, given ? { outputFormat } : {});
    const valid = given ? listed : good;
    const label = given ? "required StructuredOutput" : "unrequested StructuredOutput";
    head.send({ emit: valid });
    const first = await Promise.race([head.next(), wall.ended]);
    assert.equal(typeof first, "string", label + " valid init failed: " + JSON.stringify(first));
    assert.deepEqual(JSON.parse(String(first)), valid);
    assert(wall.working, label);
    head.send({ emit: given ? good : listed });
    const end = await bounded(label, wall.ended);
    assert.equal(end.by, "offers_more", label + " " + JSON.stringify(end));
    toolChange(end.said, given ? "-" : "+", "StructuredOutput");
    await bounded(label + " output close", head.done);
    assert.deepEqual(head.lines, [], label + " bad init reached SDK");
  }, { hands: [], folder: null });
}
pass();
