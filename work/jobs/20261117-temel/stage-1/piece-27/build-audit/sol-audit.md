# B85 · Stage 1 · Piece 27 · Blind implementation review

**Verdict: REFUTED.** On `d8c6025d`, the exact-delivery approval transaction stood up to the supplied role, replay, and rollback tests. Four defects block the piece: a held dependent can publish stale work, a live upgrade omits program-case bindings and can assign the wrong recipient, and one sweep can retain locks on multiple jobs.

The reviewed requirement covers the built and checked website sample, fresh CEO permission for each revised delivery, covered corrections on the same job, and the small software example without a design choice. Client software closes on verified acceptance of the exact sending. Internal software closes on a separate verified use by its assigned recipient. Sources: `ceo/00-CEO-WISHES.md:147`, `:160`, `:195`, `ceo/ceo-approvals.json:2938`, `:3197`, `:4951`, `work/jobs/20261117-temel/PLAN.md:1010`, `:1071`, and `work/jobs/20261117-temel/stage-1/BUILD.md:623`.

### A1 · A held dependent can publish through `run_end`

**Claim** A reply hold or covered correction blocks stale publication by a dependent already running. **Verdict** REFUTED.

**Finding** Take a dependent of an accepted sample with the opening `os_engine` session and stage a version through `artifact_put`. Commit a reply hold using the intake fixture. The same engine can then call `run_end(..., 'done')`. The run and part become `done`, and the staged version can become the version in force while the hold still stands.

**Evidence** SPEC §7.1 requires affected runs to drain without stale publication. `fn_run_may_act` checks the hold, but the end path does not. L31 tests a fresh `artifact_put` after the hold and then ends the run as `broken`. `db/functions/fn_run_may_act.sql:52`, `db/functions/run_end.sql:31`, `db/functions/fn_run_over.sql:125`, `db/functions/fn_artifacts.sql:12`, `foundation/tests/outward/cases/completion-site-corrections.ts:91`.

**Correction required** Recheck the hold under the job lock before recording a successful end. Provide a drain outcome that leaves the staged result out of force. Regress both commit orders and confirm that unrelated work can still finish.

### A2 · A mapped live upgrade leaves the existing program spec unbound

**Claim** A compatible 0022 internal program can continue after a reviewed upgrade. **Verdict** REFUTED.

**Finding** On 0022, finish the maker through `os_engine` and leave its checker ready. The installer supplies matching cases and the reviewed mapping. The migration accepts the job and copies its terms, but writes no `program_inputs` for the standing spec. After a successful checker call, `program_report` refuses `program.wrong_case`. The existing test writes a replacement spec after upgrading, which creates the missing bindings.

**Evidence** SPEC §§7.1, 23. `db/schema/0023-the-outward-path.sql:875`, `:894`, `:906`, `db/functions/program_report.sql:79`, `db/functions/fn_desk_write.sql:241`, `foundation/tests/outward/fixtures/installation-program.ts:65`.

**Correction required** Validate the effective spec and bind its exact reviewed cases atomically with the mapping. Test upgrade after the maker has finished, then check, use and close without rewriting instructions. Refuse an unmappable effective spec atomically.

### A3 · A mapped internal job can be claimed by the wrong recipient

**Claim** The reviewed upgrade preserves the exact internal-use assignment. **Verdict** REFUTED.

**Finding** Upgrade an internal job whose old `program.use` part has no named agent, with two active agents in the recipient seat. The migration accepts the unnamed part. Give the other agent the lower load or the winning UUID at equal load. `os_engine` assigns that agent, then `program_report` refuses `program.not_assigned`. A retry can select the same agent again.

**Evidence** SPEC §§7.1, 23. Fresh birth pins the agent. The migration permits a null assignment and ordinary claims use seat load. The upgrade fixture installs one recipient in that seat. `db/schema/0023-the-outward-path.sql:886`, `db/functions/fn_first_parts.sql:17`, `db/functions/run_claim.sql:115`, `db/functions/program_report.sql:60`, `foundation/tests/outward/fixtures/installation-program.ts:30`.

**Correction required** Make claims on migrated use parts honor the mapped principal. Add a two-agent upgrade case where the other agent would win ordinary seat selection.

### A4 · One sweep retains several job locks

**Claim** The sweep observes the one-job-per-transaction rule while skipping ineligible candidates. **Verdict** REFUTED.

**Finding** Prepare two internal jobs with all parts done and a nonmatching use result, using the L6 control. In one transaction, `os_engine` calls `needs_sweep()` and leaves the transaction open. Both jobs fail completion, but both job locks survive the call. A second session using the fixture owner can confirm each lock independently with `FOR NO KEY UPDATE NOWAIT`.

**Evidence** SPEC decision 21 and §7.1. The sweep locks each candidate outside a scope that would release the lock on a false result. `db/functions/needs_sweep.sql:128`, `db/functions/fn_job_complete.sql:59`, `foundation/tests/outward/cases/completion-program.ts:119`.

**Correction required** Release each unsuccessful candidate’s locks before advancing. Regress with two ineligible jobs followed by an eligible one and verify that only the advancing job remains locked.

### B · Controls that held

- **Claim** Only the CEO’s exact signed decision can enqueue a delivery. **Verdict** STANDS AFTER ATTEMPTED REFUTATION. **Finding** The supplied tests covered a misleading label, a real signed-in stranger, forged claims, wrong hashes, identical and changed replays, eight concurrent callers, restored route values, and injected failures at each write. **Evidence** SPEC decisions 15–21. `db/functions/action_decide.sql:12`, `:58`, `db/schema/0023-the-outward-path.sql:321`, `verify-piece-27.out:125`. **Correction required** None for these controls.
- **Claim** The exercised screening and completion paths distinguish a checked, accepted client delivery from verified internal use. **Verdict** STANDS AFTER ATTEMPTED REFUTATION. **Finding** The tests exercised byte substitution, screening refusals and limits, wrong sending and timing, two correction rounds, closure rollback, an unsent newer version, and separate software check and use. Receipt and intake facts came from fixtures. **Evidence** SPEC §§3, 7–8. `db/functions/fn_gate_met.sql:7`, `db/functions/fn_job_complete.sql:30`, `verify-piece-27.out:168`, `:283`, `:313`. **Correction required** The four regressions above.

### C · Pre-existing lock order

**Claim** A foreign opener is refused before `run_end` waits on its job. **Verdict** REFUTED. **Finding** `run_end` locks the job and run before comparing the opener. SPEC §23 explicitly carries this earlier issue forward. **Evidence** `db/functions/run_end.sql:25`, `work/jobs/20261117-temel/stage-1/BUILD.md:1036`. **Correction required** At the scheduled `run_end` change, reject the foreign opener before either lock and keep the post-lock liveness check.

**Coverage and limits.** This was a read-only source review. The four counterexamples follow from the code and were not rerun. All 255 indexed files matched the supplied hashes. The supplied clean verification recorded **216/216** and exit 0, and typecheck recorded exit 0. The earlier red baseline recorded 173 failures, many at missing schema objects. The latest indexed older controls account for **6,068 passes across separate runs and corrections**. The clean and anchor comparison in `proof.log` identifies a different revision with working-tree changes. Scale evidence covers 200,000 desk decisions and the contention fixture with 32 healthy and 12 held jobs. Larger queues, real ingress, runner and rendering fidelity, and actual dispatch and receipt writing remain unverified in this pass. Raw evidence: `work/jobs/20261117-temel/stage-1/piece-27/build-audit/blind/`.
