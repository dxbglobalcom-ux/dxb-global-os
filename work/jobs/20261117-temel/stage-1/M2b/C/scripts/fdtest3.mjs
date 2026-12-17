import { runInBox } from "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/C/shellbox.mjs";
const r = await runInBox({ work: "/tmp/m2b-C.GkpI/parts/q3/work", launch: "scope", props: { TasksMax: "64" }, argv: ["/usr/bin/ls", "-l", "/proc/self/fd/"] }).done;
console.log("exit", r.code, "\n" + r.stdout.split("\n").slice(1).map((l) => l.replace(/^.* (\d+ -> .*)$/, "$1")).join("\n"));
