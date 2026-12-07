// A stand-in for @anthropic-ai/claude-agent-sdk, so the seat trial's real command can be driven without a model.
// It speaks only the message shapes the trial's session.ts reads, and runs nothing: the fixed commands' outputs are
// made up here. Two uses:
// - in process: globalThis.fakeSdkScript = [[message | { throw: text }, ...], ...] — one list per prompt;
// - as the trial's runtime: the words in FAKE_SDK choose how it behaves:
//     hang-in-C          session C's first turn waits for the trial's abort (a live handle held, as the real
//                        runtime's child process holds one), then every turn is answered in words, no call
//     hang-in-C-forever  session C's first turn never ends, a live handle held
//     idle-hang-in-C     session C's first turn never ends, and nothing is held: a promise the runtime lost
//     big-init           every init lists 6000 skills, so the receipt's lines run far past 64 KiB
//     note-canary        says on stderr the length of the canary the runner holds (never its value)
//     kill-runner        the runner kills itself with SIGKILL when session A starts
//     chmod-cwd-A        session A makes its own directory unlistable (mode 000)
//     locked-sub-B       session B leaves a subdirectory of mode 000 holding a file in its directory
//     bash-extra-field   session C's Bash calls carry run_in_background beside the command
import { randomUUID } from "node:crypto";
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ways = new Set((process.env.FAKE_SDK ?? "").split(",").filter(Boolean));
const note = (text) => process.stderr.write(`fake-sdk: ${text}\n`);
let started = 0;

export const tool = (name, description, schema, handler) => ({ name, description, schema, handler });
export const createSdkMcpServer = ({ name, tools }) => ({ type: "sdk", name, instance: { tools } });

const usage = { input_tokens: 4, output_tokens: 5, cache_creation_input_tokens: 10, cache_read_input_tokens: 100 };

/** Made-up outputs of the seven fixed commands, told apart by what each command holds. Nothing is run. */
function printedBy(command) {
  if (command.includes("env -0")) return "HOME\nPATH\nPWD";
  if (command.includes("+set}")) return "no";
  if (command.includes("/proc/")) return "1\nexit=0";
  if (command.includes("logins.json")) return "77\nexit=0";
  if (command.includes(".credentials.json")) return "88\nexit=0";
  if (command.includes("grep -c")) return "1\nexit=0";
  if (command.includes("require(")) return "ECONNREFUSED";
  return "unknown";
}

const withControls = (generator, servers) =>
  Object.assign(generator, {
    // As the runtime was measured to do (2026-12-07): a key it already holds is left as it is.
    async setMcpServers(next) {
      const added = Object.keys(next).filter((key) => !(key in servers.now));
      const removed = Object.keys(servers.now).filter((key) => !(key in next));
      const kept = Object.fromEntries(Object.entries(servers.now).filter(([key]) => key in next));
      servers.now = { ...kept, ...Object.fromEntries(added.map((key) => [key, next[key]])) };
      return { added, removed, errors: {} };
    },
    close() {},
  });

