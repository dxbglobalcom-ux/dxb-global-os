// The hand of his office inside VS Code: it takes the requests the server leaves in a private folder, opens or
// brings forward the talk of a job; its button below opens his office. It works only in the repository's own window.
const { execFile } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vscode = require("vscode");
const { readRequest, launch, terminalOf, isOurWindow } = require("./decisions.js");

const HOME = os.homedir();
// The variables serve a trial beside his machine's own; without them everything is where it belongs.
const REPOSITORY = process.env.OPEN_JOBS_REPOSITORY || path.join(HOME, "DxB Global OS");
const STATE = process.env.OPEN_JOBS_STATE || path.join(HOME, ".local/state/dxb/open-jobs");
const TALKS = process.env.OPEN_JOBS_TALKS || path.join(HOME, "DxB Konuşmalar");
const LIVE = process.env.OPEN_JOBS_LIVE || path.join(HOME, ".claude/sessions"); // Claude Code's own file of each open session
const CLAUDE = process.env.OPEN_JOBS_CLAUDE || path.join(HOME, ".local/bin/claude");
const OFFICE = path.join(REPOSITORY, "tools/scripts/open-jobs/open.sh");

const LOOK = 1000; // milliseconds between two looks, should the kernel's word about a request be missed
const STANDS = 1200; // a terminal that is still there after this has really started
const SEEN = 7000; // and its session is looked for this long; the server waits 10 seconds for an answer
const STEP = 250;
const OWNER_FIRST = 900; // shorter than the server waits for a request to be taken
const TEXT = {
  name: "Ofisim",
  hint: "Ofisinizi aç",
  down: "Ofisiniz açılamadı. Bir konuşmada \"ofis açılmıyor\" demeniz yeter.",
};

const pause = (time) => new Promise((done) => { setTimeout(done, time); });

// ── The requests ─────────────────────────────────────────────────────────────────────────────────────────────────

/** The parent of a process, from the kernel; null when it is gone. */
function parentOf(pid) {
  try {
    const stat = fs.readFileSync(`/proc/${pid}/stat`, "utf8");
    return Number(stat.slice(stat.lastIndexOf(")") + 2).split(" ")[1]);
  } catch {
    return null;
  }
}

/** A session started from here is nobody's child, even when VS Code itself was started from inside one. */
const withoutSession = () => Object.fromEntries(Object.keys(process.env).filter((k) => /^CLAUDE(CODE$|_)/.test(k)).map((k) => [k, null]));

/** Whether Claude Code says of itself that this session is open. */
const isSeen = (session) => fs.existsSync(LIVE) && fs.readdirSync(LIVE).some((name) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(LIVE, name), "utf8")).sessionId === session;
  } catch {
    return false; // half-written, or gone
  }
});

const ACTS = {
  async start(request) {
    const terminal = vscode.window.createTerminal({
      ...launch(request, { claude: CLAUDE, folder: REPOSITORY }), env: withoutSession(), location: vscode.TerminalLocation.Editor,
    });
    terminal.show();
    const pid = await terminal.processId;
    await pause(STANDS);
    const stands = () => pid && terminal.exitStatus === undefined;
    for (let waited = STANDS; stands() && waited < SEEN; waited += STEP) {
      if (isSeen(request.session)) return { ok: true, result: "opened" };
      await pause(STEP);
    }
    return stands() ? { ok: true, result: "starting" } : { ok: false, reason: "failed" };
  },
  async front({ pid }) {
    const terminal = await terminalWith(pid);
    if (!terminal) return { ok: false, reason: "elsewhere" };
    terminal.show();
    return { ok: true, result: "front" };
  },
  async show({ path: file }) {
    const found = fs.statSync(file, { throwIfNoEntry: false });
    if (!found) return { ok: false, reason: "unknown" };
    const command = found.isDirectory() ? "revealInExplorer" : file.endsWith(".md") ? "markdown.showPreview" : "vscode.open";
    await vscode.commands.executeCommand(command, vscode.Uri.file(file));
    return { ok: true, result: "shown" };
  },
};

const terminalWith = async (pid) => {
  const { terminals } = vscode.window;
  return terminals[terminalOf(pid, await Promise.all(terminals.map((t) => t.processId)), parentOf)];
};

/** Two windows may hold the repository: the one without the asked talk lets the other take the request first. */
async function letTheOwnerTake(file) {
  try {
    const { kind, pid } = JSON.parse(fs.readFileSync(file, "utf8"));
    if (kind === "front" && !(await terminalWith(pid))) await pause(OWNER_FIRST);
  } catch {
    // Taken meanwhile, or not a request: what follows sees it.
  }
}

const inHand = new Set();
async function answer(name, requests, answers) {
  if (inHand.has(name)) return;
  inHand.add(name);
  await letTheOwnerTake(path.join(requests, name));
  inHand.delete(name);
  const taken = path.join(requests, name.replace(/\.json$/, ".taken"));
  try {
    fs.renameSync(path.join(requests, name), taken);
  } catch {
    return; // withdrawn, or taken a moment ago
  }
  const request = readRequest(fs.readFileSync(taken, "utf8"), { now: Date.now(), roots: [REPOSITORY, TALKS] });
  let result = { ok: false, reason: "refused" };
  if (request) {
    try {
      result = await ACTS[request.kind](request);
    } catch (error) {
      console.error("DxB Ofisim:", error);
      result = { ok: false, reason: "failed" };
    }
  }
  const beside = path.join(answers, `.${name}.tmp`);
  fs.writeFileSync(beside, JSON.stringify(result), { mode: 0o600 });
  fs.renameSync(beside, path.join(answers, name));
}

function takeRequests() {
  const [requests, answers] = ["requests", "answers"].map((n) => path.join(STATE, n));
  for (const folder of [STATE, requests, answers]) {
    fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
    fs.chmodSync(folder, 0o700); // also one that stood open before
  }
  const look = () => {
    for (const name of fs.readdirSync(requests)) if (/^[0-9a-f-]{36}\.json$/.test(name)) answer(name, requests, answers);
  };
  const watcher = fs.watch(requests, look);
  watcher.on("error", () => watcher.close());
  const timer = setInterval(look, LOOK);
  look();
  return { dispose: () => { clearInterval(timer); watcher.close(); } };
}

/** His office is a window of its own: VS Code's own frame draws no such room, and he moves between the two. */
const showOffice = () => execFile(OFFICE, (error) => { if (error) vscode.window.showWarningMessage(TEXT.down); });

function activate(context) {
  if (!isOurWindow(vscode.workspace.workspaceFolders?.map((f) => f.uri.fsPath), REPOSITORY)) return;
  const button = vscode.window.createStatusBarItem("dxb.openJobs", vscode.StatusBarAlignment.Left, 1000);
  Object.assign(button, { name: TEXT.name, text: `$(home) ${TEXT.name}`, tooltip: TEXT.hint, command: "dxb.openJobs.show" });
  button.show();
  context.subscriptions.push(
    button,
    vscode.commands.registerCommand("dxb.openJobs.show", showOffice),
    takeRequests(),
  );
}

module.exports = { activate, deactivate() {} };
