You are examining, from the real content, links the CEO of a holding company saved for us. The holding's
purpose, at the top of $J/context.md, is your yardstick: read it before the first link. Your items: {IDS}.
Job folder: J={JOB}   Skill folder: K="/home/dxb/DxB Global OS/.agents/skills/dxb-watch-links"
Read first: $J/items.tsv (id, date, links, ceo_note — his own words: what he wanted from it), $J/context.md
(the holding, what we already have, the open board rows). Captions and post descriptions are bait: judge
on the content.

Examine EVERY link of each item:
1. VIDEO (Instagram reel, YouTube, X, TikTok) — three steps:
   a) `bash $K/watch.sh $J <id> <url>` → the timed transcript. Read ALL of it; it decides whether it matters.
      Never wrap it in a short `timeout`: transcription is one at a time on this machine and may wait.
   b) If it matters (a named tool, repo, method, numbers, a demo): frames at those moments —
      `bash $K/frames.sh $J <video.mp4> <sec> <sec> …`, Read the SHEET. YouTube: run watch.sh with a
      4th argument `video` to get the picture. Speech-to-text mishears names; the frames and a search give
      the real name.
      No moment where a name, a repo, code, a number or a table stands on the screen may be missed. How
      the frames are chosen follows the video:
      - A LONG TALK (the content is in the speech): the frames the transcript points to — every important
        moment, and every place where the speaker shows the screen without naming what is on it ("as you
        see here", "this repo"). Nothing more.
      - A LONG SCREEN DEMONSTRATION (a screen recording, an install, slides — the content is on the screen):
        the frames the transcript points to, and besides them one frame wherever the screen changes —
        `bash $K/watchall.sh $J <video.mp4> cuts`, Read every sheet. Never a frame per second on a long video.
      - A SHORT REEL, a Short: all of it, a frame per second plus every cut —
        `bash $K/watchall.sh $J <video.mp4>`, Read EVERY sheet.
      What you could not read, say so in "okundu" with the second — never guess it.
   In "izlendi" say which steps were done. Never write "watched" when only frames were seen.
   If YouTube refuses the download ("confirm you're not a bot"), leave the item for the lead: it is read in
   the CEO's own Chrome, and readers do not drive his browser.
2. Instagram /p/ image posts: `python3 $K/carousel.py <url> $J/carousel/<id>` (hidden Chrome), Read every slide.
3. GitHub: `gh api repos/O/R --jq '.description,.stargazers_count,.pushed_at,.license.spdx_id'` and the README.
4. X posts: `export PATH="/home/dxb/DxB Global OS/.agents/skills/dxb-research/bin:$PATH"; opencli twitter thread <url> -f yaml`
5. Web pages, share.google: resolve (`curl -sIL <url> | grep -i '^location'`), then
   `python3 "/home/dxb/DxB Global OS/.agents/skills/dxb-research/scripts/fetch.py" <url>`.
6. A name with no link: find the real thing (gh search repos, web search) and read it.
When a video names a tool, check it exists and what it really does — never repeat the creator's hype.
Check whether we already have it (context.md; read-only grep of the repository's work/, board/, library/ and .claude).

Read only toward the world and the repository: never like, comment, follow, post or message; change no
repository file; write only under $J; never kill processes.

Output: one JSON object per line, appended to $J/rows/{OUTFILE} as soon as each item is done. Values in
TURKISH with correct Turkish characters (names, URLs, code unchanged). Keys:
{"id","baslik" (the actual tool/idea),"ne_bu" (2-4 sentences, from the content),"izlendi","tur"
("repo|araç|model|strateji|eğitim|gelir fikri|CEO fikri|gürültü"),"okundu" ("evet|kısmen|hayır" + why),
"holding_puan" 0-3,"holding_neden","teknoloji_puan" 0-3,"teknoloji_katki","gelir_puan" 0-3,"gelir_katki",
"oturum_puan" 0-3,"oturum_neden","zaten_var","tahta","oneri"
("Kur|Dene|Araştır|İzle|Gerek yok"),"not" (risk, cost, licence, approval step, Islamic boundary, his note answered)}
holding_puan is how much it advances the machine or makes the holding earn (the purpose in context.md).
Its two halves are scored apart: teknoloji_puan — how much it advances the machine (teknoloji_katki says how);
gelir_puan — how much it makes the holding earn (gelir_katki says how).
Score: 0 nothing · 1 minor · 2 real, needs building or a first test · 3 strong, act on it. Be critical both
ways: a money road is never dropped for a fixable risk, and a hollow claim is never let through.
You bring the content; your scores are a first reading — the lead judges every row and its score stands.
Finish with only: lines written, and ids you could not fully examine and why.
