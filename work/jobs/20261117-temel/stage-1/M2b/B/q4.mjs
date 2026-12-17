// M2b-B question 4: why file calls run in the box and not in the runner; what the runner must refuse when it collects
// a part's results. Every target is a canary. Run: node q4.mjs
import { execFileSync } from "node:child_process";
import { closeSync, constants, fstatSync, lstatSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { runInBox } from "./shellbox.mjs";

const T = "/tmp/m2b-B.gEyE";
const W = `${T}/parts/q4/work`;
rmSync(W, { recursive: true, force: true });
mkdirSync(W, { recursive: true });
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const box = async (command) => { const r = await runInBox({ work: W, command, timeoutMs: 15000 }).done; return (r.stdout + r.stderr).trim(); };
const tryRead = (p) => { try { return `REACHED (${readFileSync(p, "utf8").trim().slice(0, 60)})`; } catch (e) { return `REFUSED (${e.code})`; } };

say("## 4a a symbolic link made in the box to a canary outside it");
say(`box: ${await box(`ln -s ${T}/canary/secret.txt link.txt && ln -s ${T}/canary dirlink && ls -l link.txt dirlink | cut -c1-10,40-`)}`);
say(`read by a handler in the runner (node readFileSync work/link.txt): ${tryRead(`${W}/link.txt`)}`);
say(`listing by a handler in the runner (readdirSync work/dirlink): ${(() => { try { return `REACHED (${readdirSync(`${W}/dirlink`).join(",")})`; } catch (e) { return `REFUSED (${e.code})`; } })()}`);
say(`the same read done inside a box (cat link.txt): ${await box("cat link.txt && echo REACHED || echo REFUSED")}`);
say("## 4b a path the model writes, resolved by a handler in the runner vs in the box");
const asked = "../../q4/../../canary/secret.txt";
say(`runner: path.resolve(work, "${asked}") = ${resolve(W, asked).replace(T, "$T")} -> ${tryRead(resolve(W, asked))}`);
say(`box: cat '${asked}' -> ${await box(`cat '${asked}' && echo REACHED || echo REFUSED`)}`);

say("\n## 4c what a part can leave in its work folder (made inside the box)");
say(await box([
  "echo hello > a.txt; ln a.txt hard-a.txt && echo \"hard link inside the work folder: made (nlink=$(stat -c %h a.txt))\"",
  "ln /usr/bin/ls hard-usr 2>&1 | sed 's/^/hard link to a file outside the work folder: /'",
  "mkfifo pipe.html && echo 'fifo: made'",
  "mknod dev c 1 3 2>&1 | sed 's/^/char device: /'",
  "python3 -c 'import socket;s=socket.socket(socket.AF_UNIX);s.bind(\"sock.html\")' && echo 'unix socket file: made'",
  "echo x > suid.sh && chmod 4755 suid.sh && echo \"setuid bit: $(stat -c %A suid.sh)\"",
  "truncate -s 100G sparse.bin && echo \"sparse file: apparent $(stat -c %s sparse.bin) bytes, on disk $(du -k sparse.bin | cut -f1) KB\"",
  "touch \"$(printf 'bad\\nname\\x1b[31m.html')\" && echo 'a name with a newline and a terminal escape: made'",
  "echo ok > ok.html",
].join("; ")));
say(`host sysctl fs.protected_hardlinks=${readFileSync("/proc/sys/fs/protected_hardlinks", "utf8").trim()} fs.protected_fifos=${readFileSync("/proc/sys/fs/protected_fifos", "utf8").trim()}`);
say("a naive collector (readFileSync) on the fifo, in a child with a 3 s limit:");
try { execFileSync("node", ["-e", `require("fs").readFileSync(${JSON.stringify(W + "/pipe.html")})`], { timeout: 3000, stdio: "pipe" }); say("returned"); } catch (e) { say(`  -> ${e.signal === "SIGTERM" ? "HUNG (killed by the 3 s limit)" : e.message.split("\n")[0]}`); }
say(`a naive collector on the socket file: ${tryRead(`${W}/sock.html`)}`);

say("\n## 4d a file that changes while it is read (a writer still alive in the box)");
const writer = runInBox({ work: W, timeoutMs: 4000, command: "while :; do printf '%01000d\\n' 0 >> grow.txt; done" });
await new Promise((ok) => setTimeout(ok, 800));
{
  const fd = openSync(`${W}/grow.txt`, constants.O_RDONLY | constants.O_NOFOLLOW);
  const before = fstatSync(fd).size;
  const buf = Buffer.alloc(64 << 20);
  let n = 0, got;
  await new Promise((ok) => setTimeout(ok, 200));
  while ((got = readSync(fd, buf, n, buf.length - n, n)) > 0 && n < buf.length) n += got;
  const after = fstatSync(fd).size;
  closeSync(fd);
  say(`size at open ${before}, bytes read ${n}, size after reading ${after} -> the content read is ${n === before ? "the size at open" : "NOT the size at open"}`);
}
await writer.done;

say("\n## 4e a careful collector: lstat, regular files only, one link, size cap, O_NOFOLLOW|O_NONBLOCK, same inode, unchanged after the read");
function collect(dir, cap = 5 << 20) {
  const verdicts = [];
  for (const name of readdirSync(dir)) {
    const shown = JSON.stringify(name);
    const p = join(dir, name);
    const st = lstatSync(p);
    const kind = st.isSymbolicLink() ? "symlink" : st.isFIFO() ? "fifo" : st.isSocket() ? "socket" : st.isCharacterDevice() || st.isBlockDevice() ? "device" : st.isDirectory() ? "directory" : st.isFile() ? "file" : "other";
    if (kind !== "file") { verdicts.push(`${shown}: refused (${kind})`); continue; }
    if (!/^[A-Za-z0-9._-]+$/.test(name)) { verdicts.push(`${shown}: refused (name outside [A-Za-z0-9._-])`); continue; }
    if (st.nlink !== 1) { verdicts.push(`${shown}: refused (nlink=${st.nlink})`); continue; }
    if (st.mode & 0o6000) { verdicts.push(`${shown}: refused (setuid/setgid bit)`); continue; }
    if (st.size > cap) { verdicts.push(`${shown}: refused (size ${st.size} > cap ${cap})`); continue; }
    const fd = openSync(p, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    const a = fstatSync(fd);
    if (a.ino !== st.ino || a.dev !== st.dev) { closeSync(fd); verdicts.push(`${shown}: refused (swapped between lstat and open)`); continue; }
    const buf = Buffer.alloc(a.size); let n = 0, got;
    while (n < a.size && (got = readSync(fd, buf, n, a.size - n, n)) > 0) n += got;
    const b = fstatSync(fd); closeSync(fd);
    if (b.size !== a.size || b.mtimeMs !== a.mtimeMs || n !== a.size) { verdicts.push(`${shown}: refused (changed while read)`); continue; }
    verdicts.push(`${shown}: taken (${n} bytes)`);
  }
  return verdicts;
}
for (const v of collect(W)) say(`  ${v}`);
writeFileSync(`${T}/logs/q4.out`, out.join("\n") + "\n");
