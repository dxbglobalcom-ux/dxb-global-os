import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Module, { createRequire } from "node:module";
import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { a, b, load, mode, temp } from "./support/fixtures";

// The extension itself against a made-up VS Code: cases 64, 66, 74 and 77. No window, no terminal, no session.
let dirs: { state: string; live: string; repository: string }, terminals: any[], opened: string[], disposables: any[], onMessage: (m: unknown) => void;
const env = { ...process.env };
beforeEach(() => {
  dirs = { state: temp(), live: temp(), repository: temp() };
  [terminals, opened, disposables] = [[], [], []];
  Object.assign(process.env, {
    OPEN_JOBS_REPOSITORY: dirs.repository, OPEN_JOBS_STATE: dirs.state, OPEN_JOBS_LIVE: dirs.live, OPEN_JOBS_TALKS: temp(), OPEN_JOBS_PORT: "9",
  });
});
afterEach(() => {
  disposables.forEach((d) => d.dispose?.());
  process.env = { ...env };
});
const panel = () => ({
  webview: { html: "", onDidReceiveMessage: (f: typeof onMessage) => (onMessage = f) },
  onDidDispose: (f: () => void) => disposables.push({ dispose: f }),
});
function activate(terminal: object = {}) {
  const vscode = {
    TerminalLocation: { Editor: 2 },
    StatusBarAlignment: { Left: 1 },
    ViewColumn: { Active: -1 },
    Uri: { parse: (link: string) => link, file: (path: string) => path },
    env: { openExternal: (link: string) => opened.push(link) },
    workspace: { workspaceFolders: [{ uri: { fsPath: dirs.repository } }] },
    commands: { registerCommand: (_: string, act: () => void) => ({ act }) },
    window: {
      get terminals() { return terminals; },
      createTerminal: () => {
        const made = { processId: Promise.resolve(501), exitStatus: undefined, show() {}, ...terminal };
        terminals.push(made);
        return made;
      },
      createStatusBarItem: () => ({ show() {} }),
      createWebviewPanel: panel,
      registerWebviewPanelSerializer: () => ({}),
    },
  };
  const inside = Module as any;
  const real = inside._load;
  inside._load = (name: string, ...rest: unknown[]) => (name === "vscode" ? vscode : real(name, ...rest));
  try {
    const require = createRequire(import.meta.url);
    const file = resolve("tools/vscode-open-jobs/extension.js");
    delete require.cache[file];
    require(file).activate({ subscriptions: disposables });
  } finally {
    inside._load = real;
  }
}
async function ask(request: object, within = 9000) {
  const { askEditor } = await load("editor");
  return askEditor(dirs.state, request, { takeWithin: 1500, answerWithin: within });
}
const start = { kind: "start", session: a, name: "Sample", model: "model-2", effort: "high", prompt: "Begin" };

it("74. a start is `opened` once the session's own file stands", async () => {
  activate();
  setTimeout(() => {
    writeFileSync(join(dirs.live, "77.json"), "{");
    writeFileSync(join(dirs.live, "501.json"), JSON.stringify({ sessionId: b }));
    writeFileSync(join(dirs.live, "502.json"), JSON.stringify({ sessionId: a }));
  }, 1800);
  const began = performance.now();
  expect(await ask(start)).toEqual({ ok: true, result: "opened" });
  expect(performance.now() - began).toBeGreaterThan(1700);
}, 12000);
it("74. it is `starting` while only the terminal stands, and `failed` when that ended", async () => {
  activate();
  expect(await ask(start)).toEqual({ ok: true, result: "starting" });
  terminals.length = 0;
  disposables.splice(0).forEach((d) => d.dispose?.());
  activate({ exitStatus: { code: 1 } });
  const began = performance.now();
  expect(await ask(start)).toEqual({ ok: false, reason: "failed" });
  expect(performance.now() - began).toBeLessThan(3000);
}, 20000);
it("77. a talk that runs in no terminal of this window is elsewhere", async () => {
  activate();
  expect(await ask({ kind: "front", pid: process.pid })).toEqual({ ok: false, reason: "elsewhere" });
  terminals.push({ processId: Promise.resolve(process.pid), show() {} });
  expect(await ask({ kind: "front", pid: process.pid })).toEqual({ ok: true, result: "front" });
});
it("64. the folders of the requests are private after the extension's start", () => {
  const folders = [dirs.state, join(dirs.state, "requests"), join(dirs.state, "answers")];
  for (const folder of folders) {
    mkdirSync(folder, { recursive: true });
    chmodSync(folder, 0o775);
  }
  activate();
  expect(folders.map(mode)).toEqual([0o700, 0o700, 0o700]);
});
it("66. the tab hands web and mail addresses on, and no other message", async () => {
  activate();
  disposables.find((d) => d.act).act();
  await vi.waitFor(() => expect(onMessage).toBeTypeOf("function"));
  for (const link of ["mailto:someone@example.invalid", "https://example.invalid/", "file:///etc/hosts", "command:quit", 5]) onMessage(link);
  expect(opened).toEqual(["mailto:someone@example.invalid", "https://example.invalid/"]);
  expect(existsSync(join(dirs.state, "requests"))).toBe(true);
});
