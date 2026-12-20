# Construction recall evaluation

Locked before viewing unseen inputs or labels. The existing prompt and proposal paths are the controls. Both remain available. No change to standing policy, no client records, no foundation work. A result points to evidence and cannot decide anything on the CEO's behalf.

## Comparisons

Use the same committed corpus for every arm within each wave. Record the reader and corpus hashes. Freeze synthetic inputs and independent labels before scoring. Keep them private and away from the implementation writer. Use wave one for diagnosis and a separate wave two only after changes are frozen. No fitting questions or answer keys into the index.

- Automatic control uses the user question alone, even when the assistant introduces the subject. Also measure the existing proposal command on the right side, the stronger control for assistant ideas.
- Compare original-language deep retrieval with the separate English-assisted arm. Only the latter receives an independent English restatement. For follow-ups provide recent conversation context explicitly. Do not treat supplied English as an automatic translation. Measure reformulation by a working assistant separately.
- Count correct first and within three on positives, wrong suggestions, silence on unrelated prompts including literal pointers, timeouts, missing results, median and p95 wall time and extra calls. Split by language and input class. Timings inside the reader exclude generation and client startup. Measure both client entry points separately.
- Have a reader blind to labels make final reuse, planned, partial, declined or investigate judgments from the returned leads and primary records. Compare with locked answers. Retain disagreements. No output is an authorization.

## Decision before looking

Require more indirect or follow-up hits within three than the automatic control, no fewer direct hits and no more unrelated owner false alarms for routine replacement. Keep routine latency unchanged. For optional deeper use require better total positive top-three coverage than the proposal control, no loss of direct hits, no increase in unrelated first suggestions and no worse final decisions. Require at least one correct positive per language. Report all misses even on a passing aggregate. Target under five seconds p95 for local deep retrieval on warm models. Keep failures isolated and verify fallback. Do not switch on a failing arm. A small sample cannot establish universal recall. These are engineering checks for this trial.
