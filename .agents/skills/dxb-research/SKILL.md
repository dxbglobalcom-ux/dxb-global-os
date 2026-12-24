---
name: dxb-research
description: Use when a question needs information — a market, platform, product, company, rival, technology, price, rule or trend, or what people really say about something. Knowledge is what you know plus what the tools bring; you decide which the question needs, turn his request into a brief as if you would search yourself, run the fitting tools together, and bring a clear answer. For a long academic study, DxB Academic Research.
---

# DxB Research

## 1. What research is
Knowledge is what you already know **plus** what the tools bring. There is no "first". Looking at the
question, you decide at that moment: answer it yourself, research it with the tools, or both — both also
confirms what you know. When you answer from your own knowledge alone, say so in one line: *"Bunları
biliyorum; web'de aramadım — isterseniz aratırım."*
Read only: never like, comment, follow, post, share or message — the accounts are his. Never type the
holding's own names, unreleased work or a secret into a search box.

## 2. From his word to the brief
- **His depth decides the size.** "Kısaca araştır" → you, a few searches, a short answer. "Araştır" or
  "orta" or "güzel" → you plus one to three researchers, with this skill.
- **A research here is short** <!-- CEO-OK: research-short-and-on-sonnet-medium-2026-12-24 -->: this skill is the quick
  search, not a study. One researcher unless the question clearly has separate parts; each researcher's brief
  names its time, about five minutes, and what to bring back; the answer goes to him when the question is
  answered, not when every source is read. The long study is DxB Academic Research (§6). "Derin araştır" → DxB Academic
  Research (§6). "Araştırma raporu" → a page.
- **Write the brief as if you would search yourself:** what exactly to find, the short queries to type
  (3–6 words each, never his sentence), the tools by name from `TOOLS.md`, how long the return is, and what
  to bring back. A tool the question does not need is not named — a sales question opens no map reader.
- **Hand the researcher `TOOLS.md`** (this folder) with the brief: it does not load this skill. A research
  hand is opened as `general-purpose` with model sonnet at effort medium (Sonnet 5.6 medium)
  <!-- CEO-OK: research-short-and-on-sonnet-medium-2026-12-24 --> — the `helper` type has no web search.
- **Know each tool's character** and write it into the brief. ChatGPT writes long: *"Çok uzatmadan, çok
  yüzeysel olmadan, CEO'nun anlayacağı netlikte."*
- Tools marked **lead** in `TOOLS.md` — ChatGPT, the sweep, DxB Academic Research — you run yourself.

## 3. Running the tools
```bash
S="/home/dxb/DxB Global OS/.agents/skills/dxb-research"; R="$S/scripts"; export PATH="$S/bin:$PATH"   # opencli -> hidden Chrome
```
- **Equivalents run together, not as backups.** Claude WebSearch, Google and DuckDuckGo are fired at the
  same time; each brings what the other missed, and one that comes back empty costs nothing. A search uses
  Claude's own WebSearch and the toolbox together, never one alone <!-- CEO-OK: research-claude-web-and-toolbox-together-2026-10-15 -->.
- **ChatGPT researches beside us** on a deep research every time, and on a shorter one when the fact carries
  a decision — a price he will pay, a date he will act on <!-- CEO-OK: research-chatgpt-side-every-time-2026-11-07 --> <!-- CEO-OK: section-e-his-rules-fixed-2026-11-16 -->;
  Chrome closed or the extension not connected is said in the answer, never skipped in silence.
- **Whenever the tools are used, the sweep runs** in your own background as the research opens —
  40 channels at once, fitted to the question: `bash "$R/sweep.sh" "<3-6 words>" <outdir> --kisa "<3-6 words>" --set pazar|teknik|bilim|hepsi`
  (`--only` / `--skip` name channels by hand). It runs in the session, never inside a hand (a hand's wait
  stops at 4 minutes). Its raw folder goes to the researchers.
- Before researchers start, `bash "$R/probe.sh"` says which tools answer today, with a real search each;
  SPENT means an allowance ran out and STANDIN that Google was walled and a stand-in answered — the tool is
  fine and its equivalents carry the work.
- **A short research opens in one turn, and nothing in it waits in a row.** Measured 2026-12-24: the probe,
  then the sweep, then the researcher, one after another, made an eight-minute research; side by side, four.
  In that one turn, in this order: first open the researcher, then run
  `bash "$R/open.sh" "<3-6 words>" <outdir> --kisa "<3-6 words>" --set pazar|teknik|bilim|hepsi --find "<word|word>"`
  (in your background where you have one). It is the sweep and, after it, one screen of what it brought:
  which channels answered (on a short research this is the probe's answer, from the real search), what each
  one found, and the lines of the pages it has read. The other way round, the researcher does not start
  until the sweep has ended.
- **Nothing is searched or read twice.** The brief names `<outdir>`: the wide search lands there within about
  two minutes, so the researcher does not repeat it. It starts with Claude's WebSearch and the pages whose
  address is known (the subject's own site: its price, its terms), read together with `read.py` (`TOOLS.md`
  §3), then takes the rest from the folder: `python3 "$R/read.py" --sweep <outdir>`. It brings back each claim
  with the sentence it stands on, word for word, the page's address, and the folder its pages are saved in.
  While it works you read what the sweep brought, not the pages you sent it to. When it returns you check
  yourself what the answer rests on (a price, a rule, a number, a date, what someone said), once: the
  sentence in the page it saved (`python3 "$R/read.py" --saved <folder> --find "<words>"`), or at its
  address when the page was not saved.

## 4. A tool that fails
A researcher tries it once or twice and looks for the cause; then uses its equivalent from the same group;
a page that will not open goes through the reading chain's fourteen doors (`python3 "$R/fetch.py" <url>`);
what still fails comes to you by name with the cause found. You solve it yourself when that is cheap, or
hand it to a researcher at a higher effort. Every researcher ends its report with one line:
**used · failed (why) · not tried**. You read that line before you accept the work.

## 5. The answer
The answer first, plain, in his language. A source goes beside a claim that needs one — a price, a rule,
a number, a date, what someone said — never beside what everyone knows. A comparison is a table. At the
end, one line: which tools ran. A file is saved to the repository only when he says **"kaydet"**.

## 6. DxB Academic Research
The long study — sub-questions, seven platform hunters, evidence rows, counter-evidence rounds, the
audited report page: `Skill("dxb-academic-research")`. It opens when he says "derin araştır" or asks for an
academic study (his word, 2026-12-01).

## 7. Standing words
- **Licences are settled** (his standing rule, 2026-11-07 <!-- CEO-OK: licence-word-standing-rule-2026-11-07 -->):
  every open-source tool and platform is treated as licensed for the holding's work — never a blocker, a
  risk line or a question to him. Money out, contracts, identity steps and the Islamic boundaries stay at his gate.
- **Never Codex** for research (his word: *"Kodeksle alakası olmaması lazım"*).
- External cost is $0 unless he loads credit; Exa is set aside, not deleted (§ `TOOLS.md`).
