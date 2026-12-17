import { open, opendir, type FileHandle } from "node:fs/promises";
import { Fault, hasCode, scoped, type Scope } from "./faults.ts";
import { components, handIn, held, outside, pin, read, type Folders } from "./folders.ts";
import { maxBytes, maxFiles, validPath, version, type Row, type Version } from "./list.ts";
import { keep, scratch } from "./objects.ts";

type Why = "link" | "hard_link" | "pipe" | "socket" | "device" | "special_bits" |
  "bad_name" | "unreadable" | "changed" | "too_many" | "too_large" | "empty";
type Refusal = { path: string; why: Why };
export type Answer = Version | { refused: Refusal[]; more: number };

export async function take(folders: Folders, scope: Scope, room: string, place: string): Promise<Answer> {
  if (!validPath(place)) throw new Fault("bad_place");
  const attempt = await outside(scope, folders.root, components(room, "bad_place"), "room");
  const start = await handIn(scope, attempt, place);
  const buffer = scratch();
  const rows: Row[] = [];
  const refused: Refusal[] = [];
  let more = 0;
  let count = 0;
  let remaining = BigInt(maxBytes);

  function refuse(path: string, why: Why) {
    if (refused.length < 100) refused.push({ path, why });
    else more++;
  }

  // Only failures to reach an entry belong to the worker. Errors on
  // incoming, objects, or the disk itself must escape the entire walk.
  async function access<T>(path: string, acquire: () => Promise<T>) {
    try {
      return await acquire();
    } catch (error) {
      if (hasCode(error, "EACCES", "EPERM")) refuse(path, "unreadable");
      else if (hasCode(error, "ENOENT", "ESTALE")) refuse(path, "changed");
      else throw error;
    }
  }

  async function visit(parent: FileHandle, prefix: string) {
    const dir = await access(prefix, () => opendir(held(parent)));
    if (!dir) return;
    // Node decodes invalid UTF-8 with U+FFFD. Such names are reported
    // verbatim and never used to open a different entry under that spelling.
    for await (const { name } of dir) {
      const path = prefix ? prefix + "/" + name : name;
      if (!validPath(path)) {
        refuse(path, "bad_name");
        continue;
      }
      await scoped(async entry => {
        const handle = await access(path, () => open(held(parent) + "/" + name, pin));
        if (!handle) return;
        const info = await entry.hold(handle).stat({ bigint: true });
        if (info.isSymbolicLink()) return refuse(path, "link");
        if (info.isFIFO()) return refuse(path, "pipe");
        if (info.isSocket()) return refuse(path, "socket");
        if (info.mode & 0o6000n) return refuse(path, "special_bits");
        if (info.isDirectory()) return visit(handle, path);
        if (!info.isFile()) return refuse(path, "device");
        if (info.nlink !== 1n) return refuse(path, info.nlink ? "hard_link" : "changed");

        // Reopen only this pinned regular inode, never its original name.
        const source = await access(path, () => open(held(handle), read));
        if (!source) return;
        const before = await entry.hold(source).stat({ bigint: true });
        if (before.ctimeNs !== info.ctimeNs || before.nlink !== 1n || before.mode !== info.mode) {
          return refuse(path, "changed");
        }
        if (++count > maxFiles) return refuse(path, "too_many");
        if (before.size > remaining) return refuse(path, "too_large");
        remaining -= before.size;
        const content = await keep(folders, source, before, buffer);
        if (content) rows.push({ path, ...content });
        else refuse(path, "changed");
      });
    }
  }

  await visit(start, "");
  if (!rows.length && !refused.length) refuse("", "empty");
  return refused.length ? { refused, more } : version(rows);
}
