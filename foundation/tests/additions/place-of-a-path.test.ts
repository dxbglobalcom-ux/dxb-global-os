import { describe, expect, it } from "vitest";
import { placeOf } from "@dxb-foundation/additions";
import type { Office, Place } from "@dxb-foundation/additions";

// SPEC §3, the one place of a changed path (T1, pure): folder, then chain, then generated, then outside.
// Each table row is a path and the place the contract gives it, written out.

const WEB: Office = { folder: "offices/web", subject: "web" };
const WEB_STUDIO: Office = { folder: "offices/web-studio", subject: "web_studio" };

describe("the folder", () => {
  it.each<[string, Place]>([
    ["offices/web", "folder"],
    ["offices/web/page.ts", "folder"],
    ["offices/web/deep/down/page.ts", "folder"],
    ["offices/web-2/x", "outside"],
    ["offices/webx", "outside"],
    ["offices/webx/page.ts", "outside"],
    ["offices/Web/page.ts", "outside"],
    ["offices", "outside"],
    ["offices/we", "outside"],
    ["elsewhere/offices/web/page.ts", "outside"],
  ])("%s is %s", (path, place) => {
    expect(placeOf(path, WEB)).toBe(place);
  });
});

describe("the chain subject", () => {
  it.each<[string, Place]>([
    ["db/schema/0010-web.sql", "chain"],
    ["db/schema/1-web.sql", "chain"],
    ["db/schema/0010-web-tables.sql", "chain"],
    ["db/schema/0010-web-tables-and-views.sql", "chain"],
    ["db/functions/web.sql", "chain"],
    ["db/functions/web_open.sql", "chain"],
    ["db/functions/web_open_page.sql", "chain"],
    ["db/reference/web.json", "chain"],
    ["db/reference/web_prices", "chain"],
    ["db/reference/web_prices.csv", "chain"],
    ["db/reference/web/prices.csv", "chain"],
    ["db/reference/web/deeper/prices.csv", "chain"],
  ])("%s is the subject's", (path, place) => {
    expect(placeOf(path, WEB)).toBe(place);
  });

  it.each([
    ["a schema file of a longer subject", "db/schema/0010-web_studio.sql"],
    ["a schema file of a subject that begins with this one", "db/schema/0010-webx.sql"],
    ["a schema file in another case", "db/schema/0010-Web.sql"],
    ["a schema file without the number", "db/schema/web.sql"],
    ["a schema file with an empty number", "db/schema/-web.sql"],
    ["a schema file whose number holds a letter", "db/schema/00a0-web.sql"],
    ["a schema file of another extension", "db/schema/0010-web.txt"],
    ["a schema file with more after .sql", "db/schema/0010-web.sql.bak"],
    ["a schema file with an empty rest", "db/schema/0010-web-.sql"],
    ["a schema file one directory deeper", "db/schema/web/0010-web.sql"],
    ["a function file of a subject that begins with this one", "db/functions/webx.sql"],
    ["a function file joined by a hyphen", "db/functions/web-open.sql"],
    ["a function file with an empty rest", "db/functions/web_.sql"],
    ["a function file of another extension", "db/functions/web.txt"],
    ["a function file with a rest and another extension", "db/functions/web_open.txt"],
    ["a function file one directory deeper", "db/functions/web/web_open.sql"],
    ["a reference file of a subject that begins with this one", "db/reference/webx.json"],
    ["a reference file with an empty extension", "db/reference/web."],
    ["a reference file with an empty rest", "db/reference/web_"],
    ["a reference file named the subject with neither extension nor rest", "db/reference/web"],
    ["a reference directory of a subject that begins with this one", "db/reference/webx/prices.csv"],
    ["a chain-shaped file outside db/", "schema/0010-web.sql"],
    ["a chain-shaped file under another directory of db/", "db/other/0010-web.sql"],
  ])("%s is outside: %s", (_what, path) => {
    expect(placeOf(path, WEB)).toBe("outside");
  });

  it.each<[string, Place]>([
    ["db/schema/0010-web_studio.sql", "chain"],
    ["db/schema/0010-web_studio-tables.sql", "chain"],
    ["db/functions/web_studio.sql", "chain"],
    ["db/functions/web_studio_open.sql", "chain"],
    ["db/reference/web_studio.json", "chain"],
    ["db/reference/web_studio/prices.csv", "chain"],
    ["db/schema/0010-web.sql", "outside"],
    ["db/functions/web.sql", "outside"],
    ["db/functions/web_open.sql", "outside"],
    ["db/reference/web.json", "outside"],
    ["db/reference/web/prices.csv", "outside"],
  ])("for the subject web_studio, %s is %s", (path, place) => {
    expect(placeOf(path, WEB_STUDIO)).toBe(place);
  });

  it("a function file of a longer subject is counted for the shorter one too — the first known limit of §8", () => {
    expect(placeOf("db/functions/web_studio_open.sql", WEB)).toBe("chain");
  });
});

describe("generated files", () => {
  it.each(["pnpm-lock.yaml", "foundation/locks/piece-1.json", "foundation/locks/inventory.json", "foundation/locks/README.md", "foundation/locks/deeper/x.json"])(
    "%s is generated",
    (path) => {
      expect(placeOf(path, WEB)).toBe("generated");
    },
  );

  it.each([
    ["the lockfile one directory deeper", "packages/pnpm-lock.yaml"],
    ["the lockfile with another extension", "pnpm-lock.yml"],
    ["the lockfile with more after its name", "pnpm-lock.yaml.bak"],
    ["the workspace file beside it", "pnpm-workspace.yaml"],
    ["the locks directory's own path", "foundation/locks"],
    ["a directory whose name begins with locks", "foundation/locksmith/a.json"],
    ["the lock tool's own file", "foundation/lock/src/cli.ts"],
    ["the locks directory in another case", "Foundation/locks/a.json"],
    ["a locks directory elsewhere", "other/foundation/locks/a.json"],
  ])("%s is outside: %s", (_what, path) => {
    expect(placeOf(path, WEB)).toBe("outside");
  });
});

describe("the order of the places", () => {
  it("a generated file inside the folder is the folder's", () => {
    expect(placeOf("foundation/locks/piece-1.json", { folder: "foundation/locks", subject: "web" })).toBe("folder");
    expect(placeOf("foundation/locks/piece-1.json", { folder: "foundation", subject: "web" })).toBe("folder");
  });

  it("the lockfile is the folder's when the folder is its path", () => {
    expect(placeOf("pnpm-lock.yaml", { folder: "pnpm-lock.yaml", subject: "web" })).toBe("folder");
  });

  it("a chain-shaped path inside the folder is the folder's", () => {
    expect(placeOf("db/schema/0010-web.sql", { folder: "db/schema", subject: "web" })).toBe("folder");
    expect(placeOf("db/functions/web_open.sql", { folder: "db", subject: "web" })).toBe("folder");
    expect(placeOf("db/reference/web/prices.csv", { folder: "db/reference/web", subject: "web" })).toBe("folder");
  });
});
