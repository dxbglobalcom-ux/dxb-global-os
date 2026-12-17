import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { HIS_DOOR_NOT_FOUND, THE_FALLBACK, untilTheApiSays, whatTheApiServes } from "../fixtures/the-start-up-list.ts";
import { hisSession, say, type Request } from "../fixtures/the-platform.ts";

// Piece 16's audit, Sol and Astra (b): "when the API's schema setting is lost — reset, then reloaded — the list falls
// back to public and graphql_public". With the bench's fix (fixtures/the-start-up-list.ts) the fallback serves the
// platform's GraphQL placeholder alone: the installer resets authenticator's pgrst.db_schemas and sends the API's two
// reload notices, as a platform upgrade that reset it would leave it; then the ninth file's own statement (0009, line
// 26) and its two notices put it back. Every wait is bounded and says what it waited for; the setting is put back
// whatever happened.

/** The setting lost, as a reset of the role leaves it, and the API told so. */
const THE_SETTING_RESET = ["alter role authenticator reset pgrst.db_schemas", "notify pgrst, 'reload config'", "notify pgrst, 'reload schema'"];
/** The ninth file's statement and its two notices, written here by hand from db/schema/0009-his-sign-in.sql. */
const THE_NINTH_FILES_STATEMENT = ["alter role authenticator set pgrst.db_schemas = 'os'", "notify pgrst, 'reload config'", "notify pgrst, 'reload schema'"];
/** The API reloaded within 17 ms of the notices on the bench (2026-12-09); the bound is room. */
const RELOADED_WITHIN_MS = 30_000;

const theInstallerSays = (statements: readonly string[]): Promise<void> =>
  onTheInstance(async (installer) => {
    for (const statement of statements) await installer.query(statement);
  });

export function theApisFallback(aCase: Step): void {
  aCase(`T1.5 (piece 16's audit, Sol and Astra (b)) the API's fallback is closed: the installer resets authenticator's pgrst.db_schemas and sends the API's two reload notices — waited for, ${RELOADED_WITHIN_MS} ms at most, until his door is not found (${HIS_DOOR_NOT_FOUND}) — then for the anon key and for him alike: the profiles public, os, extensions and auth are not served, to a read and to calls of fn_is_ceo, memory_decide, ruling_write, screen_decide, choice_decide and verdict_write (406 PGRST106 Invalid schema: <profile>; the hint: only graphql_public), GET /rest/v1/ lists / and /rpc/graphql alone, rpc/graphql answers 200 pg_graphql extension is not enabled., his door is not found; 0009's statement and its two notices put back → he is answered 200 true again, waited for, ${RELOADED_WITHIN_MS} ms at most`, LOOK_MS + 2 * RELOADED_WITHIN_MS, async () => {
    const his = await hisSession();
    const hisDoor: Request = { method: "POST", path: "/rest/v1/rpc/fn_is_ceo", bearer: his, body: {} };
    expect(await say(hisDoor), "before the reset").toBe("200 true");
    let servedAgain = "";
    try {
      await theInstallerSays(THE_SETTING_RESET);
      const fellBack = await untilTheApiSays({ method: "POST", path: "/rest/v1/rpc/fn_is_ceo", bearer: "the anon key", body: {} }, HIS_DOOR_NOT_FOUND, RELOADED_WITHIN_MS);
      expect(fellBack.said, `waited at most ${RELOADED_WITHIN_MS} ms for the API to fall back`).toBe(HIS_DOOR_NOT_FOUND);
      expect({ anonymous: await whatTheApiServes({ apikey: "the anon key", bearer: "the anon key" }), him: await whatTheApiServes({ bearer: his }) }).toEqual({ anonymous: THE_FALLBACK, him: THE_FALLBACK });
    } finally {
      // Whatever happened above, the setting is put back and the API waited for until it serves him again, so that no
      // later case meets an API still reloading.
      await theInstallerSays(THE_NINTH_FILES_STATEMENT);
      servedAgain = (await untilTheApiSays(hisDoor, "200 true", RELOADED_WITHIN_MS)).said;
    }
    expect(servedAgain, `waited at most ${RELOADED_WITHIN_MS} ms for the API to serve os again`).toBe("200 true");
  });
}
