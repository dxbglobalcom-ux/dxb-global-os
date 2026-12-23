# The round office, office 1 of two (2026-12-22, 03:40–04:15)

Maker: Opus 5.6, xhigh, one hand from picture to page. Brief: [OFIS-BRIEF.md](../../OFIS-BRIEF.md). Office 2, the walnut study, is GPT-6.3 Astra's (high), drawn apart, in `~/.local/share/dxb/ofis-astra` with its own `NOTLAR.md`; neither maker saw the other's while drawing.

**To show him both:** `~/.local/share/dxb/ofis-secim/ac.sh` (local server on port 8461, then his own 3D window). Copies of the page and the starter are in `secim/`.

## How it is made
- **The view:** six pictures of sixty degrees each (Astra's picture tool, `src/city-prompts.sh`), sharpened four times (RealESRGAN), levelled and joined into one circle of 16384 points (`src/pano.py`). Over it: shimmer, drifting mist, stars, tower lights, a plane, 1300 drones that write.
- **The room:** true 3D, modelled in `src/room.py` (Blender 5.2), nine metres from the middle to the glass. Its light is computed once (`src/bake.sh`, about four minutes in all) and packed (`src/pack.py`); the leaves' light is worked out in `src/leaves.py`, because Blender gave no light to 94 % of the leaf points.
- **The page:** three.js 0.187, no build step. `web/room.js` materials, floor mirror, pool, panes · `sky.js` outside · `glass.js` the job panes · `post.js` lens · `main.js` walking, calling, finishing.
- **A new job** gets its pane from its kind: `KIND` in `glass.js`. Nothing is drawn for one job.
- Large files stay outside git: `~/.local/share/dxb/ofis/` (page 188 MB in `web/`, sources in `assets/`, `city/`, `pic/`).

## What a command showed
- `src/hand.mjs`, a real mouse at 1720×642 and at 1366×768: 15 of 15 each (turn, walk to the glass and back, call, talk button, send back, next three, pull a pane down, finish, bring back, move a pane aside, throw a file away, walk from the desk, no sideways overflow).
- 60 frames a second at 3440×1285 in a hidden Chrome on the RTX 5060 Ti; about 65 W and 52 °C with the page open. At rest it draws every second frame.
- The choosing page opens both offices and comes back, no failed request.

## Rounds of looking
1. Lamp strips and sofa cloth wrong, letters sunk in the curved wall. 2. Ceiling missing, foil-like pool, dark leaves, flat pane colour. 3. Silk light inside the panes drawn anew, pane on the desk cut by the desk. 4. Dust came in square blocks, now a sweep of grains; two panes overlapped after a finish. 5. Black planters became travertine, light turned from salmon to gold. 6. An outside eye (GPT-6.2 Sol, high) named nine faults; mended: called pane now hangs in the room and follows slowly, quieter rims, the bar cut from nine items to five, greeting fades when he turns, files on the desk of even size and dark backs, floor lamp removed. Not taken: less orange on the horizon (he likes this view), a frame in the close view of the city. 7. No reflections at all: the picture they come from was taken while the graphics context was lost; it is now taken on the first good frame and again after any loss.

## 23 December: the same office, one level higher (Opus 5.6, one hand)
The living page is `tools/scripts/open-jobs/page/office/`; what follows is what a next hand must know. Yesterday's page is kept in `~/.local/share/dxb/ofis-iyi/onceki/`.
- **The room was modelled again:** `src/shapes.py` (the tools), `src/room.py` (the room), `src/bake.sh` then `src/pack.py <group>...` (three to four minutes in all). Its files are `web/data/*-2.*`; the first room's files stand beside them untouched, and yesterday's page still reads those. The tree is the first one, not baked again.
- **Three places follow each other:** `COLUMNS`, `BARS`, `SIT`, `TREES` in `room.py` · `STATIONS`, `SPREAD`, `FRONT` in `places.js` · `PANES`, `TREES`, `BLOCKS` in `him.js`. Each bay between two columns holds one place's cards, so no card hangs before a column. The files' rail on the desk (`rail`, `step` in `room.py`) and the lines for `isFile` in `main.js` belong together in the same way.
- **Light:** `lamps` (0 to 1) brings the lamps on round the room when he arrives. `press` folds brightness before edges are smoothed and unfolds it after (`PRESS`, `OPENED` in `glsl.js`): without it every light line has stairs. A new material of the room must end with `pressed(...)`.
- **What shiny things see** (`SEEN`) is two pictures: the room seen from its middle, with holes where the glass is, and the city at its true distance behind the holes.
- **The city's small lights** (`ROADS`, `BOATS`, the wheel in `sky.js`) are traced on the drawn circle in its own points and stand round his eye, not round the room's middle; otherwise they slide off their roads when he walks.
- **The dirty sky** (reddish and grey patches near the ceiling) came from the blurred top row of the city picture wrapping round to the street lights at its bottom.
- **To look:** `~/.local/share/dxb/ofis-iyi/src/` holds `photos.mjs` (eighteen standing points), `film.mjs` (arrival, call), `tremble.mjs` (points that jump while he turns), `rest.mjs` (cost at rest, two offices in turn), all on a trial record. After 25 quiet seconds the page draws every second frame: a script that reads the canvas must keep it awake or it reads an empty one.

## Not yet
- **Black bars across the cards (he saw them 04:18): mended 2026-12-22, 16:00.** Cause: the glass wall's reflection, `pow(1.-max(dot(V,n),0.),5.)` in `room.js`. Seen square on, the dot product rounds to just over 1, the base falls below zero and the point is not a number; from the middle of the room that is the whole horizon line. The small blurred copy the cards look through spread each such point into a block. Proof: `src/flicker.mjs` drawn as his window draws (`gl-egl`) gave up to 4797 black points in a frame; with that one formula clamped, 0 in 24 frames. The same formula is clamped in the pool and the card, and the blurred copy now drops a bad point. The hidden browser had missed it because it drew through Vulkan. `src/tour.mjs` looks at the whole office in motion: 288 frames, 0 black. Not yet seen in his own window.
- This folder is the trial. The living office grew out of it and stands in `tools/scripts/open-jobs/page/office/` ([DUBAI.md](../../DUBAI.md), last section).
- Not measured on a weaker machine.

## Sources and licences
Poly Haven, CC0: island_tree_01, mid_century_lounge_chair, black_walnut_veneer_01, curly_teddy_natural, rough_linen, brown_leather. ambientCG, CC0: Travertine009, Carpet016. three.js, MIT. Newsreader and Instrument Sans, OFL. City, marble and mist: drawn for us.
