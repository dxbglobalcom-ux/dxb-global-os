// PostgreSQL 17 stores the little-endian system identifier at offset zero
// in pg_control. As in the measured trial, change it only on a stopped copy,
// update CRC-32C and have that exact server image rebuild the copy's WAL.
import { randomBytes } from "node:crypto";
import type { HostLock } from "./lock.ts";
import { theHostLockDescriptor } from "./lock.ts";
import { assertNotToldToStop, run } from "./run.ts";
import type { Stack } from "./warm-cache.ts";
import { dataVolume } from "./warm-stack.ts";

const CRC32C = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0x82f63b78 : c >>> 1;
    table[n] = c >>> 0;
  }
  return (bytes: Uint8Array): number => {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = (table[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  };
})();

/** Where the control file keeps its CRC: the one place whose four bytes are the CRC-32C of all before it. Exactly one, or the file is not understood. */
function crcPlaceOf(control: Buffer): number {
  const places: number[] = [];
  for (let at = 8; at + 4 <= Math.min(control.length, 1024); at += 4) if (CRC32C(control.subarray(0, at)) === control.readUInt32LE(at)) places.push(at);
  if (places.length !== 1) throw new Error(`the control file's CRC was found at ${places.length} places, not one`);
  return places[0] as number;
}

function verifiedControl(encoded: string, sysid: string): Buffer {
  const control = Buffer.from(encoded, "base64");
  if (control.length !== 8192 || control.readBigUInt64LE(0).toString() !== sysid) throw new Error("unexpected stopped cluster");
  crcPlaceOf(control);
  return control;
}

// Both the prepared volume and the cold source are only ever opened read-only
// as inputs. Disable Docker's automatic initial population of empty volumes.
async function onData(lock: HostLock, image: string, from: string, script: string, to?: string, input?: string): Promise<string> {
  const mounts = ["--mount", `type=volume,source=${from},target=/from,readonly,volume-nocopy`];
  if (to) mounts.push("--mount", `type=volume,source=${to},target=/to,volume-nocopy`);
  const args = ["run", "--rm", "--pull=never", ...(input ? ["-i"] : []), "--network", "none", "--user", "0:0", "--entrypoint", "sh",
    ...mounts, image, "-ec", script];
  assertNotToldToStop();
  // Let an in-flight local copy close its mounts before failure cleanup.
  const result = await run("docker", args, { timeoutMs: 120_000, holdingTheLock: theHostLockDescriptor(lock), input });
  assertNotToldToStop();
  return result.trim();
}

const copy = `
test -z "$(ls -A /to)"
cp -a /from/. /to/
chown "$(stat -c %u:%g /from)" /to
chmod 750 /to
test "$(base64 -w0 /from/global/pg_control)" = "$(base64 -w0 /to/global/pg_control)"
`;

function readStopped(path: "/from" | "/to"): string {
  return `
b=$(dirname "$(command -v pg_isready)")
test "$(cat ${path}/PG_VERSION)" = 17
test ! -e ${path}/postmaster.pid
LC_ALL=C "$b/pg_controldata" ${path} | grep -Eq '^Database cluster state:[[:space:]]+shut down$'
base64 -w0 ${path}/global/pg_control
`;
}

export async function stoppedControl(lock: HostLock, image: string, volume: string, sysid: string): Promise<string> {
  const encoded = await onData(lock, image, volume, readStopped("/from"));
  return verifiedControl(encoded, sysid).toString("base64");
}

export async function keepData(lock: HostLock, volume: string, stack: Stack): Promise<void> {
  const image = stack.services[0].image;
  await onData(lock, image, dataVolume, copy, volume);
  if (await stoppedControl(lock, image, volume, stack.sysid) !== stack.control) throw new Error("retained control file changed");
}

export async function copyData(lock: HostLock, volume: string, stack: Stack): Promise<string> {
  const control = verifiedControl(stack.control, stack.sysid);
  const at = crcPlaceOf(control);
  const next = (BigInt(Math.floor(Date.now() / 1000)) << 32n) | BigInt(randomBytes(4).readUInt32LE());
  if (next.toString() === stack.sysid) throw new Error("duplicate cluster identifier");
  control.writeBigUInt64LE(next);
  control.writeUInt32LE(CRC32C(control.subarray(0, at)), at);
  // Compare the input one last time inside the read-only mount. Both
  // control files travel over stdin, never on a process command line.
  const script = `
read -r original
test "$(base64 -w0 /from/global/pg_control)" = "$original"
${copy}
base64 -d > /to/global/pg_control.new
chown "$(stat -c %u:%g /to/global/pg_control)" /to/global/pg_control.new
chmod 600 /to/global/pg_control.new
mv /to/global/pg_control.new /to/global/pg_control
owner=$(stat -c %U /to/global)
resetwal=$(command -v pg_resetwal || echo "$(dirname "$(command -v pg_isready)")/pg_resetwal")
chmod 700 /to
if command -v gosu >/dev/null 2>&1; then
  gosu "$owner" "$resetwal" -D /to >/dev/null
else
  su -s /bin/sh "$owner" -c "$resetwal -D /to" >/dev/null
fi
chmod 750 /to
test "$(stat -c %a /to)" = 750
${readStopped("/to")}`;
  const after = await onData(lock, stack.services[0].image, volume, script, dataVolume, `${stack.control}\n${control.toString("base64")}\n`);
  verifiedControl(after, next.toString());
  return next.toString();
}
