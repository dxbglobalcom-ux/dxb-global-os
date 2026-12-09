import { describe, expect, it } from "vitest";
import { BASELINE_FORMAT, EQUAL, byBytes, compared, linesOfTheText, offencesOfTheForm, textOfTheLines, theExpectedText } from "./fixtures/the-baseline.ts";
import { THE_PROXY_VARIABLES, asked, claimsOf, hintOf, hs256, proxyVariablesSet, signed, spelled, withoutACredential } from "./fixtures/the-platform.ts";

// Piece 16's SPEC §5 T1.8, the half that needs no instance: the committed baseline text keeps its form, and the two
// instruments that judge it — the form's check and the comparison — are each seen to go red on a text planted wrong.
// Beside them, `spelled`, which every HTTP case's answer goes through, is seen to say what a case compares and never
// a token an answer carries — since piece 16's audit, from a fixed set of fields with every run of a credential's shape
// cut out — the fixture's HTTP clients are seen to refuse a proxy variable, and the HS256 signer is held to RFC 7515's
// own example. Nothing here starts a process or opens a connection.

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
    // Since piece 16's audit (Fable B7): key, token and password are such names too, in any case; `(set)` is their only value.
    expect(offencesOfTheForm(textOfTheLines(["setting x in * app.api_KEY=a-value", "setting x in * app.refresh_token=a-value", "setting x in * app.the_Password=a-value"]))).toEqual([
      'line 2 says the value of a setting whose name holds "key"',
      'line 3 says the value of a setting whose name holds "token"',
      'line 4 says the value of a setting whose name holds "password"',
    ]);
    expect(offencesOfTheForm(textOfTheLines(["setting x in * app.api_key=(set)", "setting x in * app.refresh_token=(set)", "setting x in * app.the_password=(set)"]))).toEqual([]);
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

  it("a token signed here carries the claims it was given and reads them back; its header says HS256, and its signature is the HS256 of its own two parts under the secret's bytes", () => {
    const token = signed({ sub: "his", role: "authenticated", exp: 1 }, "a secret of this case");
    expect(claimsOf(token)).toEqual({ sub: "his", role: "authenticated", exp: 1 });
    const [head = "", body = "", signature] = token.token.split(".");
    expect(JSON.parse(Buffer.from(head, "base64url").toString("utf8"))).toEqual({ alg: "HS256", typ: "JWT" });
    expect(signature).toBe(hs256(`${head}.${body}`, Buffer.from("a secret of this case", "utf8")));
  });

  // Piece 16's audit (Sol, Astra (d)): "the HS256 helper is held to two outputs differing, not to a known vector". RFC
  // 7515, Appendix A.1 — "Example JWS Using HMAC SHA-256" — written here by hand: the JWK's `k`, the JWS Signing Input
  // (its header {"typ":"JWT",CRLF "alg":"HS256"} and its payload {"iss":"joe",CRLF "exp":1300819380,CRLF
  // "http://example.com/is_root":true}, each BASE64URL as the RFC prints them) and the signature the RFC gives.
  const RFC_7515_A_1 = {
    k: "AyM1SysPpbyDfgZld3umj1qzKObwVMkoqQ-EstJQLr_T-1qS0gZH75aKtMN3Yj0iPS4hcgUuTwjAzZr1Z9CAow",
    signingInput:
      "eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLA0KICJleHAiOjEzMDA4MTkzODAsDQogImh0dHA6Ly9leGFtcGxlLmNvbS9pc19yb290Ijp0cnVlfQ",
    signature: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
  } as const;

  it("the HS256 signer is RFC 7515's: Appendix A.1's key (the JWK's k, its bytes) and JWS Signing Input give exactly the RFC's signature — and the same input under the key's text, not its bytes, does not (the instrument)", () => {
    expect(hs256(RFC_7515_A_1.signingInput, Buffer.from(RFC_7515_A_1.k, "base64url"))).toBe(RFC_7515_A_1.signature);
    expect(hs256(RFC_7515_A_1.signingInput, RFC_7515_A_1.k)).not.toBe(RFC_7515_A_1.signature);
    // The input is the RFC's own: its two parts read back as the RFC's header and payload, line breaks and all.
    const [header = "", payload = ""] = RFC_7515_A_1.signingInput.split(".");
    expect([Buffer.from(header, "base64url").toString("utf8"), Buffer.from(payload, "base64url").toString("utf8")]).toEqual([
      '{"typ":"JWT",\r\n "alg":"HS256"}',
      '{"iss":"joe",\r\n "exp":1300819380,\r\n "http://example.com/is_root":true}',
    ]);
  });

  it("an answer is spelled from a fixed set of fields with every run of a credential's shape cut out (piece 16's audit, Sol and Astra (d)): a token, a key of the platform's new form, a run of forty base64url characters — in an error's words, its hint, a text body — each said `(cut)`; no other field of an error is kept; the platform's words and a uuid stand as they are", () => {
    const aToken = signed({ sub: "s" }, "a secret of this case").token;
    const aRun = "A".repeat(20) + "b-c_d".repeat(5);
    const answers = [
      { status: 401, body: { code: "PGRST301", message: `No suitable key: ${aToken}`, hint: `try ${aRun}`, details: aToken } },
      { status: 400, body: { error_code: "bad_jwt", msg: `invalid ${aToken.split(".").slice(0, 2).join(".")}` } },
      { status: 403, body: { code: 403, error_code: "not_admin", msg: "User not allowed: sb_secret_abcdefghij0123" } },
      { status: 500, body: `a page holding ${aRun} and ${aToken}` },
      { status: 200, body: "a text naming 0a0a0a0a-0000-4000-8000-0000000000c1" },
      { status: 200, body: { some: "object", with: aToken } },
    ];
    // The instrument: the raw answers carry them — the token in the first's words, hint and details, the run in the fourth.
    expect([JSON.stringify(answers[0]).includes(aToken), JSON.stringify(answers[3]).includes(aRun)]).toEqual([true, true]);
    expect(answers.map(spelled)).toEqual([
      "401 PGRST301 No suitable key: (cut)",
      "400 bad_jwt invalid (cut)",
      "403 not_admin User not allowed: (cut)",
      "500 a page holding (cut) and (cut)",
      "200 a text naming 0a0a0a0a-0000-4000-8000-0000000000c1",
      "200 (an object: some, with)",
    ]);
    expect(hintOf(answers[0] as { status: number; body: unknown })).toBe("try (cut)");
    expect(withoutACredential("500 unexpected_failure Error running hook URI: pg-functions://postgres/pg_catalog/jsonb_array_length")).toBe(
      "500 unexpected_failure Error running hook URI: pg-functions://postgres/pg_catalog/jsonb_array_length",
    );
  });

  it("the fixture's HTTP clients refuse to run while the caller's environment would route them through a proxy — HTTP_PROXY, HTTPS_PROXY, ALL_PROXY, NODE_USE_ENV_PROXY and their lower-case forms: each one set alone is named, by name; a request is refused before anything is sent, its value never said; with none set, none is named", async () => {
    expect(THE_PROXY_VARIABLES).toEqual(["HTTP_PROXY", "http_proxy", "HTTPS_PROXY", "https_proxy", "ALL_PROXY", "all_proxy", "NODE_USE_ENV_PROXY", "node_use_env_proxy"]);
    expect(proxyVariablesSet({})).toEqual([]);
    for (const name of THE_PROXY_VARIABLES) expect(proxyVariablesSet({ [name]: "http://user:a-password@proxy.example.test:3128" }), name).toEqual([name]);
    const kept = process.env.HTTPS_PROXY;
    process.env.HTTPS_PROXY = "http://user:a-password@proxy.example.test:3128";
    try {
      const refused = await asked({ method: "GET", path: "/auth/v1/settings" }).then(() => "asked", (refusal: unknown) => (refusal instanceof Error ? refusal.message : String(refusal)));
      expect(refused).toMatch(/through a proxy \(HTTPS_PROXY\): refused/);
      expect(refused.includes("a-password")).toBe(false);
    } finally {
      if (kept === undefined) delete process.env.HTTPS_PROXY;
      else process.env.HTTPS_PROXY = kept;
    }
  });
});
