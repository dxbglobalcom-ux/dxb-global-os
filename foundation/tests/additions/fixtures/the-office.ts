// The office most cases report on, and its report read in the test's own process.
import { reportOf, textOf } from "@dxb-foundation/additions";
import type { Office } from "@dxb-foundation/additions";

export const WEB: Office = { folder: "offices/web", subject: "web" };

/** The first line of every text about `WEB`, as SPEC §5 spells it. */
export const WEB_HEADER = 'additions folder="offices/web" subject=web';

/** The text of `WEB`'s report on `range` in `repo`. */
export const webText = (repo: string, range: string): string => textOf(reportOf(repo, WEB, range));
