import { describe, expect, it } from "vitest";
import { Refused, officeOf } from "@dxb-foundation/additions";

// SPEC §3, the two words the lead supplies (T1): their form is checked and nothing else; the folder is
// normalised by dropping one trailing slash. Every expected office is written out here.

/** The refusal `act` throws: a `Refused` whose reason is one line. */
function refusalOf(act: () => unknown): Refused {
  try {
    act();
  } catch (thrown) {
    expect(thrown).toBeInstanceOf(Refused);
    expect((thrown as Refused).message).not.toContain("\n");
    expect((thrown as Refused).message).not.toBe("");
    return thrown as Refused;
  }
  throw new Error("nothing was refused");
}

describe("the folder", () => {
  it.each([
    ["offices/web", "offices/web"],
    ["one segment", "web"],
    ["several segments", "a/b/c/d"],
    ["a segment with a hyphen and a dot", "offices/web-2.x"],
    ["upper-case letters, kept as they are", "Offices/Web"],
  ])("%s is accepted as written", (_what, folder) => {
    expect(officeOf(folder, "web")).toEqual({ folder, subject: "web" });
  });

  it("one trailing slash is accepted and dropped", () => {
    expect(officeOf("offices/web/", "web")).toEqual({ folder: "offices/web", subject: "web" });
  });

  it.each([
    ["empty", ""],
    ["only a slash", "/"],
    ["a leading slash", "/offices/web"],
    ["an empty segment in the middle", "offices//web"],
    ["two trailing slashes", "offices/web//"],
    ["a lone dot", "."],
    ["a lone double dot", ".."],
    ["a dot segment at the start", "./offices/web"],
    ["a dot segment in the middle", "offices/./web"],
    ["a dot segment at the end", "offices/web/."],
    ["a double-dot segment in the middle", "offices/../web"],
    ["a double-dot segment at the end", "offices/web/.."],
  ])("%s is refused", (_what, folder) => {
    refusalOf(() => officeOf(folder, "web"));
  });
});

describe("the chain subject", () => {
  it.each(["web", "x", "w3", "web_studio", "web_2", "a_b_c"])("%s is accepted as written", (subject) => {
    expect(officeOf("offices/web", subject)).toEqual({ folder: "offices/web", subject });
  });

  it.each([
    ["empty", ""],
    ["an upper-case first letter", "Web"],
    ["all upper case", "WEB"],
    ["a digit first", "1web"],
    ["an underscore first", "_web"],
    ["an underscore last", "web_"],
    ["two underscores together", "web__studio"],
    ["a hyphen", "web-studio"],
    ["a dot", "web.studio"],
    ["a space", "web studio"],
    ["a leading space", " web"],
    ["a trailing newline", "web\n"],
    ["a non-ASCII letter", "wéb"],
  ])("%s is refused", (_what, subject) => {
    refusalOf(() => officeOf("offices/web", subject));
  });
});
