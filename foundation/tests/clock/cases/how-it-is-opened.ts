import { PgBoss } from "pg-boss";
import { expect } from "vitest";
import { CLOCK_SCHEMA, clockOptions, openClock } from "@dxb-foundation/clock";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";

// Piece 10's SPEC §5 T1.7: the one place that says how the clock is opened gives nobody a choice (§4.3). The address
// here leads nowhere and is never connected to: the options are looked at, and a clock that is opened is not started.

const AN_ADDRESS = "postgresql://nobody@127.0.0.1:1/nowhere";

/** SPEC §4.3, by hand: the library's constructor options for the foundation's clock — these five, with these values. */
const THE_FIVE = { connectionString: AN_ADDRESS, schema: "os_clock", migrate: false, createSchema: false, application_name: "os_clock" };

/** What §4.3 gives no caller: migration, the library creating the schema, another schema or name, the two kinds of statistics. */
const ASKED_FOR = { schema: "pgboss", migrate: true, createSchema: true, application_name: "pgboss", persistQueueStats: true, persistWarnings: true };

export function howItIsOpened(aLook: Step): void {
  aLook("T1.7 how it is opened: clockOptions(x) is exactly the five keys of §4.3 with their values — connectionString x, schema os_clock, migrate false, createSchema false, application_name os_clock — also when a second argument asks for more; clockOptions and openClock take one parameter; CLOCK_SCHEMA is os_clock; openClock(x) is the library's clock", LOOK_MS, async () => {
    expect(clockOptions(AN_ADDRESS)).toStrictEqual(THE_FIVE);
    // A parameter with a default, or a rest parameter, is not counted by `length`: the second argument is handed over too.
    expect((clockOptions as (connectionString: string, asked: object) => unknown)(AN_ADDRESS, ASKED_FOR)).toStrictEqual(THE_FIVE);
    expect({ clockOptions: clockOptions.length, openClock: openClock.length }).toEqual({ clockOptions: 1, openClock: 1 });
    expect(CLOCK_SCHEMA).toBe("os_clock");
    expect(openClock(AN_ADDRESS)).toBeInstanceOf(PgBoss);
  });
}
