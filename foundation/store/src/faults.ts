import type { FileHandle } from "node:fs/promises";

type Reason = "bad_root" | "bad_place" | "bad_list" | "missing" | "damaged" | "failed";

export class Fault extends Error {
  readonly code: `store.${Reason}`;
  readonly cleanup: unknown[] = [];

  constructor(reason: Reason, cause?: unknown) {
    super("store." + reason, { cause });
    this.code = `store.${reason}`;
  }
}

export function hasCode(error: unknown, ...codes: string[]) {
  return typeof error === "object" && error !== null && "code" in error &&
    typeof error.code === "string" && codes.includes(error.code);
}

type Release = () => Promise<void>;
export type Scope = {
  hold(file: FileHandle): FileHandle;
  defer(release: Release): void;
};

// Register only after acquisition. Try every release, even after a close
// fails, and leave the original machine error directly on cause.
export async function scoped<T>(run: (scope: Scope) => Promise<T>): Promise<T> {
  const releases: Release[] = [];
  let failure: Fault | undefined;
  let result!: T;
  try {
    result = await run({
      hold(file) {
        releases.push(() => file.close());
        return file;
      },
      defer(release) { releases.push(release); },
    });
  } catch (error) {
    failure = error instanceof Fault ? error : new Fault("failed", error);
  }
  for (const release of releases.reverse()) {
    try {
      await release();
    } catch (error) {
      if (failure) failure.cleanup.push(error);
      else failure = new Fault("failed", error);
    }
  }
  if (failure) throw failure;
  return result;
}
