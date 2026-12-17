// Only these words may reach the CLI. Errors from Docker and the cold
// services can include private definitions, even when starting a copy.
type Reason =
  | "missing-cache" | "invalid-cache" | "cache-exists" | "stale-cache" | "stale-config" | "stale-image"
  | "destination-exists" | "instance-present"
  | "wrong-daemon" | "incompatible-stack" | "startup-failed"
  | `port-${number}` | "port-probe-failed";

export class WarmRefusal extends Error {
  readonly reason: Reason;

  constructor(reason: Reason) {
    super(reason);
    this.reason = reason;
  }
}
