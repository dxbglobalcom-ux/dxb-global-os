**Verdict: the new `SKILL.md` does what he asked; the commit as a whole does not yet.** The tools side is unproven or broken in places, and the new texts disagree with each other. One finding blocks (A1).

**Limits of this audit.** I had no shell, so I could not run `git show 9eda0198` or execute anything. I read the files as they stand in `/home/dxb/work`, and told this commit's lines from older ones only by their dated comments. Every runtime claim below is derived from the code and is ⚠ UNVERIFIED at runtime. Paths are relative to `.claude/skills/dxb-research/` unless written in full.

## Does it do what he asked?

| His word | Where | Verdict |
|---|---|---|
| No "first"; the manager decides at that moment and says "biliyorum, aramadım, isterseniz aratırım" | `SKILL.md:9-12` | PASS |
| Knowledge = own + research | `SKILL.md:9` | PASS |
| Equivalents run together; no map reader on a sales question | `SKILL.md:22,33-35` | PASS |
| Brief written as if the manager searched; size from his depth; ChatGPT writes long | `SKILL.md:17-27` | PASS |
| Broken tool: 1–2 tries, then the manager, then a higher-effort hand | `SKILL.md:47-51` | PASS |
| Source only where a claim needs one | `SKILL.md:54-55` | PASS |
| Simple, not suffocating | 68 lines, 7 sections | PASS for `SKILL.md`; the academic file is not (B6) |
| The 7-layer study is named DxB Academic Research | `dxb-academic-research/SKILL.md` | PASS on the name; routing of "derin" is open (B5) |
| Sweep whenever tools run, fitted, free tiers not burnt | `sweep.sh:99-125` | PARTIAL (A1, B1, B2, B3) |
| Exa set aside, not deleted | `sweep.sh:109`, `fetch.py:264`, `probe.sh:89` | PARTIAL (B4) |
| Tools work; if not, make them work | `probe.out` | FAIL as evidence (B7) |

## A — blocks

**A1 · Claim: LinkedIn is found by a site-scoped search (`sweep.sh:347`) · FAIL**
- **Finding:** the channel runs `hidden.py google`, which exits 4 whenever Google is walled and a stand-in is read (`hidden.py:927-933`). The academic file calls that fall "by design" (`dxb-academic-research/SKILL.md:59`), so `linkedin` is stamped `FAIL (kod 4)` on nearly every sweep.
- **Impact 1:** `ingest.py:115,129` drops the rows of any channel whose code is not 0.
- **Impact 2:** the registry stand-ins (`config/registry.yaml:77`, google and duckduckgo) have normally already run, so the cascade reaches the last resort (`sweep.sh:632-636`). That is `fetch.py "https://linkedin.com/search?q=…"`, whose chain includes the signed-in door (`fetch.py:481`).
- **Scenario:** every sweep ends either in an automated search on his LinkedIn account, which `TOOLS.md:33` says has a monthly limit, or in a login page saved as "ACILDI".
- **Evidence:** `probe.out:28` shows `google FAIL`.
- **Correction:** treat exit 4 with results as answered for this channel, and give `linkedin` no walk to linkedin.com.

## B — fix now

