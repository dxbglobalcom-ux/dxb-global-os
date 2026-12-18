import { expect, it } from "vitest";
import { THE_BIRTH_DOORS, THE_ARTIFACT_DOORS, THE_SCREEN_DOORS } from "../../snapshot/fixtures/the-chains.ts";
import { THE_OUTWARD_DOORS } from "../../snapshot/fixtures/outward.ts";

export function doorGrants(snapshot: readonly string[], real: () => readonly string[]): void {
  function expectDefiner(door: string, grantee?: "authenticated" | "os_engine"): void {
    const prefix = `grant function ${door} `;
    const grant = (role: string) => `${prefix}to ${role} EXECUTE option f by os_owner stored`;
    const definer = `definer function ${door} `;
    expect(snapshot.filter(line => line.startsWith(prefix))).toEqual(
      grantee ? [grant(grantee), grant("os_owner")] : [grant("os_owner")],
    );
    expect(snapshot.filter(line => line.startsWith(`function ${door} `) && line.includes(" definer t "))).toHaveLength(1);
    expect(real().filter(line => line.startsWith(prefix) || line.startsWith(definer))).toEqual(
      grantee === "authenticated" ? [`${definer}owner os_owner`, grant(grantee)] : [],
    );
  }

  it("all six birth definers stay inside the chain, with only the sweep granted to os_engine", () => {
    for (const door of ["os.fn_book_signed()", ...THE_BIRTH_DOORS]) {
      expectDefiner(door, door === "os.needs_sweep()" ? "os_engine" : undefined);
    }
  });

  it("twelve screening definers: two granted to authenticated, three to os_engine, seven to nobody else", () => {
    const grants: Readonly<Record<string, "authenticated" | "os_engine">> = {
      "os.ruling_write(text,integer,text,text,boolean,boolean,text[],text[])": "authenticated",
      "os.screen_decide(uuid,boolean,text)": "authenticated",
      "os.order_read(uuid)": "os_engine",
      "os.rulings_read(uuid,integer,bytea[])": "os_engine",
      "os.screen_report(uuid,text,bigint,text,text,text,integer,bytea[])": "os_engine",
    };
    const doors = ["os.fn_ruling_signed()", ...THE_SCREEN_DOORS];
    expect(new Set(doors).size).toBe(12);
    expect(doors.filter(door => grants[door]).sort()).toEqual(Object.keys(grants).sort());
    for (const door of doors) expectDefiner(door, grants[door]);
  });

  it("eleven artifact definers, five granted to the engine, two to him and four to nobody else", () => {
    const grants: Readonly<Record<string, "authenticated" | "os_engine">> = {
      "os.artifact_ask(uuid,text,text,integer[],uuid)": "os_engine",
      "os.artifact_check(uuid,integer,boolean,text)": "os_engine",
      "os.artifact_open(uuid,integer)": "os_engine",
      "os.artifact_put(uuid,text,integer,text,text)": "os_engine",
      "os.artifacts_read(uuid)": "os_engine",
      "os.choice_decide(uuid,integer,text)": "authenticated",
      "os.verdict_write(uuid,uuid,integer,text,text)": "authenticated",
    };
    expect(new Set(THE_ARTIFACT_DOORS).size).toBe(11);
    expect(THE_ARTIFACT_DOORS.filter(door => grants[door]).sort()).toEqual(Object.keys(grants).sort());
    for (const door of THE_ARTIFACT_DOORS) expectDefiner(door, grants[door]);
  });


  it("outward delivery grants only the decision to authenticated and four calls to the engine", () => {
    const grants: Readonly<Record<string, "authenticated" | "os_engine">> = {
      "os.action_decide(uuid,text,boolean,text)": "authenticated",
      "os.action_request(uuid,text,integer,uuid,uuid)": "os_engine",
      "os.actions_read(uuid)": "os_engine",
      "os.delivery_unreadable(uuid,integer,text)": "os_engine",
      "os.program_report(uuid,uuid,uuid,bytea)": "os_engine",
    };
    const doors = [...THE_OUTWARD_DOORS, "os.fn_action_previous()", "os.fn_delivery_outcome()", "os.fn_route_generation()"];
    expect(new Set(doors).size).toBe(44);
    expect(doors.filter(door => grants[door]).sort()).toEqual(Object.keys(grants).sort());
    for (const door of doors) expectDefiner(door, grants[door]);
  });
}
