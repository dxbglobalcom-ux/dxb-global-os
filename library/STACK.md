# The stack — what the holding's system is built with

Rewritten 2026-12-07 to what stands, with the foundation's plan for a build from zero
(`work/jobs/20261117-temel/PLAN.md`; its record of this rewrite: `zero/RECORDS.md` §7). The research of
2026-07-05 this file used to hold described a stack for an earlier build and is gone with it.

**Read this before installing, upgrading or replacing anything** (the core, §5). The four standing refusals:
no Redis, no second job runtime, no second agent framework, no raw provider keys. A tool not named here is not
installed on a hunch: it is measured for the part that needs it, named here with its version and its reason, and
only then installed. A paid thing is his click.

## 1. Installed today — measured 2026-12-07 (`pnpm-workspace.yaml`, `package.json`, the workstation)

| What | Version | What it is for |
|---|---|---|
| Node | 22 (22.23.3 on the workstation) | the one language's runtime: every part of the system is TypeScript on Node |
| pnpm | 11.10.0 | the workspace: its members are `foundation/*` and nothing else |
| TypeScript | 6.0.3 | pinned exactly in the workspace catalogue |
| vitest | ^3.0.0 | the foundation's tests and the tools' tests |
| pg | 8.22.0 | the one database driver — the chain's runner, the bench, the tests |
| supabase (CLI) | 2.109.0 | the bench: a disposable local platform stack — Postgres with the real sign-in and broadcast (PLAN §0, §1) |
| @supabase/supabase-js | 2.110.0 | the tests' client for sign-in and broadcast; no service of the system uses it yet |
| pg-boss | 12.25.1 | the clock, in its own schema `os_clock`: **system routines only** — never the queue of work (PLAN §2 F) |
| @anthropic-ai/claude-agent-sdk | 0.3.337 (its runtime binary: `claude` 2.1.337) | Anthropic's session runtime — a seat on that subscription runs through it (PLAN §2 G); installed 2026-12-07 for the seat's trial (stage 0, piece 12), in `foundation/seat` |
| zod | 4.6.7 | the session runtime's peer: the shape of a tool's input at the tool door |
| bubblewrap | 0.11.1 (the workstation's own, `/usr/bin/bwrap`) | the two boxes of a seat, its head and its hands (`foundation/wall`, piece 32); each box in a scope of the user's service manager (systemd 259), without root |
| socat | 1.8.1.1 (the workstation's own, `/usr/bin/socat`) | inside the head's box alone: hands its one road to the runner's socket (`foundation/wall`) |
| the doors' types | our own, `foundation/chain/src/types.ts` (piece 33), nothing installed | writes `foundation/chain/src/doors.ts` from a standing instance's catalogue, as the installed `pg` delivers it: `node foundation/chain/src/types.ts --address <file of mode 600 with the address>`, again with every piece that adds or changes a function. Tried and not taken (`piece-33/measure/RECEIPT.md` §5): `supabase gen types`, kysely-codegen 0.20.0, kanel 4.0.6, pgtyped 2.5.0 |

Versions are pinned in the catalogue of `pnpm-workspace.yaml`; every foundation lock hashes that file and
`pnpm-lock.yaml`, so a version changes only as a piece of its own, with its locks made again on purpose.

## 2. Fixed by the plan — installed with the part that needs it, measured then

| What | The plan's word | Open until it is built |
|---|---|---|
| One database per instance, the application in the schema `os` | PLAN §1, decision 1 | — (it stands on the bench) |
| The company's platform stack, on his workstation | the same self-hosted platform as the bench, its version pinned, its secrets made new (PLAN §6, stage 5) | every point measured on a disposable twin first (PLAN §8, item 17) |
| The session runtimes of the model companies in use — Anthropic and OpenAI today | a seat on a subscription runs through its maker's session runtime (PLAN §2 G; wishes §10) | the tool door served in the runner's process and per-turn usage: piece 12 (PLAN §8, item 1); the second maker's runtime: item 19 |
| One key-holding proxy, on the loopback only | whatever needs a provider key passes it; it alone holds the keys; prepaid balance, automatic top-up off (PLAN §2 G) | **the tool is not chosen yet.** It is chosen, pinned and named here when the model door is built; the unit of its recorded spend is measured then (PLAN §8, item 4) |
| The work queue | parts, the outbox and the clock — nothing beyond them (PLAN §9, risk 7) | — |
| The broadcast | a private `os:` topic through the broadcast's own door (PLAN §0) | the "look" window and what can be lost (PLAN §8, item 12) |
| Memory's stores, embeddings | behind memory's door; brought by B87 | the time and cost of an embedding on the hot path (PLAN §8, item 6) |
| The voice line | B12's, on the model door and the one conversation store (PLAN §6, stage 4) | its tools are named here by B12 |
| Hermes — the holding's hands and eyes | B09–B11; his decision of 2026-10-14 <!-- CEO-OK: b64-decision15-hermes-holding-hands-and-eyes-2026-10-14 --> | a pinned release at install; where a browser seat's credentials live is designed with it (PLAN §2 H) |
| The backup | B72's: database, artifact store, configuration and the list of secrets together (PLAN §6, stage 5) | — |

**The model companies are not a closed list** (his word of 2026-12-07 <!-- CEO-OK: model-companies-not-limited-to-two-others-may-be-added-2026-12-07 -->): Anthropic and
OpenAI today; another company's model may be added as a brain or as a helper worker — Google's Gemini is named as
one that may come. The small sorting model reached through a third gateway, which he approved on 2026-10-13
<!-- CEO-OK: b64-decision7-jev-first-sonnet-on-doubt-2026-10-13 -->, stands and is installed with the model door.
Every added company or gateway enters through the model register and the one key-holding proxy, is measured for
the seat it is meant for, and is named in this file with its version before it is installed.

## 3. Not used

| Not this | Why | What stands instead |
|---|---|---|
| Redis, BullMQ, Celery | a second stateful service for a load the system will not have | Postgres: parts, the outbox, the clock |
| A second job runtime, a workflow engine | two truths about what runs | the one engine (PLAN §10, decision 4) |
| A second agent framework (LangChain, LangGraph, CrewAI, AutoGen and their kind) | a second model of what an agent is, over what the session runtimes already do | the seat runner on the model door |
| A provider key in an agent's environment, a prompt, the repository or any output | untraceable spend and a leak that cannot be rotated | the one proxy; the outbox executor alone with the outward credentials |
| A vector database of its own | not measured as needed | decided behind memory's door, by B87's measurement |
| Kubernetes and its kind | an operations tax for one machine | the platform stack and system units |
| A text-to-speech voice laid under a video | cancelled for every video production, his word <!-- CEO-OK: w7-voice-hand-removed-2026-09-15 --> | the video model's own voice |

## 4. The construction's own tools

These build and check the holding; they are not parts of its system and are not installed into it: the
construction's sessions and their hands, the two blind auditors' command-line runs, the tools under `tools/`
(the film tool, the studio's recipes, the site and video tools and their tests) and the scripts under `scripts/`.
The studios' production tools are named in their own rows (B43, B84), where each is weighed with its paid twin
as the fallback.

Shared writing skill, 2026-12-18. Humanizer 5.0.0 (MIT, [source](https://github.com/blader/humanizer/tree/a7d8ee075f06e624024beac0d4485b179a5e16ab)) edits client replies for specificity and natural wording. One local copy serves Claude and Astra. See [B84](../board/rows/B84.md) for the office trial.

Construction lookup, 2026-12-19. Ollama 0.32.15 (the workstation's running service, loopback only, CPU) with two local embedding models: embeddinggemma 300M (BF16, 622 MB, Gemma Terms of Use) and bge-m3 567M (F16, 1.16 GB, MIT). Both coding clients' prompt reader names the board row or wishes bullet a sentence is about, and `tools/scripts/ops/dxb_project_memory.py --proposal` does it on demand (the index itself is `dxb_owner_index.py`). Measured on the held-out half of the probes, prompt path, run of 2026-12-19: direct sentences 84/92 at hit@1 and 88/92 at hit@3, indirect 61/97 and 66/97, no owner named on 38/40 unrelated sentences, the reader's median 196 ms a sentence with the layer on. The layer's own cost, paired on the training half on 2026-12-20 (the same 231 sentences with the layer on and off): median 91 ms (reader 208 ms with it, 114 ms without). Not covered: the ledger's decisions, the directives, the row files' detail and the foundation's plan and contracts are not owners of this layer, and only single Turkish sentences were probed, not English, long or multi-subject prompts. Kept loaded for 24 hours after the last prompt: about 1.9 GB RAM. Measure a change with `tools/scripts/ops/dxb_lookup_measure.py <probes.tsv> [--paired]`. Embeddings for the holding's memory stay B87's decision (§2).

H7 local voice rehearsal, 2026-12-18. Reuse the workstation's faster-whisper 1.2.1 with the cached Systran faster-whisper-small model (536b0662742c02347bc0e980a01041f333bce120), CPU int8 and local files only. Transcribe a supplied, bounded test attachment without recording the microphone or calling a service. See the [sales desk](../work/jobs/20261217-teklif-ve-site-paketi/sales-desk/SKILL.md).

Local voice maker, 2026-12-29. [VoxCPM2](https://github.com/OpenBMB/VoxCPM) (package 2.0.3, weights 7936080b, Apache-2.0, torch 2.11.0+cu128) on the workstation's card, on the CEO's order for the construction and the studio alike. Command `voxcpm`, how it is used well and where it is weak: `~/tools/voxcpm/README.md`. It speaks the drawn script films (B43); no seat of the holding's system is wired to it yet.
