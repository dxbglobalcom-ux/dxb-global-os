import { ChildProcess } from "node:child_process";
const owner = process.env.OWNER!;

export function interceptInput(child: ChildProcess, withhold: (bytes: Buffer) => boolean) {
  const input = child.stdin!;
  for (const method of ["write", "end"] as const) {
    const original = Reflect.get(input, method);
    Reflect.set(input, method, new Proxy(original, {
      apply(fn, receiver, args) {
        const chunk = args[0];
        const bytes = typeof chunk === "string" || chunk instanceof Uint8Array ? Buffer.from(chunk) : Buffer.alloc(0);
        return withhold(bytes) || Reflect.apply(fn, receiver, args);
      },
    }));
  }
}

// Isolated runner only. Observe the OS launch seam before exec, even for
// processes too short-lived to sample from /proc. No wall internals imported.
type Launch = { file: string; args: string[]; envPairs?: string[] };
export function observe(before: (launch: Launch, room: string) => void,
  after?: (child: ChildProcess, room: string) => void) {
  const proto = ChildProcess.prototype;
  const spawn = Reflect.get(proto, "spawn");
  Reflect.set(proto, "spawn", new Proxy(spawn, {
    apply(fn, child: ChildProcess, args: [Launch]) {
      const [launch] = args;
      const match = launch.args.join(" ").match(new RegExp("dxb-seat-" + owner + "-([a-z0-9]{12})-(head|hand-\\d+|look-\\d+)"));
      if (match) before(launch, match[2]);
      const result = Reflect.apply(fn, child, args);
      if (match) after?.(child, match[2]);
      return result;
    },
  }));
}
