import { withStore } from "./folders.ts";
import { layOut } from "./layout.ts";
import { parse } from "./list.ts";
import { take, type Answer } from "./take.ts";

export type Store = {
  take(room: string, place: string): Promise<Answer>;
  layOut(files: string, hash: string, into: string): Promise<void>;
};

/**
 * The runner keeps this root out of every box. Collection requires a
 * successful wall.close() for every box, never a still_alive result.
 * Names in refusals are untrusted and must be displayed as JSON strings.
 */
export async function openStore(root: string): Promise<Store> {
  // Retain no descriptor between calls. Check the folders afresh each time.
  return withStore<Store>(root, async () => ({
    async take(room, place) {
      return withStore(root, (folders, scope) => take(folders, scope, room, place));
    },
    async layOut(files, hash, into) {
      const rows = parse(files, hash);
      return withStore(root, (folders, scope) => layOut(folders, scope, rows, into));
    },
  }));
}
