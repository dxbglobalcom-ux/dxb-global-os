// node a-slow-removal.ts <ms> — a removal that takes its time and ends by itself (SPEC §8.7 A.9): it says INSTANCE_DOWN
// after <ms> milliseconds, as the bench's `down` says it, and exits 0. Stopped before then, it says nothing.
const waitMs = Number(process.argv[2] ?? "1500");
setTimeout(() => process.stdout.write("INSTANCE_DOWN\n"), waitMs);
