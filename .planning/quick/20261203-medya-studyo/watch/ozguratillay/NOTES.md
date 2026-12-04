# @theozguratillay — a car ad made by Claude in headless Blender, and nine repos (x.com status 2128761222312947777, 2026-12-04 08:00 UTC)

His link, 2026-12-04 night: "Bu da çok önemli. Lütfen güzelce incelensin ve stüdyo tasarımında değerlendirilmeye
alınsın. Çok önemli. Yarın". Read by an Opus 5.5 · medium helper at the source (gh api, READMEs, file trees; the reply
thread through the research door's `bin/opencli twitter thread`, 38 posts, `thread.txt` beside this file); the lead
re-measured two repos and MCP's headless refusal (addon.py, `bpy.app.background` → "cannot start server in background
mode"). Nothing installed. 49,613 views, 1,127 bookmarks.

- **The post:** a 20 s car ad, 600 frames, Cycles, ~1 h 7 min on an RTX 4070 (his claim); the car model ready-made
  ("hazır 3D asset"), the rest code: studio, 7 lights, clear-coated metallic paint, 6-shot camera plan, music. Cycles
  over EEVEE for the strip reflections on the paint.
- **His prompt (reply 2128761223244136691, full text in `thread.txt`):** one Python script, Blender in background
  (`-b`); measure the model first (size, front, triangles), hide logos; black studio, rough-glossy floor; key, two strip
  lights, rim, a light sweep, light-linking so the floor gets no hot spots; Cycles GPU 128 samples + denoise, AgX,
  motion blur, 16-bit PNG; a six-shot plan at 30 fps with seconds; **before the full render, test frames of every shot at
  50 %, a contact sheet, look and fix — no full render before that;** frame-by-frame render that resumes; bloom, vignette,
  grain; titles on a transparent layer; royalty-free music generated in code at 120 BPM, cuts in sync, −14 LUFS;
  1080p H.264.
- **The nine repos (measured 2026-12-04):**

| Repo | ★ | Licence | Pushed | Headless | Verdict |
|---|---|---|---|---|---|
| ahujasid/mcp-for-blender | 37,238 | GPL-3.0 | 12-04 | **no** (needs GUI or xvfb) | maybe — live viewing; raw Python on by default, no socket auth, telemetry unless `DISABLE_TELEMETRY=true` |
| HoldMyBeer-gg/blenderwright | 223 | MIT | 11-23 | partly | maybe/yes — safest live bridge (HMAC socket, raw Python off) |
| arjun988/blender-skills | 5,926 | MIT | 11-06 | no | no — 94 markdown skills, game assets, Windows MCP config |
| **EL4CTEO/blender-skills** | 4,806 | MIT | 12-03 | **yes** (`blender -b --factory-startup`) | **yes** — 28 skills, 68 skill scripts, product-shot/turntable recipe |
| RobLe3/cc-blender-skill | 217 | MIT | 10-12 | no | no — needs MCP, checked on 5.1.1 only |
| **DisturbedMediaGroup/claude-animation-skill** | 9 | MIT | 08-31 | **yes** | **yes** — 11 camera moves, `hero_reveal` 15 s product film, turntable, dolly zoom, product drop, exploded view; one upload, keep our own copy |
| mromidev/claude-blender-skills | 290 | MIT | 10-25 | hybrid | maybe — read for render speed-ups (5–8 h → 1 h note is real); unauthenticated exec bridge, Windows paths |
| Leonxlnx/escapement | 241 | MIT | 11-08 | yes (EEVEE) | maybe — a blueprint: brief → shot list → five builders + a director-critic → edit, grade, mix |
| achimala/dream-loop | 2,653 | MIT | 12-02 | — | maybe — target image first, a separate critic loops until it matches; uses paid fal; easy to rebuild |

- **Finding:** his prompt runs Blender headless, but MCP for Blender — the tool he says to start with — refuses
  headless mode, so the ad most likely did not run through MCP (inference, unverified).
- **Not measured:** nothing was run on our Blender 5.2.4 or the RTX 5060 Ti; the repos' own test counts and the post's
  render time are their claims.
- **For the design (his word):** this is the previs-first line made concrete — one headless script per film, the
  50 % test-frame gate with a contact sheet before the full bake, shot grammar as code for product films, and a critic
  that is a different seat from the builder. The install block is in `.planning/board-rows/B43.md`.
