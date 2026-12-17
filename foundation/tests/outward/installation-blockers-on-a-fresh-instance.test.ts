import { describe, expect } from "vitest";
import { pair, sentBack } from "../artifacts/fixtures/decision.ts";
import { ask, gate } from "../artifacts/fixtures/world.ts";
import { born, mail } from "../birth/fixtures/scene.ts";
import { check, doubt } from "../birth/fixtures/screened.ts";
import { decide, resumed, status } from "../halal/fixtures/answers.ts";
import { move } from "../runs/fixtures/stage.ts";
import { atFile22, refuses } from "./fixtures/installation-upgrade.ts";

describe("piece 27 — refuse incompatible file-22 questions before changing the schema", () => {
  const test = atFile22();
  check(test, "A An old open screening question lacks its event binding, a real answer removes that obstacle", async w => {
    const job = await born(w, mail(w));
    const screening = await doubt(w, job);
    await status(w, job, "waiting", "ruling");
    await refuses("screening wait");
    expect(await decide(screening)).toEqual({ status: 200, body: "allowed" });
    await resumed(w, job);
    await refuses("completion mapping");
  });

  check(test, "A An actual old approval ask has no sending, even after cancellation, and acquires no invented receipt", async w => {
    const job = await pair(w);
    const seat = await gate(w, job, "approval");
    await ask(w, seat.run, "approval", [1]);
    await sentBack(w, seat.run);
    await status(w, job, "waiting", "approval");
    await refuses("approval question");
    await move(w, "job", job, "cancelled");
    await refuses("approval question");
  });
});
