import { createHash, randomUUID } from "node:crypto";
import type { BigIntStats } from "node:fs";
import { link, open, unlink, type FileHandle } from "node:fs/promises";
import { Fault, hasCode, scoped } from "./faults.ts";
import { held, pin, read, type Folders } from "./folders.ts";
import type { Content } from "./list.ts";

// A single buffer belongs to one take or layOut, including all its files.
export function scratch() {
  return Buffer.allocUnsafe(256 * 1024);
}

async function writeAll(file: FileHandle, bytes: Buffer) {
  let offset = 0;
  while (offset < bytes.length) {
    const { bytesWritten } = await file.write(bytes, offset, bytes.length - offset);
    if (!bytesWritten) throw new Error("write made no progress");
    offset += bytesWritten;
  }
}

// Stop at the advertised length even if a writer keeps appending. A short
// read at EOF, growth or a rewrite invalidates the entire copy.
async function transfer(source: FileHandle, before: BigIntStats, buffer: Buffer, target?: FileHandle) {
  const hash = createHash("sha256");
  let left = Number(before.size);
  while (left) {
    const { bytesRead } = await source.read(buffer, 0, Math.min(buffer.length, left));
    if (!bytesRead) return;
    const bytes = buffer.subarray(0, bytesRead);
    if (target) await writeAll(target, bytes);
    hash.update(bytes);
    left -= bytesRead;
  }
  const after = await source.stat({ bigint: true });
  if (after.size !== before.size || after.mtimeNs !== before.mtimeNs) return;
  return { hash: hash.digest("hex"), after };
}

// Reuse and delivery must agree on what counts as an intact object.
// The publisher may still be dropping its incoming link. That changes
// ctime and the link count, neither of which witnesses a content change.
export async function verify(objects: FileHandle, expected: Content, buffer: Buffer, target?: FileHandle) {
  await scoped(async scope => {
    let entry: FileHandle;
    try {
      entry = scope.hold(await open(held(objects) + "/" + expected.hash, pin));
    } catch (error) {
      if (hasCode(error, "ENOENT")) throw new Fault("missing", error);
      throw error;
    }
    const info = await entry.stat({ bigint: true });
    if (!info.isFile() || info.size !== BigInt(expected.size) || (info.mode & 0o7777n) !== 0o400n) {
      throw new Fault("damaged");
    }
    const source = scope.hold(await open(held(entry), read));
    const result = await transfer(source, info, buffer, target);
    if (result?.hash !== expected.hash) throw new Fault("damaged");
  });
}

export async function keep(folders: Folders, source: FileHandle, before: BigIntStats, buffer: Buffer) {
  return scoped(async cleanup => {
    const temp = held(folders.incoming) + "/" + randomUUID();
    let pendingSync = false;
    const content = await scoped(async scope => {
      // Until link, a crash can leave only an unclaimed incoming file.
      const file = scope.hold(await open(temp, "wx", 0o600));
      cleanup.defer(async () => {
        // If directory sync fails, leave the extra name for the broom.
        if (!pendingSync) await unlink(temp);
      });
      const result = await transfer(source, before, buffer, file);
      if (!result || result.after.ctimeNs !== before.ctimeNs || result.after.nlink !== 1n) return;
      await file.chmod(0o400);
      await file.sync();
      return { hash: result.hash, size: Number(before.size) };
    });
    if (!content) return;

    // After link the name may survive or disappear, but can only name
    // complete, synced bytes. Never replace a winner, even a damaged one.
    try {
      await link(temp, held(folders.objects) + "/" + content.hash);
    } catch (error) {
      if (!hasCode(error, "EEXIST")) throw error;
      await verify(folders.objects, content, buffer);
    }
    // Either writer can die here. Each syncs the directory itself. Once
    // that returns, even a crash during unlink leaves the object durable.
    pendingSync = true;
    await folders.objects.sync();
    pendingSync = false;
    return content;
  });
}
