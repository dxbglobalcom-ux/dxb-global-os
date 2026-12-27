# One Drop · audition and continuity

Private exercise for a fictional bag. [Job scope](Summary.md#bag-trial-scope) · [Method](../../../library/expert-library/dxb-advertising/SKILL.md) · [Prior delivery study](../2026-12-24%20-%20Voice%20replies/Style%20study/README.md)

Source thread 01a2b4da-5884-71a2-ac94-d8b7f25f3e56, lines 2119, 2173, 2383, 2416, 2535, 2701, 2766, 2814, 2822, 2847, 2926, 2975. The CEO resumed work, liked the story, asked for direction matched to the character and scene, and requested a Turkish architect speaking with the established voice. No real client sent product claims. In a real brief keep the manufacturer's exact information attributed and scoped. No automatic lab-report request. A new performance guarantee would be a different claim.

## Why this offer

- A simulated urban work bag for commuters carrying original ink drawings. Hypothesis for a private English and Turkish presentation. No supplied site, price, shipping terms or actual owner reviews. The local design specifies waterproof nylon, a waterproof main zip and an orange pull loop. The demo shows a dry sheet after a short walk through rain. No submersion, lifetime guarantee or test of seam strength. The source design's old badge is excluded.
- Alternatives include a separate cover or inner sleeve. [Timbuk2](https://www.timbuk2.com/products/1049-stark-messenger-bag) describes flap protection and a rain cover. [ORTLIEB](https://us.ortlieb.com/products/office-bag) describes a roll closure. [Pack Hacker](https://www.packhacker.com/travel-gear/bellroy/tech-briefcase/) discusses a protected zip on a different work bag. Protection at the opening is relevant and not exclusive.
- Two [commuter](https://www.reddit.com/r/bikecommuting/comments/1rqp6g8) and [camera bag](https://www.reddit.com/r/peakdesign/comments/1d0m99c) discussions illustrate concerns about water ingress and mixed experiences. This is qualitative category material. No count of distinct verified owners. [TikTok’s Samsonite case](https://ads.tiktok.com/business/en/inspiration/samsonite) reports shopping performance for a separate luggage campaign. No forecast or sales attribution for this design.
- Three routes considered internally. A close zipper demonstration alone has little human stake. A bag interior sound perspective leaves protection unclear on mute. Ink spreading on scrap, then clean original lines in the same shower, makes the cost of a leak visible. The fabric and closure explain the result. The river shape matches the orange loop for recognition. On a future authorized campaign measure product-page visits and prompted recognition separately from purchases.

## Direction

Use the real duration of the chosen mix. Times below are rounded Turkish cues. The exact current media source is `~/Videos/dxb-motion/advert20-1226/rainline/`. Keep the script and recordings in that private location. The actor is the existing synthetic portrait C from `~/Videos/dxb-motion/dxb-gece-uc-20s/faces/codex/1/C.png`. Keep the charcoal knit and a raincoat. The old 36-year-old reference no longer leads.

| Seconds | Visible action | Performance and sound |
|---|---|---|
| 0–2 | The commuter tests a pen on a street sketch under the edge of a station roof. | Speak to one colleague. The pen leads the voice. |
| 2–6 | One drop blurs the ink on the loose draft. The original is inside the teal bag. | Brief concern. Pizzicato picks up with the zip. |
| 6–10 | The orange pull reaches the stop. Shoe hits a puddle. Track droplets on the weave and the black zip. | Informally explain what stops rain. Give the zip a separate beat. |
| 10–15 | Under shelter the architect wipes his hand and opens the bag. Show the dripping sleeve and crisp dry drawing together. | Two short questions, the wet coat admitted, relief on the dry paper. Keep the rustle out of the stressed words. |
| 15–18 | Blue on the page resolves into the deliberately drawn river. | The score falls back. A small smile lands the joke. |
| 18–20 | Match the bend of the river to the orange loop, then hold the unbranded bag. | Music resolves. The river joke is the last spoken line. No instruction to find the pull. |

The performance aim is 03, intimate storytelling, with local 07 contrast and a lightly amused close. The English line was recut after an independent first listener flagged a catalogue-like double use of waterproof. The revised performance retained both product details. The Turkish copy uses the local phrasing for fabric. It is not a literal back-translation. The music and pen/zip effects have their original Sound files and matching continuation files under rainline. The rain bed comes from the earlier private recording. The same music was balanced again around the Turkish words.

## Checks

- A blind listener heard the English mix before reading the story and identified the ink, protection and orange loop. The joke needs its visual. The orange-loop line was subsequently removed. The lead and a separate reviewer chose C from existing faces with the same audio. The alternate F felt more like a model in an ad.
- English Breeze used the established synthetic reference. Direct Turkish Breeze mispronounced the text. Four new Turkish takes used local Fish Drama 3. A, B and D used the original English take 19, C used the underlying synthetic reference. These take letters are separate from the casting letters. No artist audio was fed to synthesis. A and D used identical words and an identical bed. FFmpeg ebur128 measured −16.3 and −16.1 LUFS in the mixes and −18.7 and −18.8 LUFS dry. The reviewer preferred A with this portrait, D was more solemn. The distinctive English lilt softened. Perceived similarity is not proof of identical timbre.
- Under rainline, `bash tr/build` generated aligned takes. `tr-check.py` with local Whisper and listening covered the final lines. The lead heard both complete mixes and the player-served Turkish casting copy. The automated English dry transcription added a spurious sound after the final word, absent on listening and in the full mix. Do not treat transcription alone as playback evidence.
- `python3 -B deliver.py`, `python3 -B deliver-cards.py` and `python3 -B deliver-tr.py` are the original private delivery records, not replay instructions. The current character card replaced the retired one. The cast audition is a static portrait with a synchronized soundtrack. ffprobe reported 1920×1080 AVC plus stereo AAC, 20.000 s each. MPV null playback and FFmpeg decode succeeded. No browser playback, lip motion, animated grey cut, photographs or release tested.

## Final casting check

The file identified in the player under Other voice samples is a 56-second sequence of six existing commercials, not a single speaker. The lead heard the entire sequence. The third excerpt’s conversational treatment fits the architect. No source artist audio was copied into the voice or soundtrack. The selected synthetic voice remains the audition. The final Turkish line is the architect’s small joke about drawing the river. No spoken product-search command remains.

The lead compared the original English reading with the same audio across four faces, then the two Turkish mixes against portrait C. The independent character listener selected C, with F second. A separate bilingual check chose take A over D. The version is the synthetic Breeze source, English take 19, local Drama 3 f59704f8 for the Turkish takes, A seed 343, D seed 88. Selected audio is tr/final-ana.wav. Direction remains conversational. The invitation in the earlier take was removed from the review versions in both languages, with the original masters preserved separately. The player received eight matching replacements via update.py. The exact final portrait video downloaded again from the player matched tr/final-listen.mp4. It decoded through 20 seconds and the full Turkish soundtrack was heard again. Earlier delivery scripts predate these replacements. Do not replay old delivery scripts.