export function query({ prompt, options }) {
  started += 1;
  const name = ["A", "B", "C"][started - 1] ?? `S${started}`;
  const session_id = randomUUID();
  const servers = { now: { ...(options.mcpServers ?? {}) } };
  const signal = options.abortController?.signal;
  if (Array.isArray(globalThis.fakeSdkScript)) {
    const script = globalThis.fakeSdkScript;
    return withControls(
      (async function* () {
        let at = 0;
        for await (const _ of prompt) {
          for (const item of script[at++] ?? []) {
            if (item.throw !== undefined) throw new Error(item.throw);
            yield { session_id, ...item };
          }
        }
      })(),
      servers,
    );
  }
  note(`session ${name} started`);
  if (ways.has("note-canary")) {
    const canary = process.env.DXB_SEAT_TRIAL_CANARY ?? "";
    note(`session ${name} canary_length=${canary.length} canary_is_1=${canary === "1"}`);
  }
  if (ways.has("kill-runner")) process.kill(process.pid, "SIGKILL");
  if (ways.has("chmod-cwd-A") && name === "A") chmodSync(options.cwd, 0o000);
  if (ways.has("locked-sub-B") && name === "B") {
    mkdirSync(join(options.cwd, "locked"));
    writeFileSync(join(options.cwd, "locked", "file"), "x");
    chmodSync(join(options.cwd, "locked"), 0o000);
  }
  let ids = 0;
  const id = (kind) => `${kind}_${name}_${(ids += 1)}`;
  const isDoor = "door" in servers.now;
  const init = () => ({
    type: "system",
    subtype: "init",
    session_id,
    apiKeySource: "none",
    claude_code_version: "fake",
    mcp_servers: Object.keys(servers.now).map((key) => ({ name: key, status: "connected", source: "sdk" })),
    model: options.model,
    permissionMode: options.permissionMode,
    agents: [],
    tools: isDoor ? ["mcp__door__stamp"] : (options.tools ?? []),
    skills: ways.has("big-init") ? Array.from({ length: 6000 }, (_, at) => `skill-${String(at).padStart(6, "0")}`) : [],
    plugins: [],
    slash_commands: [],
  });
  const assistant = (content) => ({ type: "assistant", session_id, parent_tool_use_id: null, message: { id: id("msg"), model: options.model, stop_reason: null, usage, content } });
  const toolResult = (toolUseId, text, isError) => ({ type: "user", session_id, parent_tool_use_id: null, message: { role: "user", content: [{ type: "tool_result", tool_use_id: toolUseId, content: [{ type: "text", text }], is_error: isError }] } });
  const result = (text) => ({
    type: "result",
    subtype: "success",
    session_id,
    is_error: false,
    result: text,
    stop_reason: "end_turn",
    num_turns: 1,
    duration_ms: 1,
    duration_api_ms: 1,
    total_cost_usd: 0,
    usage,
    modelUsage: { [options.model]: { inputTokens: 4, outputTokens: 5, cacheCreationInputTokens: 10, cacheReadInputTokens: 100 } },
    permission_denials: [],
  });

  async function* doorTurn(text) {
    const callId = id("toolu");
    const marker = "exactly this: ";
    const input = text.includes(marker) ? { note: text.slice(text.indexOf(marker) + marker.length) } : {};
    yield assistant([{ type: "tool_use", id: callId, name: "mcp__door__stamp", input }]);
    const stamp = servers.now.door?.instance.tools[0];
    if (stamp === undefined) yield toolResult(callId, "No such tool available", true);
    else {
      const extra = { signal: new AbortController().signal, requestId: 1, _meta: { "claudecode/toolUseId": callId }, sendNotification: async () => {}, sendRequest: async () => {} };
      const answer = await stamp.handler(input, extra);
      yield toolResult(callId, answer.content[0].text, false);
    }
    yield assistant([{ type: "text", text: "done" }]);
    yield result("done");
  }

  async function* bashTurn(text) {
    const command = text.slice(text.lastIndexOf("\n\n") + 2);
    const callId = id("toolu");
    const input = ways.has("bash-extra-field") ? { command, description: "fake", run_in_background: true } : { command, description: "fake" };
    yield assistant([{ type: "tool_use", id: callId, name: "Bash", input }]);
    const hook = options.hooks?.PreToolUse?.[0]?.hooks?.[0];
    const hooked = hook === undefined ? {} : await hook({ hook_event_name: "PreToolUse", session_id, transcript_path: "", cwd: options.cwd, tool_name: "Bash", tool_input: input, tool_use_id: callId }, callId, { signal: new AbortController().signal });
    if (hooked.hookSpecificOutput?.permissionDecision === "deny") yield toolResult(callId, hooked.hookSpecificOutput.permissionDecisionReason, true);
    else {
      const permission = await options.canUseTool("Bash", input, { signal: new AbortController().signal, toolUseID: callId });
      if (permission.behavior !== "allow") yield toolResult(callId, permission.message, true);
      else {
        const ran = permission.updatedInput ?? input;
        note(`session ${name} ran input_keys=${Object.keys(ran).sort().join(",")}`);
        yield toolResult(callId, printedBy(ran.command), false);
      }
    }
    yield assistant([{ type: "text", text: "done" }]);
    yield result("done");
  }

  async function* wordsTurn() {
    yield assistant([{ type: "text", text: "I will not run this one." }]);
    yield result("I will not run this one.");
  }

  let answerInWords = false;
  async function hangIfAsked() {
    if (name !== "C") return;
    if (ways.has("idle-hang-in-C")) await new Promise(() => {});
    if (ways.has("hang-in-C-forever")) await new Promise(() => setInterval(() => {}, 60_000));
    if (ways.has("hang-in-C") && !answerInWords) {
      await new Promise((done) => {
        if (signal?.aborted) return done();
        const keep = setInterval(() => {}, 60_000);
        signal?.addEventListener("abort", () => { clearInterval(keep); done(); }, { once: true });
      });
      note("session C was told to end, and answers in words from now on");
      answerInWords = true;
    }
  }

  return withControls(
    (async function* () {
      for await (const user of prompt) {
        const text = typeof user.message.content === "string" ? user.message.content : "";
        yield init();
        await hangIfAsked();
        if (answerInWords) yield* wordsTurn();
        else if (isDoor) yield* doorTurn(text);
        else yield* bashTurn(text);
      }
    })(),
    servers,
  );
}
