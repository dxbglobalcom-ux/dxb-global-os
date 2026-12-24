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
};

/** The two jobs in their fixed order, the two judges, and the runs each job needs a side. */
export const JOBS = ["seen", "unseen"];
export const JUDGES = [1, 2];
export const NEEDED = { seen: RULES.seenRuns, unseen: RULES.unseenRuns };
