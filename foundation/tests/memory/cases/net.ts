import { expect } from "vitest";
import { one, stage } from "../../runs/fixtures/stage.ts";
import { decide, deny, denyDecision, offer, open, propose, transaction, type Step } from "../fixtures/doors.ts";
import { samples, value as firstWord } from "../fixtures/samples.ts";

function privateFields(fields: Record<string, unknown>, marker: string) {
  const values = Object.values(fields).map(value => String(value));
  for (let i = 0; i + 4 <= marker.length; i++) {
    expect(values.some(v => v.includes(marker.slice(i, i + 4))), "four private characters in a refusal").toBe(false);
  }
}

export function net(test: Step) {
  test("N A label ending the key or headline checks the body's first word and names the body", 60_000, () => stage(async w => {
    const { run } = await open(w);
    for (const [i, label] of [
      { key: "client-password" }, { key: "mot-de-passe" }, { key: "client-secret-key" },
      { key: "access-key" }, { headline: "The client's password" }, { headline: "Müşteri şifresi" },
      { headline: "Client ACCESS KEY" }, { headline: "Secret key" },
    ].entries()) {
      try {
        const fields = await deny(w, offer(w, run, { ...label, body: firstWord + " follows" }),
          "memory.looks_secret", "body");
        privateFields(fields, firstWord);
        await transaction(w.engine, () => propose(w, run, { ...label, body: "Short " + firstWord }));
      } catch {
        throw new Error("split label " + i + " failed its door or privacy assertion");
      }
    }
    const requested = "Requ" + "ested";
    privateFields(await deny(w, offer(w, run, { headline: "The client's password", body: requested + " in May" }),
      "memory.looks_secret", "body"), requested);
    await transaction(w.engine, () => propose(w, run, { key: "access-key", body: requested + " in May 2026" }));
    await transaction(w.engine, () => propose(w, run, { headline: "Password page", body: requested + " in May" }));
  }));

  test("N Seven forms, each prefix, word, boundary, checksum and ordinary text", 30_000, () => stage(async w => {
    for (const [i, sample] of [{ text: null, caught: false }, { text: "", caught: false }, ...samples()].entries()) {
      expect((await one(w.owner, "select os.fn_looks_secret($1) caught", [sample.text])).caught, "sample " + i)
        .toBe(sample.caught);
    }
  }));

  test("N Each caught form at each possible input leaves no trace or four private characters", 240_000, () => stage(async w => {
    const { run } = await open(w);
    const id = await propose(w, run);
    for (const [i, { text, marker, caught }] of samples().entries()) {
      if (!caught) continue;
      try {
        for (const field of ["body", "headline", "key"]) {
          if (field === "key" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(text)) continue;
          if (field === "headline" && /[\t-\r]/.test(text)) continue;
          privateFields(await deny(w, offer(w, run, { [field]: text }), "memory.looks_secret", field), marker);
        }
        if (!/[\t-\r]/.test(text)) privateFields(await denyDecision(w, id, true, text, "memory.looks_secret"), marker);
      } catch {
        throw new Error("caught sample " + i + " failed its door or privacy assertion");
      }
    }
  }));

  test("N Ordinary sentences and short forms pass through the writing doors", 120_000, () => stage(async w => {
    const { run } = await open(w);
    for (const [i, { text, caught }] of samples().entries()) {
      if (caught) continue;
      try {
        // Keep only a real proposal with a benign name. Probe legal key spellings separately.
        if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(text)) {
          await transaction(w.engine, () => propose(w, run, { key: text }));
        }
        const line = /[\t-\r]/.test(text) ? "Checked" : text;
        const id = await propose(w, run, { headline: line, body: text });
        const result = await decide(id, false, line);
        expect(result.status === 200 && result.body === null).toBe(true);
      } catch {
        throw new Error("ordinary sample " + i + " did not pass");
      }
    }
  }));
}
