import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { VERIFIER, isTheVerifierOf } from "../../roles/fixtures/catalogue.ts";
import { sqlstateOf } from "../../roles/fixtures/tcp-logins.ts";
import { cellSaid, heldBy, reachOf } from "../../separation/fixtures/attempts-cells.ts";
import { rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { theFilesPassword, theStoredVerifier } from "../fixtures/the-auditor.ts";
import { attributesOf, defaultPrivilegesOf, membersOf, membershipsOf, sharedDependenciesOn } from "../fixtures/the-catalogue.ts";
import { AUDITOR, HELD_IN_THE_THREE, ITEMS_IN_THE_THREE, ITS_SHARED_DEPENDENCIES, THE_ENUM, THE_THREE } from "../fixtures/the-lists.ts";
import { LOOK_MS, type Step, type TheRun } from "../fixtures/the-module.ts";

// SPEC §7.4 item 2: who the auditor is — the attributes and memberships of §7.2 item 1, its BYPASSRLS of item 3, and
// the "nothing else" of item 4 — each written out, read from the catalogue by the installer.
//
// One measured fact bends §7.2 item 1's "no role a member of it": on this platform a role the installer makes always
// gives the installer one membership row in it — ADMIN, neither INHERIT nor SET, granted by the platform's superuser
// (piece 5 pins the same row on the chain's five) — and the installer cannot revoke it (42501, "permission denied to
// revoke privileges granted by role supabase_admin"). The case pins that row and nothing beside it: no role may take
// the auditor's privileges, by SET or by INHERIT.

export function whoItIs(aCase: Step, run: TheRun): void {
  aCase("§7.4 item 2 who it is (§7.2 items 1, 3): LOGIN, not a superuser, none of CREATEDB, CREATEROLE, REPLICATION, and BYPASSRLS; a member of no role; its one member the installer, by the platform's own row — ADMIN, neither INHERIT nor SET, granted by supabase_admin — which the installer cannot revoke (42501)", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await attributesOf(installer, AUDITOR)).toEqual(["login=true superuser=false createdb=false createrole=false replication=false bypassrls=true"]);
      expect(await membershipsOf(installer, AUDITOR)).toEqual([]);
      expect(await membersOf(installer, AUDITOR)).toEqual([`${run.installer} by supabase_admin admin=true inherit=false set=false`]);
      const revoked = await rolledBack(installer, () => sqlstateOf(installer, `revoke ${AUDITOR} from "${run.installer}" granted by supabase_admin`));
      expect(revoked).toBe("42501");
    });
  });

  aCase("§7.4 item 2 nothing else (§7.2 item 4): the cluster depends on the auditor for an entry of an ACL on the three schemas and the seventy-nine relations, in this database, and for nothing else — no ownership, no policy, no initial privilege, nothing in another database; no default privilege of its own or given it", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await sharedDependenciesOn(installer, AUDITOR)).toEqual(ITS_SHARED_DEPENDENCIES);
      expect(await defaultPrivilegesOf(installer, AUDITOR)).toEqual([]);
    });
  });

  aCase("§7.4 item 2 its reach in the three schemas, by the catalogue (§7.2 items 2, 4): USAGE on os, os_clock, os_chain and SELECT on each of the seventy-nine relations, and nothing beside — no CREATE, no other privilege of a relation or a column, no EXECUTE on any of the sixty-seven functions, no USAGE on the enum; PUBLIC holds nothing there; each entry granted by the object's owner, none with a grant option; no policy names it", LOOK_MS, async () => {
    const reach = await reachOf([AUDITOR], THE_THREE);
    expect(reach).toEqual({ besidePublic: [...HELD_IN_THE_THREE], items: [...ITEMS_IN_THE_THREE], policies: [] });
    const { held } = await heldBy(AUDITOR, THE_THREE);
    expect(held.map((cell) => `${AUDITOR} ${cellSaid(cell)}`).sort()).toEqual(HELD_IN_THE_THREE);
    expect(await onTheInstance((installer) => valueOf(installer, "select pg_catalog.has_type_privilege($1::name, $2::text, 'USAGE')", [AUDITOR, THE_ENUM.name]))).toBe(false);
  });

  aCase("§7.4 item 2, §7.3 the server holds a SCRAM-SHA-256 verifier of the file's password, of a salt of 16 bytes — never the password", LOOK_MS, async () => {
    const [stored] = await theStoredVerifier();
    const parts = VERIFIER.exec(stored ?? "");
    expect(parts === null ? "no verifier" : `salt=${Buffer.from(parts[1] ?? "", "base64").length}`).toBe("salt=16");
    expect(isTheVerifierOf(stored, theFilesPassword()), "the stored verifier is the file's password's").toBe(true);
  });
}
