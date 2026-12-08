import { describe, expect, it } from "vitest";
import { BASELINE_FORMAT, EQUAL, byBytes, compared, linesOfTheText, offencesOfTheForm, textOfTheLines, theExpectedText } from "./fixtures/the-baseline.ts";
import { signed, claimsOf, spelled } from "./fixtures/the-platform.ts";

// Piece 16's SPEC §5 T1.8, the half that needs no instance: the committed baseline text keeps its form, and the two
// instruments that judge it — the form's check and the comparison — are each seen to go red on a text planted wrong.
// Beside them, `spelled`, which every HTTP case's answer goes through, is seen to say what a case compares and never
// a token an answer carries. Nothing here starts a process or opens a connection.

const A_TEXT = textOfTheLines(["extension a 1.0 in s", "setting * in postgres app.settings.jwt_secret=(set)", "setting anon in * statement_timeout=3s"]);

describe("piece 16 — the platform's baseline text and the instruments that judge it, without the bench", () => {
  it("T1.8 the committed text keeps its form: `baseline-format 1` first, each line after the one before it by its bytes, no empty line, one newline at the end, no value of a setting whose name holds secret; it holds the two role settings the chain says (0009) — authenticator's pgrst.db_schemas=os and authenticated's statement_timeout=8s — and the signing secret only as (set)", () => {
    const text = theExpectedText();
    expect(offencesOfTheForm(text)).toEqual([]);
    expect(text.split("\n")[0]).toBe(BASELINE_FORMAT);
    const lines = linesOfTheText(text);
    expect(lines).toEqual(byBytes(lines));
    expect(lines).toContain("setting authenticator in * pgrst.db_schemas=os");
    expect(lines).toContain("setting authenticated in * statement_timeout=8s");
    expect(lines.filter((line) => line.includes("jwt_secret"))).toEqual(["setting * in postgres app.settings.jwt_secret=(set)"]);
  });

  it("T1.8 the form's check is red, each offence named, for a text planted wrong: lines out of byte order, a line twice, an empty line, another first line, no newline at the end, two at the end, a secret's value said", () => {
    expect(offencesOfTheForm(A_TEXT)).toEqual([]);
    const [format, first, second, third] = A_TEXT.replace(/\n$/, "").split("\n");
    expect(offencesOfTheForm(`${[format, second, first, third].join("\n")}\n`)).toEqual(["line 3 does not come after line 2 by its bytes"]);
    expect(offencesOfTheForm(`${[format, first, first, second, third].join("\n")}\n`)).toEqual(["line 3 does not come after line 2 by its bytes"]);
    expect(offencesOfTheForm(`${[format, first, "", second].join("\n")}\n`)).toEqual(["line 3 is empty", "line 3 does not come after line 2 by its bytes"]);
    expect(offencesOfTheForm(`${["baseline-format 2", first].join("\n")}\n`)).toEqual(['the first line is not "baseline-format 1"']);
    expect(offencesOfTheForm(A_TEXT.replace(/\n$/, ""))).toEqual(["the text does not end with exactly one newline"]);
    expect(offencesOfTheForm(`${A_TEXT}\n`)).toEqual(["the text does not end with exactly one newline", "line 5 is empty", "line 5 does not come after line 4 by its bytes"]);
    expect(offencesOfTheForm(textOfTheLines(["setting * in postgres app.settings.jwt_secret=a-value"]))).toEqual(['line 2 says the value of a setting whose name holds "secret"']);
    expect(offencesOfTheForm(textOfTheLines(["setting x in * my.SECRET_thing=a-value"]))).toEqual(['line 2 says the value of a setting whose name holds "secret"']);
  });

  it("T1.8 lines are sorted by their bytes, not by any collation: upper case before lower, `*` before a letter, `_` after an upper-case letter and before a lower-case one", () => {
    expect(byBytes(["setting b", "setting a", "setting B", "setting *", "setting _", "setting Z"])).toEqual(["setting *", "setting B", "setting Z", "setting _", "setting a", "setting b"]);
  });

  it("T1.8 the comparison says each moved line on its side and nothing else: equal for the same lines; a line planted in the database alone; a value changed — the text's line and the database's", () => {
    const lines = linesOfTheText(A_TEXT);
    expect(compared(lines, lines)).toEqual(EQUAL);
    expect(compared(lines, byBytes([...lines, "setting anon in * lock_timeout=1s"]))).toEqual({ expectedOnly: [], databaseOnly: ["setting anon in * lock_timeout=1s"] });
    const changed = lines.map((line) => line.replace("statement_timeout=3s", "statement_timeout=4s"));
    expect(compared(lines, changed)).toEqual({ expectedOnly: ["setting anon in * statement_timeout=3s"], databaseOnly: ["setting anon in * statement_timeout=4s"] });
  });

  it("every HTTP case's answer is spelled from the platform's own words: the sign-in service's error — status, error_code, msg; the data API's — status, code, message; a scalar or {} as JSON; an array by its count; a sign-in's body as `(a session)`, never its token; another object by its keys alone; a text as itself", () => {
    const session = { access_token: signed({ sub: "s" }, "a secret of this case").token, token_type: "bearer" };
    const answers = [
      { status: 422, body: { code: 422, error_code: "signup_disabled", msg: "Signups not allowed for this instance" } },
      { status: 401, body: { code: "42501", details: null, hint: null, message: "permission denied for schema os" } },
      { status: 200, body: true },
      { status: 200, body: {} },
      { status: 200, body: [{ id: 1 }, { id: 2 }] },
      { status: 200, body: session },
      { status: 200, body: { id: "x", email: "e" } },
      { status: 404, body: "404 page not found\n" },
    ];
    const said = answers.map(spelled);
    expect(said).toEqual([
      "422 signup_disabled Signups not allowed for this instance",
      "401 42501 permission denied for schema os",
      "200 true",
      "200 {}",
      "200 (rows: 2)",
      "200 (a session)",
      "200 (an object: email, id)",
      "404 404 page not found",
    ]);
    expect(said.some((line) => line.includes(session.access_token))).toBe(false);
  });

  it("a token signed here carries the claims it was given and reads them back; its signature is HS256 of its two parts", () => {
    const token = signed({ sub: "his", role: "authenticated", exp: 1 }, "a secret of this case");
    expect(claimsOf(token)).toEqual({ sub: "his", role: "authenticated", exp: 1 });
    const [head] = token.token.split(".");
    expect(JSON.parse(Buffer.from(head ?? "", "base64url").toString("utf8"))).toEqual({ alg: "HS256", typ: "JWT" });
    expect(signed({ sub: "his", role: "authenticated", exp: 1 }, "another secret").token).not.toBe(token.token);
  });
});
