import { expect } from "vitest";
import { base, type Options } from "./fixtures";

const rules = {
  seenRuns: 3,
  unseenRuns: 2,
  unfinishedLoses: 2,
  runningMinutes: 10,
  maxRounds: 4,
  meanDrop: 0.25,
  betterBy: 0.25,
  seenFall: 0.10,
  unseenRise: 1.05,
  sameCostRise: 1.05,
  rawRiseWarns: 1.05
};
const cheap = "same quality, cheaper", improved = "better and cheaper", sameCost = "better, same cost";
const offer = { outcome: "offer", title: cheap, lostBy: null, gain: "certain" };
const lost = { outcome: "lost", title: null, lostBy: "quality" };

function check(o: Options, expected: object) {
  const t = base(7, o);
  expect(t.verdict).toMatchObject(expected);
  return t;
}

export { rules, improved, sameCost, offer, lost, check };
