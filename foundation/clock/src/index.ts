// The one place that says how the foundation's clock is opened (B85 stage 0, piece 10).
// The library's objects stand in os_clock, made by the chain (db/schema/0006-clock.sql) at the library's schema
// version; the engine's login runs the library and never installs or migrates it: with migration on, a login
// that meets a newer schema or a missing version row starts as if nothing were wrong (measured, piece 10 §2.7).
// So no caller is given the choice — the options take the connection and nothing else.
import { PgBoss, type ConstructorOptions } from "pg-boss";

/** The clock's schema. The chain makes it; the library is never asked to. */
export const CLOCK_SCHEMA = "os_clock";

/** The library's schema version the chain installs. A test holds it equal to the installed library's. */
export const CLOCK_SCHEMA_VERSION = 36;

/** The library's options for the foundation's clock: exactly these, whoever opens it. */
export function clockOptions(connectionString: string): ConstructorOptions {
  return {
    connectionString,
    schema: CLOCK_SCHEMA,
    migrate: false,
    createSchema: false,
    application_name: CLOCK_SCHEMA,
  };
}

/** The clock, not started. */
export function openClock(connectionString: string): PgBoss {
  return new PgBoss(clockOptions(connectionString));
}
