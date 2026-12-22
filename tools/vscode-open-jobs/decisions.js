// What the extension decides, without VS Code: which request it takes, what it starts, which terminal a talk stands in.
const path = require("node:path");

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const MODEL = /^[a-z0-9][a-z0-9.\[\]-]*$/;
const EFFORTS = ["low", "medium", "high", "xhigh", "max"];
const FRESH = 15_000; // milliseconds a request stays good
const NAME_LIMIT = 80;

const isWords = (v) => typeof v === "string" && v.trim() !== "" && !v.includes("\0");
const isInside = (file, roots) => isWords(file) && path.isAbsolute(file)
  && roots.some((root) => path.resolve(file) === path.resolve(root) || path.resolve(file).startsWith(path.resolve(root) + path.sep));

const FORMS = {
  start: (r) => UUID.test(r.session) && isWords(r.name) && MODEL.test(r.model) && EFFORTS.includes(r.effort)
    && isWords(r.prompt) && !r.prompt.startsWith("-"), // Claude Code would read it as an option
  front: (r) => Number.isInteger(r.pid) && r.pid > 1,
  show: (r, roots) => isInside(r.path, roots),
};

/** The request in a file's text, or null when it is anything but a fresh, whole one of the three kinds. */
function readRequest(text, { now, roots }) {
  let request;
  try {
    request = JSON.parse(text);
  } catch {
    return null;
  }
  if (request === null || typeof request !== "object" || !UUID.test(request.id)) return null;
  if (!(Math.abs(new Date(now).getTime() - Date.parse(request.at)) <= FRESH)) return null;
  return Object.hasOwn(FORMS, request.kind) && FORMS[request.kind](request, roots) ? request : null;
}

function tabName(name) {
  const line = name.replace(/[\s\p{Cc}]+/gu, " ").replace(/^[- ]+/, "").trim();
  if (line.length <= NAME_LIMIT) return line || "İş";
  const space = line.lastIndexOf(" ", NAME_LIMIT);
  return line.slice(0, space > 0 ? space : NAME_LIMIT).trimEnd();
}

/** The terminal that starts Claude Code. Every word is an argument of its own; no shell reads any of them. */
function launch({ session, name, model, effort, prompt }, { claude, folder }) {
  const title = tabName(name);
  return {
    name: title,
    shellPath: "systemd-run",
    shellArgs: [
      "--user", "--scope", "--quiet", "--collect", "-p", "MemoryMax=16G", "-p", "MemorySwapMax=4G", "--",
      claude, "--session-id", session, "--model", model, "--effort", effort, "--name", title, prompt,
    ],
    cwd: folder,
  };
}

/** Which of the terminals' own processes a talk's process descends from; -1 when none. */
function terminalOf(pid, shells, parentOf) {
  const met = new Set();
  for (let at = pid; at && !met.has(at); at = parentOf(at)) {
    const index = shells.indexOf(at);
    if (index !== -1) return index;
    met.add(at);
  }
  return -1;
}

const isOurWindow = (folders, repository) => (folders ?? []).some((folder) => path.resolve(folder) === path.resolve(repository));

/** An address that is opened outside VS Code. */
const isAddress = (link) => typeof link === "string" && /^(?:https?:\/\/|mailto:)/i.test(link);

module.exports = { isAddress, readRequest, launch, terminalOf, isOurWindow };
