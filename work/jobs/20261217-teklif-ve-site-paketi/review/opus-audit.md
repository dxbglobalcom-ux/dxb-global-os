## Sales-desk audit (I only read files; nothing was run or changed)

**Verdict:** It mostly does what the CEO asked for this trial scope. It builds one proposal with at most two extras and never charges twice for a package. Floor and cost checks block bad prices. The buyer's view carries no internal fields, `sendable` is always false, and no office is called. The voice helper stays local and only transcribes; it never classifies or prices. Realised profit is kept apart from forecasts. **No A (blocking) defects.**

**B — fix now**
1. `offer.py:106-111`, `test_requested.py:32`: if the buyer asks for something the main service already contains (`checkout` inside `shop`), it disappears from `customer.required`. Fix: also output a list mapping each such request to the line that covers it.
2. `examples/request.json:4`: "Client wants paid promotion" is put in `required:["ads"]`, so paid campaign management looks like something the buyer asked for. Fix: offer it as an option through `needs` unless the buyer explicitly asked us to manage the campaign.
3. `offer.py:152-161`: `profit` is one total covering requested and optional lines, with no tax basis. If prices include German VAT, margin is overstated by 19/119. Fix: rename it `estimated_contribution`, give separate `requested` and `with_options` totals, and require `tax_basis` in the catalogue.
4. `offer.py:116`: need tags that match nothing are dropped silently (`test_offer.py:71`, `'photo'`). Fix: report them internally as `unmatched_needs`.
5. `catalog.json:8`: the film service's proof `film-demo` is a storyboard (`film-demo.md:3`), and `learn.py:61-62` counts it as proof. Fix: add a `proof_kind` field and keep concepts apart from delivered work.
6. `learn.py:58`: closed deals cannot keep their forecast, so estimates can never be checked against reconciled profit. `learn.py:63-66` counts requested and suggested lines together, so uptake of extras can't be measured. A forecast has no period or horizon (`outcomes.json:7`: 21000 for `care`, which earns 8000/month). Fix: add an `optional` list, keep forecasts on closed rows but report them separately, split forecasts by period, and add a batch `horizon`.
7. `SKILL.md:56`: "before adoption" doesn't say who adopts the change. Fix: "propose to the CEO; adopt only on his word."
8. Test evidence gaps:
   - No test covers `offer.py` `main()`: `--customer`, duplicate JSON keys, exit codes, or the shipped example run (`SKILL.md:35-36`).
   - Ogg/Opus, the format `SKILL.md:37` uses, is never tested; only WAV is.
   - `unittest.txt` (34 passed) has no command or interpreter line.
   - `typecheck.txt` and `tools-partial.txt` come from unrelated repository runs. `tools-partial.txt` shows a failing motion-blur test (`[1,1,3]` vs `[1,1,2]`). Neither may be cited as evidence for this skill.

**C — deferred**
- `voice.py:85`: no language-confidence or no-speech check, so a wrong language or invented text can reach "confirm". `voice.py:97`: a hold gives no reason code.
- `voice.py:13`: the 8 MB size limit cuts a 44.1 kHz stereo WAV at about 47 s, below the 90 s limit.
- `voice.py:3-8`: imports run before the `-I` re-exec guard at `:89-90`, so the guard doesn't protect against modules planted in the script folder. This is harmless as long as the documented command uses `-I`.
- There is no catalogue version field, and extras are ranked by editing a copy of the catalogue (`SKILL.md:26`). Take a `rank` list in the request instead.
- `learn.py` allows only one proof per deal and has no market or channel fields.
- ⚠ UNVERIFIED: I couldn't open the link at `SKILL.md:8`, the marketing-skills folder, or the Humanizer skill, because read permission outside the review folder was denied. The `../../../../library/` link looks like it points outside the repository when installed under `.claude/skills/<name>/`.
