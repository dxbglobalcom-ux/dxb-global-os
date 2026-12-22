// The files of the office he stands in: its page and code from this repository, and its room (shapes, light, pictures,
// fonts, three.js; 186 MB, made by work/jobs/20261222-acik-isler/looks/ofis3d/src) from his machine. Nothing else is served.
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const PAGE = fileURLToPath(new URL("./page/", import.meta.url));
const ROOM = join(homedir(), ".local/share/dxb/ofis/web");
const PARTS = ["main", "now", "link", "him", "places", "bar", "dust", "picture", "glass", "ink", "glsl", "room", "sky", "post"];
const FILES = {
  "/": ["office/index.html", "text/html"],
  "/style.css": ["office/style.css", "text/css"],
  "/icon.svg": ["icon.svg", "image/svg+xml"],
  "/strings.mjs": ["strings.mjs", "text/javascript"],
  ...Object.fromEntries(PARTS.map((name) => [`/${name}.js`, [`office/${name}.js`, "text/javascript"]])),
};
const ROOM_FILE = /^\/(?:data|lib|tex)\/[a-z0-9-]+(?:\.[a-z]+)*\.(bin|light|js|ttf|jpg|png)$/;
const TYPES = { bin: "application/octet-stream", light: "application/octet-stream", js: "text/javascript", ttf: "font/ttf", jpg: "image/jpeg", png: "image/png" };

/** The file an address stands for: { path, type }, or null. */
export function officeFile(address, room = ROOM) {
  if (Object.hasOwn(FILES, address)) return { path: join(PAGE, FILES[address][0]), type: FILES[address][1] };
  const ending = ROOM_FILE.exec(address)?.[1];
  return ending ? { path: join(room, address), type: TYPES[ending] } : null;
}

/** Its bytes, the page with its key in it; null when it is not there. */
export async function officeBytes({ path, type }, key) {
  try {
    const bytes = await readFile(path);
    return type === "text/html" ? bytes.toString("utf8").replace("{{key}}", key) : bytes;
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}
