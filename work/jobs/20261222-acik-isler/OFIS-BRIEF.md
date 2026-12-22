# The office he stands in: one brief, two designers, each alone (2026-12-22)

Makers: Opus 5.6 (xhigh) and GPT-6.3 Astra (high). Neither opens the other's folder, nor any earlier drawing of this
job (`work/jobs/20261222-acik-isler/looks/`), nor an earlier page (`tools/scripts/open-jobs/page/`). He sees both, side by side.

## What it is
The CEO of DxB Global opens this first thing in the morning. It shows the holding's work that was left half-way, what is
next in each, and lets him pick the one he starts with. He refused every dashboard page he was shown: everyone makes
those. He wants the dashboard INSIDE an office, and himself inside that office: the owner's private office on the
highest floor of a tower in the middle of Dubai, at night, the city lit outside.

## What he must be able to do (his order)
1. Turn all the way round, 360 degrees, by dragging; look up and down; watch the view. A different view every way he turns.
2. Walk towards the glass until the city fills his eyes, and draw back again (wheel, keys and an on-screen way).
3. Feel that he is in it: real depth when he moves, real light, real reflections, a room that lives while he does nothing.
4. Pick a job by hand and tell it "come here, let us talk about this one": it leaves its place and comes to him, large
   and readable; he can send it back.
5. On the job that came: "Bu işi konuşalım" (later opens the talk; now a short message is enough) and "Bitti" (the job
   leaves beautifully, its neighbours close the gap, it waits under "Bitenler" and can be brought back).
6. Find all 31 jobs without hunting, yet see only a few at once. This morning's three come first.
7. See the things lying on his computer's Desktop inside the office, open one, throw one away (invent eight plausible names).

## Content
`OFIS-DATA.json` beside this brief: `jobs` (n name, x what is next in one line, left where it stands, next the next
step, a kind, g whose turn: soz = waits for his word, bak = waits for his eye, biz = on us, sira = queued, d days since),
`today` (the three ids of this morning). All text on screen is Turkish, spelled exactly as in the data. He is
addressed "Muhittin Bey". A new job must get its look from its KIND by itself; nothing is drawn by hand for one job.

## What must not be
- Crowded, overlapping, narrow, thin or tiny cards. Flat boxes with text. An admin panel. Cut-off text or "…".
- Figurines, statues, pictures of people or animals. Anything that looks like a game or a toy.
- Soft or blurry: his screen is 3440 x 1440, the window about 3440 x 1285, and he goes close.
- Low effort. The measure is first place in a world competition: the most elegant, the most striking, the best quality.

## Bounds
- Runs in Chrome on Linux, RTX 5060 Ti, 60 frames a second at 3440 x 1285, also right at 1366 x 768. Everything local:
  no outside address at run time. Free assets (CC0 and the like) may be downloaded while building; note source and licence.
- The way is yours: three.js, a room modelled and lit in Blender, drawn pictures, or a join of them. `blender` is
  5.2 in `~/.local/bin`; the kit that picks the graphics card safely is `tools/motion-graphics/blender/` (read its
  "Three things that go wrong" first). Every heavy render runs inside `flock /home/dxb/.local/share/dxb/gpu.lock <command>`,
  because the card is shared; keep under 7 GB of its memory. The method and the shelf: the skill `dxb-3d` (`~/.claude/skills/dxb-3d/SKILL.md`).
- Work only in your own folder. Nothing on his screen, no window opened, no sound: look at your own frames in a
  headless browser. Nothing in the repository is changed, nothing committed, nothing sent out.
- Deliver a folder that works when served over http, with `index.html`, and `window.__o` with `call(id)`, `sendBack()`,
  `turnTo(radians)`, `walk(0..1)`, `fps()`. Beside it `NOTLAR.md`: what was made, each round of looking and what it
  changed, measured frame rate, known faults, sources and licences.
- Look at your own frames at full size, name what is ugly, mend it; at least five rounds. Do not stop at "works".
