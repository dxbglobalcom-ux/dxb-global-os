# Gece Üç (B43): photoreal stills and the method they showed, 26 December 2026

Record of trials, not a rule and not a skill. Lead: Opus 5.6, session bb9ecb6e. Originals stay on the workstation in
`~/Videos/dxb-motion/nano-banana-3-trial` and in Desktop `DXB GLOBAL - Gece Üç`, folders 05, 06, 07. Hashes: `originals.sha256`.

## What was made
| Set | Mock-up frame given | Result | His verdict |
|---|---|---|---|
| First three | none, text only (Nano Banana 3) | tower, man, phone | realism very good |
| A `film/` | the detailed C4 by Opus | 15 stills | WOW, exactly as he wants |
| B `clay/` | Astra's quick boxes, 3 min | 15 stills, 211 s, five corrected after | some good, A more beautiful: tower, approach, entry |
| C `match/` | C4's own rooms and camera in grey | 15 stills, 363 s, none remade | liked: "Ben ortadaki resimleri beğendim. Evet." (26 Dec, about 23:51) |

In A the tower was remade twice, the facade and the design table once. The waking man and the phone come from the trial just before it.
The closing is Nano Banana 3, made in Astra's session. A's tower, man and phone had a Nano Banana 3 still as realism reference; its office
had only the mock-up and text. C had no picture from A or B. All others were drawn by the image generator inside Codex, run by `codex exec`.

## What the trials show
- The same generator gave artificial pictures when told to preserve the mock-up exactly and make everything immaculate, and photographic
  ones when told to take only camera and placement from it and to photograph a real place.
- What the mock-up's design lacks, the picture lacks. The vault, oval table and breadth came back when the grey mock-up had them.
- A grey look did not visibly cost quality in C (the lead's eye, single takes).
- Mock-up and text must agree: three floors in the model and two in the text gave two floors.
- Anchor stills first (room with robot, product, actor, building), then each scene with its mock-up frame, text and anchors.
- Defects a review caught: people in the robots' night shift, dirt in place of light wear, doll-house interiors, stray lettering.

## Method proposed to him, being discussed
Script timed to the second, grey mock-up with the full design, description of real life, anchor stills, all scenes and our own selection,
hardest shot as a motion test, film. He does not want to correct story or pictures along the way: he gives the intent and sees finished
work. This film serves the holding's studio as well. Open question to him: see the stills once before filming, or only the finished film.

## Not proven
- Motion: whether H3 / Singularity v2 keeps this realism. The four-second test of the afternoon failed; its reference still was artificial.
- Repeatability on another client's film, and the time of a new grey mock-up (lead's guess 20 to 30 min, Astra's 1 to 3 h, neither measured).
- Whether light and colour in the mock-up add anything. Astra's objections and tests: `source/match/from-astra.md`.
- Commercial use of pictures made on free plans.

## Tools
`source/clay/gen.py` is the runner, `source/match/gen.py` the last full set. ElevenLabs carries Nano Banana 3 (`gemini-nano-banana-3`,
305 credits at 2K); its free plan stopped after three pictures that day. Google's own API has no free tier, 0.0504 $ a 2K picture (its price
page, read 26 Dec). Google Flow asks for a rights agreement on upload; he said no and it was left.
