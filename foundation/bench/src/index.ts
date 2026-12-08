// The contract of @dxb-foundation/bench, whole: everything a caller may use is exported here.

export type { Identity, Queryable } from "./identity.ts";
export { readIdentity } from "./identity.ts";

export type { RefusalReason } from "./guard.ts";
export { TargetRefused, decide, assertFoundationTarget, guarded } from "./guard.ts";

export type { InstanceRecord, ListFile } from "./instances.ts";
export { defaultStatePath, readInstances } from "./instances.ts";

export type { HostLock } from "./lock.ts";
export { LockRefused, defaultLockPath, acquireHostLock, assertHeld } from "./lock.ts";

export type { ContainerFacts, NetworkFacts, PendingRecord, VolumeFacts } from "./removal.ts";
export { RemovalRefused, selectRemovalTargets } from "./removal.ts";

export type { BenchContainer, BenchNetwork } from "./docker.ts";
export {
  statusOf,
  exposedBeyondLoopback,
  configMismatch,
  answerOf,
  adoptedVolumes,
  networkMismatch,
  twoServersAnswer,
  recordedDatabaseMismatch,
} from "./decisions.ts";

export { BENCH, PROJECT_LABEL_KEY, connectionString, stateDirectory } from "./bench.ts";

export { closedToTheEnvironment } from "./closed-to-the-environment.ts";

export type { Status } from "./instance.ts";
export { instanceStatus, destroyInstance } from "./instance.ts";

export { InstanceStands, ExposureRefused, AdoptionRefused, makeInstance } from "./make.ts";

export type { FoundationLogin } from "./logins.ts";
export { FOUNDATION_LOGINS, LoginsRefused, defaultLoginsPath, scramVerifier, setLogins, loginConnectionString } from "./logins.ts";

export { AUDITOR, AuditorRefused, auditorConnectionString, setTheAuditor } from "./auditor.ts";

export { CEO_ADDRESS, CeoRefused, bindTheCeo, ceoSignIn, defaultCeoPath } from "./ceo.ts";
