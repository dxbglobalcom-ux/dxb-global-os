import { expect } from "vitest";
import { end, rpc } from "../../artifacts/fixtures/world.ts";
import { mail, opening, type Step } from "../../birth/fixtures/scene.ts";
import { screening } from "../../birth/fixtures/screened.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { answerHistory, choice, deliveryAnswer } from "../fixtures/answer-history.ts";
import { deny, unchanged } from "../fixtures/authority.ts";
import { answer, bind, content, current, doubt, gate, record, report, submit } from "../fixtures/content.ts";
import { readDelivery, readyDelivery, request, reread, sweep } from "../fixtures/delivery.ts";

const token = "vexnuri";
// An invented two-row RGB PNG, each row a different solid colour.
const picture = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAE0lEQVR4nGOQ6FoLRAwZNi1ABAAiPwTvX0rP0QAAAABJRU5ErkJggg==", "base64");
const refuse = (ruling: string, quote = token) => ({ answer: "refuse", about: "Review", ruling, quote } as const);

export function matching(test: Step) {
  for (const mixed of [false, true]) {
    content(test, "C6 Two witnesses refuse only the delivery / " + (mixed ? "beside a picture" : "text"), async w => {
      const files: Record<string, Buffer> = { "page.html": Buffer.from("<main>Vex\u200bnuri</main>") };
      if (mixed) files["art.png"] = picture;
      const d = await readDelivery(w, { files, orderDoubt: mixed });
      const rule = await writeRuling(w.owner, w.slug, [[token, "word"]], { refuses: true });
      const at = await bind(w, d, { key: w.slug, hit: true });
      await deny(w, report(d, at, refuse(w.slug, "Fabricated")), "screen.not_in_delivery");
      const id = await record(w, d, at, refuse(w.slug), "refused");
      expect(await one(w.reader, "select ruling_id,named,term from os.screening_rulings where screening_id=$1", [id]))
        .toEqual({ ruling_id: rule.id, named: true, term: 1 });
      expect(await one(w.reader, `select s.answer,a.allowed from os.screenings s left join os.screening_answers a
        on a.screening_id=s.id where s.job_id=$1 and s.subject='order'`, [d.job]))
        .toEqual(mixed ? { answer: "asked", allowed: true } : { answer: "passed", allowed: null });
      await gate(w, d, false);
    });
  }

  content(test, "C7 Neither marks nor quotations span files. A marked clear needs a reason", async w => {
    const d = await readDelivery(w, { files: { "a.js": Buffer.from("Vexnuri zova"), "b.txt": Buffer.from("lirun") } });
    const first = await writeRuling(w.owner, w.slug, [[token, "word"]], { refuses: true });
    const other = w.id();
    await writeRuling(w.owner, other, [["zova lirun", "word"]], { refuses: true });
    const at = await bind(w, d, { key: w.slug, hit: true });
    await unchanged(w, () => bind(w, d, { key: other, hit: false }));
    await deny(w, report(d, at, refuse(other, "zova lirun")), "screen.not_in_delivery");
    await deny(w, report(d, at), "screen.say_why");
    const id = await record(w, d, at, { about: "A sample label" });
    expect(await one(w.reader, "select ruling_id,named,term from os.screening_rulings where screening_id=$1", [id]))
      .toEqual({ ruling_id: first.id, named: false, term: 1 });
    await gate(w, d, true);
  });

  for (const allow of [false, true]) {
    content(test, "C8 The named mark outside the quotation needs his answer / " + (allow ? "allow" : "no"), async w => {
      const d = await readDelivery(w, { files: { "text.txt": Buffer.from("Vexnuri. Zola.") } });
      await writeRuling(w.owner, w.slug, [[token, "word"]], { refuses: true });
      const at = await bind(w, d, { key: w.slug, hit: true });
      const id = await record(w, d, at, refuse(w.slug, "Zola"), "asked");
      await answer(w, d, id, allow);
      await answerHistory(w, d.job, [choice, deliveryAnswer(d, allow)]);
      await gate(w, d, allow);
    });
  }

  for (const kind of ["image", "mixed", "unknown", "zero", "punctuation", "empty"]) {
    content(test, "C9 No automatic clearance without substantive text / " + kind, async w => {
      const bundles: Record<string, Record<string, Buffer>> = {
        image: { "frame.png": picture }, mixed: { "frame.png": picture, "copy.txt": Buffer.from("Page") },
        unknown: { "frame.svg": Buffer.from("<svg>Vexnuri</svg>") },
        zero: { "text.txt": Buffer.from("A\0B") }, punctuation: { "text.txt": Buffer.from(" .!? ") },
        empty: { "text.txt": Buffer.alloc(0) },
      };
      const d = await readDelivery(w, { files: bundles[kind] });
      await writeRuling(w.owner, w.slug, [[token, "word"]], { refuses: true });
      const at = await bind(w, d, { key: w.slug, hit: false });
      await deny(w, report(d, at), "screen.doubt_required");
      await deny(w, report(d, at, refuse(w.slug)), "screen.not_in_delivery");
      const id = await record(w, d, at, doubt, "asked");
      await answer(w, d, id, true);
      // A substantive picture can be inspected. Empty and punctuation-only
      // versions remain ineligible even with a favourable answer.
      if (kind === "empty" || kind === "punctuation") await gate(w, d, false);
      else await end(w, d.readRun);
    });
  }

  content(test, "C10 A delivery answer cannot settle the next order question or return the deal", async w => {
    const d = await readDelivery(w);
    const id = await record(w, d, await bind(w, d), doubt, "asked");
    await answer(w, d, id, false);
    await end(w, d.readRun);
    await deny(w, opening(mail(w)), "birth.deal_has_a_job", w.owner);
    // Take completed work back in reverse dependency order under the law.
    const order = await screening(w, d.job);
    const { id: designs } = await one(w.reader, "select id from os.parts where job_id=$1 and origin='own'", [d.job]);
    for (const part of [d.reader, ...d.checks, d.producer, d.choice, designs, order]) await move(w, "part", part, "waiting");
    await move(w, "part", order, "ready");
    const run = await take(w, order);
    await deny(w, call("artifact_check", run, d.artifact, true, null), "check.not_a_checker");
    const args = [run, "doubt", await current(w), null, doubt.about, null];
    expect(await scalar(w.engine, "screen_report", ...args)).toBe("asked");
    await end(w, run);
    const next = await one(w.reader, "select id,subject from os.screenings where run_id=$1", [run]);
    expect(next.subject).toBe("order");
    expect(next.id).not.toBe(id);
    await sweep(w);
    await status(w, d.job, "waiting", "ruling");
    const history = [choice, deliveryAnswer(d, false)];
    await answerHistory(w, d.job, history);
    expect(await rpc("screen_decide", { screening: next.id, allow: true, words: null })).toEqual({ status: 200, body: "allowed" });
    await sweep(w);
    await status(w, d.job, "working");
    await answerHistory(w, d.job, [...history, { of: "screen", about: doubt.about, words: null, rulings: [] }]);
  });

  content(test, "C11 A broken reader leaves its question open. A replacement must report anew", async w => {
    const d = await readDelivery(w);
    const at = await bind(w, d);
    const first = await record(w, d, at, doubt, "asked");
    expect(await scalar(w.engine, "run_end", d.readRun, "broken")).toBe("ready");
    await sweep(w);
    await status(w, d.job, "waiting", "ruling");
    await answer(w, d, first, true);
    const readRun = await take(w, d.reader);
    const other = { ...d, run: readRun, readRun };
    await deny(w, report(other, at), "screen.not_read");
    const next = await record(w, other, await bind(w, other), doubt, "asked");
    expect(next).not.toBe(first);
    await answer(w, other, next, false);
    await answerHistory(w, d.job, [choice, deliveryAnswer(d, true), deliveryAnswer(other, false)]);
    await gate(w, other, false);
  });

  content(test, "C12 A moved ruling requires a new run, even after his answer", async w => {
    const d = await readDelivery(w);
    const id = await record(w, d, await bind(w, d), doubt, "asked");
    await writeRuling(w.owner, w.slug, [], { reach: "own" });
    await answer(w, d, id, true);
    await end(w, d.readRun);
    const ready = await readyDelivery(w, d);
    await deny(w, submit(ready), "action.screen");
    expect(await scalar(w.engine, "run_end", ready.run, "broken")).toBe("ready");
    const fresh = await reread(w, d);
    const at = await bind(w, fresh);
    await record(w, fresh, at);
    await end(w, fresh.readRun);
    await request(w, await readyDelivery(w, fresh));
  });

  for (const decision of ["refused", "no"]) {
    content(test, "C27 The same delivery under the same ruling set cannot evade a prior " + decision, async w => {
      const d = await readDelivery(w, { files: { "page.txt": Buffer.from("Vexnuri page") } });
      await writeRuling(w.owner, w.slug, [[token, "word"]], { refuses: true });
      const at = await bind(w, d, { key: w.slug, hit: true });
      if (decision === "no") {
        const id = await record(w, d, at, doubt, "asked");
        await answer(w, d, id, false);
      } else await record(w, d, at, refuse(w.slug), "refused");
      await end(w, d.readRun);
      const again = await reread(w, d);
      expect(await bind(w, again)).toBe(at);
      await deny(w, report(again, at, { about: "A sample label" }), "screen.barred");
    });
  }
}
