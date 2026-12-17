import { mkdir, mkdtemp, open, rename, rm, type FileHandle } from "node:fs/promises";
import { Fault, hasCode, scoped, type Scope } from "./faults.ts";
import { components, created, folder, held, outside, pin, type Folders } from "./folders.ts";
import type { Row } from "./list.ts";
import { scratch, verify } from "./objects.ts";

async function requireAbsent(path: string) {
  try {
    // O_PATH with O_NOFOLLOW sees a dangling link as an occupied name.
    const existing = await open(path, pin);
    await existing.close();
  } catch (error) {
    if (hasCode(error, "ENOENT")) return;
    if (hasCode(error, "ENAMETOOLONG")) throw new Fault("bad_place", error);
    throw error;
  }
  throw new Fault("bad_place");
}

async function build(objects: FileHandle, rows: Row[], staging: FileHandle) {
  const buffer = scratch();
  const made = new Set<string>();
  for (const row of rows) {
    await scoped(async scope => {
      let parent = staging;
      let prefix = "";
      const parts = row.path.split("/");
      const name = parts.pop()!;
      for (const piece of parts) {
        prefix += "/" + piece;
        const path = held(parent) + "/" + piece;
        if (made.has(prefix)) {
          parent = await folder(scope, path, "bad_place");
        } else {
          await mkdir(path, 0o700);
          parent = await created(scope, path, "bad_place");
          made.add(prefix);
        }
      }
      const file = scope.hold(await open(held(parent) + "/" + name, "wx", 0o600));
      await file.chmod(0o600);
      await verify(objects, row, buffer, file);
    });
  }
}

export async function layOut(folders: Folders, scope: Scope, rows: Row[], into: string) {
  const parts = components(into, "bad_place");
  const name = parts.pop();
  if (!name || into.endsWith("/.")) throw new Fault("bad_place");
  const parent = await outside(scope, folders.root, parts, "parent");
  const destination = held(parent) + "/" + name;
  await requireAbsent(destination);

  // The temporary name cannot equal the requested name, even by chance.
  const prefix = name.startsWith(".") ? "store-" : ".store-";
  const staging = await mkdtemp(held(parent) + "/" + prefix);
  let published = false;
  scope.defer(async () => {
    if (!published) await rm(staging, { recursive: true, maxRetries: 3 });
  });
  await scoped(async tree => {
    await build(folders.objects, rows, await created(tree, staging, "bad_place"));
  });
  await requireAbsent(destination);
  try {
    // Each contender publishes a NONEMPTY directory. Linux rename cannot
    // replace the other's winner, even if both just observed absence.
    await rename(staging, destination);
    published = true;
  } catch (error) {
    if (hasCode(error, "EEXIST", "ENOTEMPTY", "ENOTDIR", "EISDIR")) throw new Fault("bad_place", error);
    throw error;
  }
}
