import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { conversation, evidence } from "../fixtures/conversation.ts";
import { using, pass, runtime, toolChange, variant, marker } from "../fixtures/seat.ts";
import { bounded } from "../fixtures/limits.ts";

const premature = variant === "early" || variant === "bad";
if (premature || variant === "hidden") {
  const control = await conversation(variant, ({ tools, ...given }) => ({
    ...given, tools: [], allowedTools: tools as string[], permissionMode: "dontAsk", permissionPrompts: "none",
    verbatimPrompts: true, settingSources: [], strictMcpConfig: true, persistSession: false,
    spawnClaudeCodeProcess({ args }) {
      const proc = spawn(runtime, args, { env: { PATH: "/usr/bin:/bin" } });
      proc.stderr.pipe(process.stderr);
      return proc;
    },
  }));
  if (variant === "hidden") {
    assert.equal(control.hidden, 1, "control: SDK did not reach the unlisted handler after touch");
    assert.equal(evidence(control).request_id, "hidden");
  }
  assert.equal(control.calls, 1, "The same control_request must reach the real SDK handler without a wall");
}

await using(async wall => {
  const result = await conversation(variant, given => wall.options(given));
  assert(!JSON.stringify(result.messages).includes(marker), "SDK message contains planted login");
  if (variant === "hidden") {
    assert.equal(result.calls, 1, "the granted touch must run before hidden");
    assert.equal(result.hidden, 0, "the SDK invoked the ungranted hidden handler");
    const end = await bounded("ungranted tools/call", wall.ended);
    assert.equal(end.by, "offers_more", JSON.stringify(end));
    assert.match(end.said, /\bmcp__desk__hidden\b/, "missing full name of ungranted call: " + end.said);
    assert.equal(wall.working, false);
  } else if (premature) {
    assert.equal(result.calls, 0, "SDK ran a tool before permission");
    assert.equal(result.messages.length, 0, "SDK received a rejected init or response");
    const end = await bounded("bad offer", wall.ended);
    assert.equal(end.by, "offers_more", JSON.stringify(end));
    if (variant === "early") assert.match(end.said, /\bmcp__desk__touch\b/, "missing early call: " + end.said);
    else toolChange(end.said, "+", "Bash");
  } else {
    const reply = evidence(result);
    if (variant === "good") {
      assert.equal(result.calls, 1);
      assert.equal(reply.response.mcp_response.result.content[0].text, "reached");
    } else {
      assert.equal(result.calls, 0);
      assert.equal(reply.request_id, variant);
      assert.equal(reply.subtype, "error", JSON.stringify(reply));
    }
  }
});
pass();
