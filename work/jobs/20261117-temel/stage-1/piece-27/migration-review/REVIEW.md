# Atomic migration classification

The existing size rule excludes migrations. Its path check recognized the old directory but applied the handwritten code limit to the numbered migrations read from the current schema directory. The actual change for 0023 is one 55,752-byte transaction. Splitting it would allow partial application. The same rule still covers every routine and the generated TypeScript interface.

At `d966accf`, the new isolated Git test returned exit 1 for a staged legal migration. Commit `1d9a061f` brought the path check into line with the exact grammar in `foundation/chain/src/disk.ts`. Running `pnpm -s tools:test tools/tests/hooks/file-size-ratchet.test.ts` then passed 28/28, including the refusal of an oversized function alongside the migration.

Opus 5.5 at xhigh reviewed the committed files in one read-only pass. No A findings. B1 requested direct coverage of three and five digits, an underscore and empty segments. B2 requested separate citations for naming and the atomic execution in `foundation/chain/src/run.ts`. Both were applied. The same 28 cases passed and a separate call to `judged` returned true on all six malformed names. The reviewer did not have Git metadata. The lead checked `git diff --stat d966accf..1d9a061f` independently, with 26 additions across the rule and its test only. No skip option was used.

C1 remains a pre-existing, separate issue. The general size check can classify a pure rename from an exempt directory as an edit to an existing large file. A numbered migration already applied cannot be moved on a working chain. The change here does not modify rename handling.
