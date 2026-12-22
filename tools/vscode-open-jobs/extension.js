// The hand of the screen "İşlerim" inside VS Code: it takes the requests the server leaves in a private folder, opens or
// brings forward the talk of a job, and shows the screen itself as a tab. It works only in the repository's own window.
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const vscode = require("vscode");
const { isAddress, readRequest, launch, terminalOf, isOurWindow } = require("./decisions.js");

const HOME = os.homedir();
// The variables serve a trial beside his machine's own; without them everything is where it belongs.
const REPOSITORY = process.env.OPEN_JOBS_REPOSITORY || path.join(HOME, "DxB Global OS");
const STATE = process.env.OPEN_JOBS_STATE || path.join(HOME, ".local/state/dxb/open-jobs");
const TALKS = process.env.OPEN_JOBS_TALKS || path.join(HOME, "DxB Konuşmalar");
const LIVE = process.env.OPEN_JOBS_LIVE || path.join(HOME, ".claude/sessions"); // Claude Code's own file of each open session
const CLAUDE = process.env.OPEN_JOBS_CLAUDE || path.join(HOME, ".local/bin/claude");
const SCREEN = `http://127.0.0.1:${process.env.OPEN_JOBS_PORT || 8197}`;

const VIEW = "dxbOpenJobs";
const LOOK = 1000; // milliseconds between two looks, should the kernel's word about a request be missed
const STANDS = 1200; // a terminal that is still there after this has really started
const SEEN = 7000; // and its session is looked for this long; the server waits 10 seconds for an answer
const STEP = 250;
const TEXT = {
  name: "İşlerim",
  hint: "İşlerim ekranını aç",
  down: "İşlerim ekranının sunucusu şu anda cevap vermiyor. Cevap verince ekran kendiliğinden gelir.",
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
    const { terminals } = vscode.window;
    const index = terminalOf(pid, await Promise.all(terminals.map((t) => t.processId)), parentOf);
    if (index === -1) return { ok: false, reason: "elsewhere" };
    terminals[index].show();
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

async function answer(name, requests, answers) {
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
      console.error("DxB İşlerim:", error);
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

// ── The screen as a tab ──────────────────────────────────────────────────────────────────────────────────────────

const isUp = () => new Promise((done) => {
  http.get(SCREEN, (response) => {
    response.resume();
    done(response.statusCode === 200);
  }).on("error", () => done(false));
});

const page = (policy, body) => `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; ${policy}">`
  + `</head>${body}</html>`;

function screenPage() {
  const nonce = randomUUID();
  // The frame opens no window of its own, so an address he clicks comes here as a message and is opened outside.
  return page(`frame-src ${SCREEN}; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'`, `
<style nonce="${nonce}">html,body{height:100%;margin:0;padding:0;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}</style>
<body><iframe src="${SCREEN}/" title="${TEXT.name}"></iframe>
<script nonce="${nonce}">const code=acquireVsCodeApi();
addEventListener("message",(e)=>{if(e.origin===${JSON.stringify(SCREEN)}&&typeof e.data?.openJobsLink==="string")code.postMessage(e.data.openJobsLink);});
document.querySelector("iframe").addEventListener("load",(e)=>e.target.focus());</script></body>`);
}
const downPage = () => page("", `<body><p>${TEXT.down}</p></body>`);

let panel = null;

async function fill(shown) {
  let gone = false;
  shown.onDidDispose(() => {
    gone = true;
    if (panel === shown) panel = null;
  });
  shown.webview.onDidReceiveMessage((link) => {
    if (isAddress(link)) vscode.env.openExternal(vscode.Uri.parse(link, true));
  });
  for (let up = await isUp(); !gone; up = await isUp()) {
    shown.webview.html = up ? screenPage() : downPage();
    if (up) return;
    await pause(3000);
  }
}

function showScreen() {
  if (panel) return panel.reveal();
  panel = vscode.window.createWebviewPanel(VIEW, TEXT.name, vscode.ViewColumn.Active, { enableScripts: true, retainContextWhenHidden: true });
  return fill(panel);
}

function activate(context) {
  if (!isOurWindow(vscode.workspace.workspaceFolders?.map((f) => f.uri.fsPath), REPOSITORY)) return;
  const button = vscode.window.createStatusBarItem("dxb.openJobs", vscode.StatusBarAlignment.Left, 1000);
  Object.assign(button, { name: TEXT.name, text: `$(checklist) ${TEXT.name}`, tooltip: TEXT.hint, command: "dxb.openJobs.show" });
  button.show();
  context.subscriptions.push(
    button,
    vscode.commands.registerCommand("dxb.openJobs.show", showScreen),
    vscode.window.registerWebviewPanelSerializer(VIEW, {
      async deserializeWebviewPanel(shown) {
        shown.webview.options = { enableScripts: true };
        panel = shown;
        fill(shown);
      },
    }),
    takeRequests(),
  );
}

module.exports = { activate, deactivate() {} };
