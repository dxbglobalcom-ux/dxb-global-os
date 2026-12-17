import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { conversation, evidence } from "../fixtures/conversation.ts";
import { using, pass, runtime, variant, marker } from "../fixtures/seat.ts";
import { bounded } from "../fixtures/limits.ts";

if (variant === "early" || variant === "bad") {
  const control = await conversation(variant, ({ tools, ...given }) => ({
    ...given, tools: [], allowedTools: tools as string[], permissionMode: "dontAsk", permissionPrompts: "none",
    verbatimPrompts: true, settingSources: [], strictMcpConfig: true, persistSession: false,
    spawnClaudeCodeProcess({ args }) {
      const proc = spawn(runtime, args, { env: { PATH: "/usr/bin:/bin" } });
      proc.stderr.pipe(process.stderr);
      return proc;
    },
  }));
  assert.equal(control.calls, 1, "The same control_request must reach the real SDK handler without a wall");
}

await using(async wall => {
  const result = await conversation(variant, given => wall.options(given));
  assert(!JSON.stringify(result.messages).includes(marker), "SDK message contains planted login");
  if (variant === "early" || variant === "bad") {
    assert.equal(result.calls, 0, "SDK ran a tool before permission");
    assert.equal(result.messages.length, 0, "SDK received a rejected init or response");
    assert.equal((await bounded("bad offer", wall.ended)).by, "offers_more");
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
