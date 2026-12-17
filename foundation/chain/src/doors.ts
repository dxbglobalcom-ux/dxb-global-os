// Generated from the os catalogue. Do not edit.

export interface Doors {
  engine_start: { args: {  }; returns: string | null };
  engine_sweep: { args: { life: string | null }; returns: { answer: string | null; run: string | null; became: string | null }[] };
  liveness_beat: { args: {  }; returns: void };
  needs_sweep: { args: {  }; returns: { answer: string | null; job: string | null }[] };
  run_claim: { args: { lane: string | null; life: string | null }; returns: { answer: string | null; run: string | null; job: string | null; part: string | null; agent: string | null }[] };
  run_end: { args: { run: string | null; outcome: string | null }; returns: string | null };
  run_renew: { args: { run: string | null }; returns: void };
}
