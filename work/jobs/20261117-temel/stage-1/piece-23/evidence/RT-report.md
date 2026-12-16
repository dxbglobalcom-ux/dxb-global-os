# Reading hand — piece 23 tests vs contract (in progress)

## Part 2a — the net's samples against an independent matcher of decision 4
Matcher: /tmp/rt-hand-p23/s/matcher.mjs (written from SPEC.md:110-130 alone). Runner: /tmp/rt-hand-p23/s/run-samples.mjs.
Output: `samples 586 caught 235 differ 0`.
Under the other reading of form 4 ("characters" = zero or more, user or password empty): 2 differ —
sample 117 `x://:z@` (test: passes) and sample 118 `x://q:@` (test: passes). The contract does not fix one-or-more vs zero-or-more;
`redis://:password@host` is a real, common form with an empty user. GAP the contract must close.

## Part 3b — the file reading (fixtures/source.ts) against right, ordinary spellings
Planted doors in /tmp/rt-hand-p23/doors, read by the test's own `inspect` (/tmp/rt-hand-p23/s/inspect.mjs):
- memory_decide.sql (house style, client row locked as `perform 1 from os.clients c where c.id = p.client_id for no key update`) => ["second scope"]  FALSE RED
- memory_decide_locals.sql (same, through a local `held := p.client_id`) => []
- memory_decide_composite.sql (`p os.memory_proposals;` declared without %rowtype) => ["decider"]  (house rule, desk reader the same)
- memory_propose.sql => [] ; memory_propose_composite.sql => ["early memory"] ; memory_propose_format.sql (pg_catalog.format in a message) => ["unresolved"] (house rule)
- memory_recall.sql (FOR record loop) => [] ; memory_recall_record.sql (`select f.proposal,... into item from os.fn_memory_in_force(...) f; ... where p.id = item.proposal`) => ["proposal join"]  FALSE RED ; memory_recall_star.sql (`select * into item`) => ["proposal join"]  FALSE RED
- fn_memory_last.sql (`e.company_id = company and (e.client_id = client or (both null))`) => [] ; fn_memory_last_row.sql (row comparison) => ["scope"]
- fn_memory_in_force.sql (language sql over fn_memory_last) => []

## Checks of the writer's report
- typecheck: `pnpm -C ... -s foundation:typecheck` exit 0 (confirmed).
- real-file review via node (/tmp/rt-hand-p23/s/real.mjs): missing = the 8 piece files, issues [] (confirms TA §2).
- samples 586 / caught 235 (confirmed). Max file 14678 bytes (confirmed). 17 files (confirmed).
- Lock closure: TA lists 5 direct imports; the transitive closure is 25 files outside memory/ (/tmp/rt-hand-p23/s/closure.mjs).

## Ranked must-change list (summary)
1 source.ts scope(): decide's client-row lock `c.id = p.client_id` -> "second scope" (false red).
2 source.ts joinsById(): `select ... into rec from fn_memory_in_force(...)` then `p.id = rec.proposal` -> "proposal join" (false red).
3 key grammar ASCII vs "small letters" (rows/proposing/reading) — contract gap.
4 recall: malformed / "" wanted_key -> 22023 vs no_such_entry — contract gap.
5 form 4 one-or-more vs zero-or-more (samples 117,118) — contract gap.
6 memory.proposed actor not fixed by contract; test fixes proposer.
7 no_such_kind "says which sort" not proved (messages of the two sorts never compared).
8 catalogue: column order of place_key / client_key uniques not fixed by contract.
9 decide under REPEATABLE READ: PostgREST per-function isolation unmeasured.