**B1 · Claim: free tiers are not burnt every time · FAIL**
- `probe.sh:94-96` now fires a real keyless search on Tavily, Firecrawl and You.com on every probe, and `SKILL.md:43` orders a probe before researchers start.
- The sweep's own reading chain calls keyless `tavily_extract` and `firecrawl_scrape` (`fetch.py:249-258`), and both ignore a wired key file.
- `TOOLS.md:3-4,19` tells every hand to run the three "together" on each search. This is a conflict between his two words (run equivalents together vs. don't burn the tiers) and needs one line from him.
- **Correction:** probe the three only by name or when a key file exists; route the two fetch doors through the keyed path.

**B2 · Claim: `--with exa` brings Exa back (`TOOLS.md:22`) · FAIL under any `--set`**
- `want_channel` still requires membership in the set list, and `WEB_SET` (`sweep.sh:99`) has no `exa`.
- **Correction:** a `--with` channel passes the set test.

**B3 · Claim: `--only` / `--skip` name the channels by hand · PARTIAL**
- The fallback cascade (`sweep.sh:569-614`) checks only the aside list, so a skipped or un-named channel still fires as a stand-in.
- **Correction:** apply `want_channel` to stand-ins.

**B4 · Claim: Exa does not come up again; a key is never a process argument · FAIL**
- `fleet/ARSENAL.md:115` still tells the hunters to call `mcpx.sh exa`, which nothing gates.
- A keyed failure there raises `notify-send "Exa kredisi bitti"` on his screen (`mcpx.sh:196-200`).
- `mcpx.sh:39` puts the Exa key in curl's argv, while the comment at `:33-34` says the opposite. This is older code, but it breaks a fixed decision of this job.
- **Correction:** gate `mcpx.sh exa` behind `DXB_EXA_ON=1`, send the key as a header file like `:178`, and fix the ARSENAL line.

**B5 · Claim: "derin" gets several researchers plus an offer (`SKILL.md:18-19,60-61`) · UNSETTLED**
- His sentence was "bu katman olayı derin araştırmada önemli". The skill makes "derin" run without the layers unless he accepts an offer.
- **Correction:** ask him in one line whether "derin" opens DxB Academic Research directly; do not choose silently.

**B6 · Claim: the academic file is the same toolbox as `TOOLS.md` (`dxb-academic-research/SKILL.md:10`) · FAIL**
- It carries its own table, which contradicts `TOOLS.md` and the scripts:
  - `:62` gives `opencli youtube transcript`, which `TOOLS.md:54` says fails.
  - `:65` gives `opencli facebook search`, which `sweep.sh:308` records as "Navigation rejected".
  - `:67` reads Reddit search with `--text`, which returns no thread links.
  - `:72` says Weibo "waits on his own sign-in", which he refused (`sweep.sh:352`).
  - `:36,42-43` still speak of a "quick road".
- `fleet/ARSENAL.md:106,109` has the same dead commands.
- **Correction:** delete the table and point to `TOOLS.md`.

**B7 · Claim: the probe shows which tools answer · evidence does not support "working"**
- `probe.out` shows `google FAIL`, `firecrawl FAIL` (not SPENT, so the classifier misses its wording or the keyless door is closed), `facebook TIMEOUT` and `linux-do AUTH`.
- `facebook` timed out at 20,027 ms, but `probe.sh:60` gives it 60 s. So `probe.out` was not produced by the committed file.
- **Correction:** re-run the probe and attach the output; settle Firecrawl's state.

**B8 · Claim: the probe's states are true · PARTIAL**
- The SPENT test runs before the exit code and matches "was reached" or "limit exceeded" in any live search result (`probe.sh:66`), so a working channel can read SPENT.
- Parallel's probe filters out its own quota line (`probe.sh:93`), so a spent Parallel reads FAIL.

**B9 · Claim: a failing engine is tried twice (`hidden.py:903-916`) · regression in time**
- Every exception is retried, including a 50 s timeout or a slot timeout. The worst case is 300 s against a stated `--timeout 150`, the sweep's 180 s kill and the probe's 60 s.
- **Correction:** retry only fast failures, inside one shared deadline.

**B10 · Reddit channel (`reddit-search.sh:12-13`) · PARTIAL**
- It prints addresses only, so titles and bodies are gone. `dxb-academic-research/SKILL.md:83-84` still says the sweep brings Reddit bodies.
- `sweep.sh:273` executes the file directly; I could not check its exec bit, and the test stub sets its own (`tools/tests/research/engine-copy.ts:130`).

**B11 · Smaller text and coverage gaps**
- `TOOLS.md:55` points hands at a raw Gemini key in `.env.daemon` with no wrapper script.
- "40 channels" (`SKILL.md:40`, `TOOLS.md:21`) is the map count; 36 fire without key files.
- `sweep.sh:149,394,398` and `bin/opencli:86` cite `SKILL.md` §0 and §8, which no longer exist.
- `.claude/CUPBOARD.md:10` still describes `dxb-research` as the fleet.
- `TOOLS.md:19` states the keyed path as fact while `mcpx.sh:168-169` marks it UNVERIFIED.
- No test covers `--set/--only/--skip/--with`, the aside logic, SPENT, the key header or the retry. `tests.out` shows only the tail of the run (52 files, 959 tests passed, exit 0).

## C — older, report only

- `fetch.py:447` assigns the exit code to `title`. A failed `yt-dlp --print` raises `AttributeError` and the transcript already fetched is lost; the title line is never printed.
- `fetch.py:20` says the stealth door "solves the ordinary bot challenge"; the command at `:226` passes no solve flag.
- `fetch.py:12-31` lists 13 doors and `sweep.sh:824` says nine; the chain has 14, one of them shut (Exa).
- `sweep.sh:754` reads every `.raw` in the folder, so a narrower second sweep into the same folder reads the first one's channels.
- `config/registry.yaml` still names Exa in its chains, and its Reddit, LinkedIn and Weibo probes are the closed commands.
- `PLAN.md` in the blind folder describes a different design (`road.py`, `health.py`, SearXNG) that this commit does not contain. If he replaced it, it should go.
