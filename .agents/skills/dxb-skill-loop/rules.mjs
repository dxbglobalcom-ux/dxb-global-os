// The numbers of the verdict: the lead's choice of 2026-12-24 (contract §6). They stand here and nowhere else.
export const RULES = {
  seenRuns: 3,
  unseenRuns: 2,
  unfinishedLoses: 2,
  runningMinutes: 10,
  maxRounds: 4,
  meanDrop: 0.25,
  betterBy: 0.25,
  seenFall: 0.1,
  unseenRise: 1.05,
  sameCostRise: 1.05,
  rawRiseWarns: 1.05,
};

/** The two sides and the two jobs in their fixed order, the judges of each job, and the runs it needs a side. */
export const SIDES = ["old", "new"];
export const JOBS = ["seen", "unseen"];
export const JUDGES_OF = { seen: [1, 2], unseen: [3, 4] };
export const JUDGES = JOBS.flatMap((job) => JUDGES_OF[job]);
export const NEEDED = { seen: RULES.seenRuns, unseen: RULES.unseenRuns };
