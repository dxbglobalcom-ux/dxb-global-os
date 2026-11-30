# The new research skill — the audits and what was done with them

Commit audited: `9eda0198`. Auditors, blind, at the same time, on his word: Sol (gpt-6.2, high) and Fable 5.2 (high).
Raw: `blind/sol-build.raw` (outside git), `fable-audit.md`.

## Fixed (A and B, both auditors)
- Free tiers burnt: the probe no longer searches Tavily, Firecrawl, You.com without a key file (ASIDE); the
  holding's free accounts were opened by him and wired 2026-12-01 — each answered a real search.
- Exa set aside in one place (`mcpx.sh`, `DXB_EXA_ON=1`), out of the hunters' ARSENAL and roles; its key and
  every other key now travel as a header file; an echoed key is scrubbed from the answer.
- Reading doors for Tavily and Firecrawl go through `mcpx.sh`, so they use the wired key.
- Channel choice: `--skip` wins, `--only` is the whole list, `--with` passes any set; unknown names and an empty
  choice exit 2; fallback stand-ins obey the same choice.
- LinkedIn: a stand-in engine's answer counts (exit 4 → 0); no last-resort walk to linkedin.com.
- Probe states: SPENT only from a refusal; `(empty)` is EMPTY; STANDIN when Google is walled and a stand-in answers.
- Google walk: one shared clock; only a fast failure is retried; a stand-in found before the Chrome falls is kept.
- Academic skill: its own platform table replaced by a pointer to `TOOLS.md`; the hunters' dead commands
  (YouTube transcript, Facebook search) replaced; "quick road" wording gone.
- Stale references to sections of the old SKILL.md; the cupboard line; the replaced plan files removed.
- Tests: `tools/tests/research/the-right-tools.test.ts` (7).

## Settled by his word (2026-12-01)
- "Derin araştır" opens DxB Academic Research; "orta" and "güzel" use DxB Research (Fable B5).

## Older, report only (C)
- `fetch.py:447` assigns an exit code to `title`; a failed `yt-dlp --print` loses a fetched transcript.
- `fetch.py` header counts of doors disagree with the 14-door chain; `sweep.sh` reads every `.raw` in a reused folder.
- `config/registry.yaml` still names Exa in chains and closed probe commands for Reddit, LinkedIn, Weibo.
