import { existsSync, mkdirSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { mode, read } from "./fixtures";

export function requests(state: string) {
  const dir = join(state, "requests");
  return existsSync(dir) ? readdirSync(dir) : [];
}
export async function take(state: string) {
  const until = performance.now() + 1500;
  do {
    const name = requests(state).find((name) => name.endsWith(".json"));
    if (name) {
      const file = join(state, "requests", name);
      const permissions = mode(file);
      const taken = file.slice(0, -5) + ".taken";
      renameSync(file, taken);
      const request = JSON.parse(read(taken));
      return {
        request,
        permissions,
        taken,
        name,
        answer(value: object) {
          const answers = join(state, "answers");
          mkdirSync(answers, { recursive: true, mode: 0o700 });
          const dest = join(answers, name);
          writeFileSync(dest + ".tmp", JSON.stringify(value), { mode: 0o600 });
          renameSync(dest + ".tmp", dest);
        },
      };
    }
    await pause(5);
  } while (performance.now() < until);
  throw new Error("No editor request was published");
}
