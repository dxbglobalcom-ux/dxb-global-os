import { readIdentity, sameIdentity } from "./identity.ts";
import type { Identity, Queryable } from "./identity.ts";
import { readInstances } from "./instances.ts";

export type RefusalReason = "not-listed" | "unreadable";

export class TargetRefused extends Error {
  readonly reason: RefusalReason;
  readonly identity?: Identity;

  constructor(reason: RefusalReason, identity?: Identity, options?: ErrorOptions) {
    super(`target refused: ${reason}`, options);
    this.name = "TargetRefused";
    this.reason = reason;
    this.identity = identity;
  }
}

/** Pure. The list is the only authority: an identity is allowed when the list holds it, and refused otherwise. */
export function decide(
  identity: Identity,
  listed: readonly Identity[],
): { allowed: true } | { allowed: false; reason: Exclude<RefusalReason, "unreadable"> } {
  if (listed.some((made) => sameIdentity(made, identity))) return { allowed: true };
  return { allowed: false, reason: "not-listed" };
}

/** Reads the identity ON `conn`, decides against the list file; throws TargetRefused. */
export async function assertFoundationTarget(conn: Queryable, opts?: { statePath?: string }): Promise<Identity> {
  let identity: Identity;
  try {
    identity = await readIdentity(conn);
  } catch (cause) {
    throw new TargetRefused("unreadable", undefined, { cause });
  }
  // readInstances fails closed: a list that cannot be read lists nothing.
  const decision = decide(identity, readInstances(opts?.statePath));
  if (!decision.allowed) throw new TargetRefused(decision.reason, identity);
  return identity;
}

/** assertFoundationTarget on `conn`, then `work(conn)` on the same `conn`. */
export async function guarded<T>(
  conn: Queryable,
  work: (conn: Queryable) => Promise<T>,
  opts?: { statePath?: string },
): Promise<T> {
  await assertFoundationTarget(conn, opts);
  return work(conn);
}
