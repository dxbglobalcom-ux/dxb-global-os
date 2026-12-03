# R3 — Human movement, facial acting and conversation in AI video (state on 2026-12-03)

Question: how do the people who get truly human movement, facial acting and conversation out of AI video do it — which
methods are shown to work for one person, and above all for two and three people talking to each other?

This file is the whole study. Two companion files, written for this piece by two helpers and checked by me, hold the
long verbatim material. This file points to them by section:
- `research/r3/A-guides.md`: the model makers' official performance and dialogue guides (Seedance 2.5, Wan 3.0,
  Kling 4.0/3.0, MiniMax H3, Veo 3.1/Gemini Omni, Sora 2 archive, Runway, Luma), copied verbatim, plus practitioner
  before/after tests.
- `research/r3/B-drive.md`: driving video, performance capture and motion transfer (Kling Motion Control, Act-Two,
  Luma Ray 3.2 Modify, Wan Animate, SCAIL-2, H3 + TARA, Seedance and Kling reference video), with nine demonstrations
  watched.

Frames, transcripts and contact sheets for everything I watched are under `research/r3/frames/` and
`research/r3/transcripts/`. Video files are in `~/.cache/link-watch/r3-*.mp4`.

**Evidence legend.**
- **WATCHED**: I read the frames myself (contact sheets at 1 to 8 frames per second) and, where speech matters, ran
  my own speech-to-text (faster-whisper small, local) on the audio.
- **SHOWN**: a result is visible in the source.
- **SHOWN ×N**: shown by N independent sources.
- **CLAIM ONLY**: no result was shown.

Every fact carries its date. Model names are as the dated pages and posts write them on 2026-12-03.

---

## 0. The answer in brief

1. **The demonstrations that read as filmed two-person dialogue are not single generations. They are coverage, as in
   real film-making.** That means a locked set image, two over-the-shoulder (OTS) angles reused shot after shot,
   singles and a master, a listener given business to do, and lines laid over the listener's reaction in the edit.
   Three independent makers show it, and I watched all three:
   - second_bassoon's Beethoven scene (Seedance 2.5, German, 57 s).
   - heavypulp's Odyssey/Calypso scene (Grok Imagine, English, 3 min).
   - Flick's Level-1 weaponsmith dialogue.

   A fourth source repeats the method (AIPulseNewsX, phone-call scene). Its rule of thumb: "switching back and forth
   hides most of the weird AI wobble".
2. **A single 30-second, two-person, one-take dialogue now works in Seedance 2.5 until somebody touches something.**
   In CharaspowerAI's restaurant argument, all 17 scripted lines came out in order and on the right mouth, the
   listener reacted, and identity held. At the glass-spill beat (16.8–17.7 s) the whisky glass multiplied, the arm
   smeared and the camera teleported. The scripted silences were also compressed away: 17 lines in 30 s.
3. **Three people work by the same coverage logic, at lower realism.** I watched two examples:
   - mxvdxn: one prompt, five models, a three-woman alley reunion.
   - QuartieriForge: MiniMax H3 run locally, three characters, 57 s, a master shot with singles and two-shots, one
     character wearing a helmet so there is no mouth to sync.

   Identity drift between shots is the visible cost in both.
4. **Writing the performance.** The makers' own guides now teach the same thing as our seven differences: visible
   and audible behaviour instead of emotion words, beats in order, triggers for reactions, explicit turn-taking and
   silence. ByteDance writes: "two to four clear cues are usually enough". Kling 4.0's official prompt asks for
   "irregular natural blinks", "a light anticipatory breath" and eyebrows rising on a named word. MiniMax adds "She
   closes her lips" after each line. Practitioner rules with shown results:
   - second_bassoon: "bodily actions as punctuation", "anchor gestures", short lines with pauses, splitting
     generations.
   - Nleinx6, for the listener who mouths an off-screen line: turn the listener's back to camera (before/after shown).
5. **Borrowing a real performance** is strongest for one person per run: Kling Motion Control from a phone or gimbal
   recording, which carries lips and eyeline (B-drive §1). For two people at once, SCAIL-2 (open, local) is the only
   tool shown to keep identities apart through physical contact. Nobody has shown a close two-shot of facial acting
   driven from a real two-person clip (B-drive §12.4).
6. **Unsolved, as of today:**
   - hand–object contact during dialogue in one take;
   - the listener mouthing the speaker's line (now named "speech leakage" in research; one paper reports a 97 %
     reduction, but there is no product yet);
   - scripted pauses being compressed;
   - native speech in Turkish and Arabic (no shown test found);
   - audio that betrays the picture: over-loud foley, a "tiny" voice, no matched room tone.

---

## 1. Writing the performance (directing by text)

### 1.1 What the makers teach (full verbatim text: A-guides §1)

| Maker (date read) | Performance rule, verbatim | Dialogue and turn-taking syntax |
|---|---|---|
| ByteDance Seedance 2.5 official guide (A §1.1) | "add directly visible or audible cues such as eye movement, brow tension, mouth movement, breathing, gaze direction, and hand movement … For a single emotional transition, two to four clear cues are usually enough." Reactions are written as triggers: "When <subject> hears or sees <first triggering event>, <first observable reaction>…" | `{line}` for dialogue, with the language and accent before the line: `Dialogue Language + Regional Variety or Accent + Delivery Style + Speaker + {Dialogue}`. Characters bound to labels: "Do not interchange the four characters' appearances, clothing, actions, positions, or dialogue." Timestamps "allocate time to events; they are not frame-accurate edit points." |
| Alibaba Wan 3.0 Model Studio (2026-10-11, A §1.2) | `Voice = Character's lines + Emotion + Tone + Speed + Timbre + Accent` | Four principles: unique labels; "describe the action first, then the speech"; a distinct voice label for each character; temporal linking ("Immediately, [Assistant]: …"). It admits: "Lip sync to exact words does not work reliably". |
| Kling 4.0 (2026-11-04, A §1.3) | Template B: "a light anticipatory breath", "irregular natural blinks", "Her eyebrows lift slightly on "love," her cheeks rise on "confident"", "INNER, UNSPOKEN: …", a handheld operator with "Breathing drift, small footsteps, slight roll, and delayed reframing", and a written failure definition ("A flat, emotionless delivery, wandering eyeline … equals a failed shot"). | Template A (three people, two languages): "When one person is speaking, the others remain silent. No interruptions or overlapping dialogue." "pause for approximately 0.5 seconds". Only two negatives are worth writing: "no subtitles and no background music". |
| MiniMax H3 model card (A §1.4) | "Every detail should correspond to something visible or audible" | `(S1)`/`(S2)` speaker IDs, lines inside `<d>[English] …</d>`, and after each line "She closes her lips" / "He closes his mouth into an apologetic smile". ComfyUI's note on H3: "Tie lines to visible events, not timecodes." |
| Google Veo 3.1 (best practices updated 2026-12-01, A §1.5) | "Subtle actions: … a subtle nod, fingers tapping impatiently, eyes blinking slowly" | Use a colon with **no quotation marks** ("A woman says: My name is Clara.") so the line is not burned in as a subtitle. Google's own 2025 blog said to use quotes; the 2026 page reverses it. |
| OpenAI Sora 2 (shut down 2026-03-24, kept because it is widely copied) | "Instead of 'moves quickly,' specify 'jogs three steps and stops at the curb.'" | `Dialogue:` block, alternating labelled turns; "a 4-second shot will usually accommodate one or two short exchanges". |
| Runway Gen-4.5 / Luma Ray 3.2 | No native dialogue. | Their route is a filmed performance transferred (Act-Two; Luma "Faces on" for "dialogue, reactions, close-ups"). |

Where the guides conflict (A §3):
- quotation marks for dialogue (Google against Google);
- Seedance `{}` markup (ByteDance) against "plain labelled lines" (Runway's host guide);
- how much to write;
- beat-by-beat acting cues. invideo says they make the performance "robotic"; ByteDance, Kling and P1 teach them.

**Over-direction, as the sources name it:**
- ByteDance: "too much can cause excessive cutting or omitted events".
- Runware: "Past a few hundred well-chosen words, the model's attention narrows".
- tarumainfo: "re-typing static MS on line 2 triggers accidental cuts", and "Models tend to space lines evenly across
  a clip … watch spoken words (~2–2.5 words/sec)".

My own watch confirms the compression: the 30 s restaurant one-take (§4.1) fit 17 lines into 30 s and dropped the
written silences.

### 1.2 Practitioner rules with a shown result

**second_bassoon: "If your AI characters sound fake…"** (X, 2026-11-02, 4,406 likes)
https://x.com/second_bassoon/status/2117307653320007954. Seedance 2.5, a feature film about Beethoven, German
dialogue. WATCHED (57 s, 1 fps sheets plus a 4 fps section; my German transcript is in
`transcripts/r3-bassoon-…srt`). His five rules, verbatim:
> 1. Paying close attention to the written punctuation used.
> 2. Breaking long lines into shorter ones, with intentional pauses.
> 3. Using bodily actions as punctuation (this one gave the biggest improvement BY FAR! In the attached clip, note the sniffles in between Beethoven's lines. That alone made the delivery feel much more natural.)
> 4. Using "anchor gestures" (he lifts his finger as if to say "one sec")
> 5. Just split your generations in two (stupid simple, but it really makes a difference.)

Asked how specific his prompts are: "excessively specific. My prompts are like essays." Asked whether he generates
the audio first: "Nope! … I want to see if I could record actual voice over, use it as a driving performance, and
somehow get it to match the room tone. But that just sounds real difficult in my head."

What I saw is in §4.2. No before version is posted, so the rules are SHOWN as a result, not as a delta. One
commenter (Sjonkerr, 2026-11-04, CLAIM ONLY) ran the same test: "same lines twice, once just the dialogue, once with
what he wants + a tone per line + beats between the lines. completely different scene."

**alecpacey (reply, CLAIM ONLY):** "the pause needs a reason. 'she checks whether he believed the lie' gives the
silence a job; 'pause for two seconds' just leaves a gap."

**Nleinx6, the listener who lip-syncs someone else's line** (X, 2026-12-01)
https://x.com/Nleinx6/status/2127762121136222521. **SHOWN before and after, WATCHED** (5 s side-by-side, 2 fps,
`frames/nleinx/`):
- Left (before): the woman on the ice turns her face to camera at 1.0–2.0 s with her mouth open while the off-screen
  friend shouts "Kit! The bus is leaving!". She mouths the other person's line.
- Right ("FIX"): her back stays to camera through 2.0 s, then she gets up and runs.

His rule: "Fix: turn her back to the camera. Can't lip-sync if there's no face." And: "Keep one person talking on
screen, and let the other line come in as off-screen voice. Works way better." Model not named.

**Reddit u/Fun_Walk_4965, eight controlled Seedance 2.5 tests** (A §2 P1): **SHOWN and WATCHED by helper A.**
Listing beats in order made the action start earlier, and a one-line prompt changed the café, the outfit and added a
rainbow. Final template: "camera line, one setting sentence with concrete nouns, three ordered beats, dialogue in
quotes, one visible sound."

**PixVerse micro-expressions, Seedance 2.5** (A §2 P3): SHOWN (result only), WATCHED by helper A. The method, as the
video description gives it: "Tell the model: no big blocking — emotion from breath, facial micro-moves, weight shifts
… Dialogue rules: natural English, interruptions, takeovers, mid-line tone changes … Performance beats: don't cry in
the first 3s; hold; break on 'I know!'; land soft on 'But you weren't with me.'" Helper A saw dry eyes at 0–3 s,
tears from about 7 s, the break at 14–15 s, and the line playing over the listener's closed-eye exhale.

### 1.3 Template to copy: a two-person, one-take argument for Seedance 2.5 (CharaspowerAI, 2026-09-20; result WATCHED in §4.1)

Source: https://x.com/CharaspowerAI/status/2101733198229012768. Verbatim, in full:
```
ultra-realistic relationship drama, upscale restaurant at night, premium feature-film cinematography, tense intimate atmosphere, naturalistic acting, physically believable movement, precise English lip sync. One continuous uninterrupted shot — no cuts.

A couple in their early 30s sits face-to-face at a small restaurant table. Their argument has already been building before the shot begins. They are trying not to make a public scene, but both are close to losing control. Preserve identical faces, hairstyles, body proportions, clothing and accessories throughout. No character identity drift.

Elegant crowded restaurant at night, warm amber practical lights, candles, dark wood, white tablecloths, wine glasses and silverware. Other couples dine nearby. Waiters move naturally through the background. The room remains sophisticated and calm, making the couple's growing tension feel even more uncomfortable.

Warm candlelight and overhead tungsten practicals shape their faces. Soft cool city light enters through windows behind them. Cinematic contrast, realistic skin, subtle reflections in glassware, creamy background bokeh, shallow depth of field.

0–5s — Quiet hostility
Begin in a medium two-shot from the side of the table, camera slowly creeping closer.
The woman stares at him, visibly holding back anger.
Woman, controlled and quiet:
"You lied to me."
The man looks down at his drink, exhales through his nose, then answers without looking at her.

Man:
"I didn't lie."
She leans forward.

Woman:
"You looked me in the eye and said nothing happened."

5–11s — Pressure rises
The camera slowly arcs around the table toward the woman's side, maintaining both characters in frame.
He finally looks directly at her.
Man, frustrated:
"Because every time I try to explain something, you decide what happened before I even finish."

A beat.
She gives a bitter half-laugh.
Woman:
"Oh, so this is my fault now?"
His jaw tightens.

Man:
"That's not what I said."

11–17s — Argument breaks containment
The camera subtly pushes closer between them.
She interrupts immediately:
Woman, louder:
"It's always what you mean."

Nearby diners briefly glance over.
The man lowers his voice, embarrassed by the attention.
Man:
"Can you not do this here?"
She stares at him in disbelief.

Woman:
"Do what? React?"
She gestures sharply and accidentally clips her water glass.

17–22s — Physical escalation
The glass tips over naturally. The camera instinctively dips with the movement without cutting.
Water spreads across the tablecloth toward his phone.
He grabs the phone quickly and pushes back from the table.
Chair legs scrape against the floor. Silverware shifts. The candle flickers.
He looks at the mess, then at her.

Man, cold:
"This. This is exactly what I'm talking about."
The woman freezes.
Her anger turns into humiliation.

22–27s — Emotional reversal
The camera slowly rises back to eye level and moves into a tighter two-shot.
She speaks more quietly now.
Woman:
"You know what hurts the most?"
He doesn't answer.

Woman:
"You don't even care that I'm upset."
His expression changes. Anger softens into guilt, but he still cannot bring himself to apologize.
He says:

Man:
"I care. I'm just tired of being punished for everything."

She immediately answers:
Woman:
"Then stop giving me reasons."

27–30s — Final blow
Silence.
Restaurant ambience becomes slightly muffled in the mix.
the camera makes a very slow final push toward the space between them.
The woman looks directly at him, eyes wet but controlled.
Woman, almost whispering:
"Maybe we shouldn't be together anymore."
The man goes completely still.
Do not cut away.
Hold on the stunned silence between both characters as distant restaurant sounds gradually return.
End the shot on their faces separated by the candle in the foreground.

Single continuous take for the entire 30 seconds. Start with a medium two-shot, eye-level, 50mm cinematic lens feeling. Slow controlled handheld movement, barely perceptible instability. Gradually orbit approximately 70–90 degrees around the table as the argument escalates. When the glass falls, naturally dip the camera toward the action, then smoothly recover to the characters. Finish with a slow emotional push-in. Maintain correct screen direction, table geography and background continuity. No teleportation, no impossible camera movement, no hidden cuts.

Extremely realistic relationship argument. Avoid theatrical shouting. Both characters initially suppress their anger because they are in public. Build through micro-expressions: clenched jaw, interrupted eye contact, shallow breathing, nervous swallowing, bitter half-smiles, slight trembling hands, pauses before painful statements. Emotional progression: suspicion → defensiveness → accusation → public embarrassment → anger → vulnerability → emotional shock.

Dialogue must overlap slightly at moments like a real argument, but every important line must remain intelligible.

Natural English dialogue with accurate lip synchronization and intimate voice performance.
Layered restaurant ambience: low conversations, soft cutlery, glass clinks, footsteps, distant kitchen noise, subtle ventilation and room reverb.
Detailed Foley: hand touching glass, glass tipping, liquid spill, silverware movement, chair scraping, fabric movement, controlled breathing.

No background music.
```

How the result followed it (§4.1):
- Followed: lines, order, speakers, listener behaviour and identity.
- Not followed: the 70–90° orbit (the camera stays at the side profile), the silences, and the physical-escalation
  beat.

Other full templates to copy, all in A-guides:
- Kling 4.0 Template A (three people, two languages, turn-taking): A §1.3.
- Kling 4.0 Template B (one speaker, full performance): A §1.3.
- MiniMax H3 three-shot sitcom with "closes her lips": A §1.4.
- Runway's Seedance 2.5 nightclub two-shot comedy: A §1.1.
- Wan 3.0 four naming principles: A §1.2.
- Kling 3.0 one-generation shot/reverse-shot terrace dialogue: A §1.3.
- Kling 4.0 two-person replacement prompt (cooking clip): B §12.4.

---

## 2. Borrowing a real performance (full detail: B-drive.md)

What carries over and what breaks, as watched by helper B (nine demonstrations, five with the driver side by side):

| Tool (dated price) | What it carries | What it loses / limits | Best demo, watched |
|---|---|---|---|
| Kling 3.0 Motion Control (12 cr/s Pro; ~$0.13–0.17/s at resellers) | body, hand grip, camera move, lips, eyeline, timing | **one person only** (largest); product labels smear; face drifts back toward the driver in wide or fast shots; 3–30 s | Atomic Gains 1:20 and 8:00 (phone or gimbal driver → hazmat corridor, Ghoul with matched lips); Sahand 2:51 (B §1) |
| Runway Act-Two (~$0.05/s) | face, lips, eyes, timing; body with gesture control | one character per run; first 30 s | D7: one man plays both roles of a dialogue on a webcam, built as separate shots (B §2) |
| Luma Ray 3.2 Modify (180 cr/5 s SDR) | everything from the source, restyled | only creature transformations shown, no human-to-human swap | Tim Nagle 5:26 (B §3) |
| Wan 2.2 Animate (move/replace; $0.04–0.08/s fal); Wan-Animate-2 (2026-08-07) | body, hands, face | single subject; weaker separation on crossings | appears only in SCAIL-2's comparison (B §4) |
| **SCAIL-2** (open, MIT, local ComfyUI, updated 2026-08-24) | body, hands, carried objects; **2+ people with coloured masks** | 512/704p; lips not shown | lindy-hop partner swap with hands held through a crossing; pizza boxes kept where MoCha dropped them (B §7) |
| MiniMax H3 + TARA LoRA (open) | timing from a 24 fps driver | H3's native video reference "did not reliably reproduce the timing of a source performance" (the TARA README) | Ai Blueprint 0:00–0:27 (B §6) |
| Kling 4.0 Omni reference video | two people replaced by prompt | object continuity broke at the pan hand-over (7–8 s); driver not shown | MeenakshiYACS cooking clip (B §12.4) |
| Seedance 2.5 reference video ($0.22/0.47/1.16 per s at 480/720/1080, fal) | — | two-person replacement is CLAIM ONLY | Riyadh bank spot, read only (B §5, §12.1) |

**The CEO's method:** take a real filmed clip (UGC or a film scene) and replace the person, wardrobe and place while
keeping the motion (B §12.1). Creators edit one frame with Nano Banana ("keep everything else exactly the same"),
then run Kling Motion Control or a reference video with the real clip as the driver. Hands and timing come out exact.
The new face drifts back toward the original performer in fast or wide shots.

Agencies seen:
- A Riyadh bank spot (UNTAGD, Seedance plus Nano Banana): actors, crane move and performances kept, world rebuilt.
- Machina for Choice Home Warranty: live actors on green screen, AI only for the world. "Actor performance is the one
  part of a commercial we won't hand to AI."

**"Act it out yourself"** (B §12.2): SHOWN side by side several times. The rules:
- frame the driver as the final shot will be framed;
- a gimbal move becomes the final camera move;
- hold a stand-in prop of the right size;
- match the head angle of the still;
- record eyelines toward where the partner will stand;
- choose a first frame with the mouth open.

**Two-person driver** (B §12.4): only SCAIL-2 replaces two people at once and keeps contact, as shown. Every other
hosted motion-control tool does one person per run. **No close two-shot of facial acting driven from a real
two-person clip has been shown by anyone.**

**For dialogue, this means:** in the borrowed-performance route, dialogue is built shot by shot, one actor per pass,
with eyelines recorded toward the partner's mark. That is the coverage method of §4 with a human performance inside
each shot (Runway's own Act-Two dialogue recipe: "Record the first character's dialogue, then play it back while
recording the second character").

---

## 3. Speech: native audio, lip-sync afterwards, or audio-driven

### 3.1 What is shown

- **Native audio inside the video model is what all the convincing dialogue demonstrations I watched use.**
  - Seedance 2.5: Beethoven in German; the restaurant scene in English.
  - Grok Imagine: Odyssey, English.
  - MiniMax H3 run locally: QuartieriForge, English.
  - All five models in mxvdxn's comparison.

  In each, breath, sniffs, eating sounds and co-speech gesture come from the same generation as the mouth. That is
  why the Beethoven sniffles between lines work, which the creator calls the biggest single improvement.
- **OpenArt Arena lip-sync board** (2026-09-24, run by OpenArt, not independent):
  - Seedance 2.5: 1,123
  - Seedance 2.0: 1,060
  - Seedance 2.0 Mini: 1,054
  - MiniMax H3: 1,000 (the fixed anchor)
  - Wan 3.0: 923

  Weights: talking, singing, multi-character ("whether speech remains assigned to the correct visible character") and
  multilingual at 17.5 % each. The page itself: "The composite ranking alone does not establish which model leads
  each lip sync criterion." Veo, Kling 4.0 and sync-3 are not on the board.
  https://openart.ai/blog/openart-arena-lip-sync-ranking/
- **Performance quality by model, as one micro-drama maker judges it** (mxvdxn, 2026-12-01; same prompt, five models,
  WATCHED §4.4): "Seedance 2.5 & MAGI-2 … set the standard". "Wan 3.0 … characters are holding back a little". "Kling
  4.0 … performances remind me of someone who's just started acting school". "MiniMax H3 … a bit of a gacha element".
  - CuriousRefuge (2026-12-02) independently prefers Seedance 2.5 over Kling 4.0 ("shots that felt closer to live
    action").
  - The CEO's exclusion: MAGI-2 appears in the comparison but is not evaluated here.

### 3.2 Languages

- **German** (Seedance 2.5, native): WATCHED and transcribed. Native speakers in the replies hear faults:
  - "„Wer Stefan" und „Ich habe mein Wort gegeben" ist genau der Output auf Deutsch der mich immer wieder nervt an
    Seedance 2.5" (Chris_Strohmayr);
  - "the e [in Stephan] ist too long … 'Wort' … the t is too soft" (_anatexis_);
  - others: "The German dialog is also very believable."

  Verdict: usable, but a native ear catches single words.
- **Turkish and Arabic:** no shown test found.
  - Runware's Seedance 2.5 multilingual guide (released 2026-08-07) names English, Spanish, French, Japanese, German,
    Brazilian Portuguese, Korean and Mandarin. It does not name Turkish or Arabic. "There is no language parameter."
    It advises naming the accent ("Seoul-accented Korean").
  - MiniMax H3's card: "Stable support for 11 languages" (list not checked).
  - A PicassoIA blog claims Arabic is at the bottom of Seedance 2.5's sync accuracy and recommends silent generation
    plus separate lip-sync. CLAIM ONLY, no method given.

  **Turkish and Arabic must be tested by the studio itself before any client promise.**

### 3.3 Lip-sync afterwards, and audio-driven models (current names, dated)

| Model (date) | What it is | Evidence |
|---|---|---|
| Seedance 2.5 Talking Avatar | one portrait + one audio, up to the first 120 s, 480/720p, $0.22/$0.44 per audio second | WaveSpeed guide 2026-10-25; CLAIM ONLY for quality |
| ByteDance LipSync (audio-to-video) | re-syncs an existing clip to corrected audio; WaveSpeed lists it as the repair for a wrong line | CLAIM ONLY |
| P-Video-2-Pro-Lipsync (Pruna, on MiniMax H3, 2026-11-26) | new audio onto existing video; up to 60 s and 1080p; $0.02625 per output second (Pixazo) | Pruna's own benchmark against sync-3, VEED Lipsync v1/v2 and Seedance 2.5 video-edit: "fastest and the cheapest". Vendor claim; quality not compared by an independent party |
| sync-3 (Sync Labs) | re-sync, keeps identity and expression | marketing only |
| OmniHuman 2.0 (ByteDance/BytePlus, reported release 2026-10-15) | image + audio → up to 5 min, chooses which person speaks while the others keep natural movement | reseller and review pages only; CLAIM ONLY |
| **LongCat-Video-Avatar 1.5** (Meituan, MIT, report 2026-05-26, repo pushed 2026-11-15) | open audio-driven avatar; Whisper-large audio encoder; 8-step; "Multi-speaker and group interaction cases"; claims better than HeyGen, Kling Avatar 2.0 and OmniHuman 1.5 by human preference | **WATCHED two of its multi-person demos (§4.3).** The demo page says "commercial use is not permitted" of the demo content; the code is MIT |
| InfiniteTalk / MultiTalk (MeiGen) | open, two-person audio binding (L-RoPE) | repos last pushed 2026-05-22, so older |
| AnyTalker (HKUST, 2026-04) | claims 2 to 5+ speakers | not watched |
| HunyuanVideo-Avatar (Tencent) | face-aware masks per character | last push 2025-12 |

The current paper on the core failure is **"One Take, Many Cameras: Audio-Grounded Shot Synthesis for Dialogue
Re-Cinematography"** (arXiv 2611.33147, 2026-11-24; Chen, Korem, Ben-Yosef, Halperin, Bibi, Cohen-Or, Patashnik,
Agrawala). It names **"speech leakage" in multi-person scenes, "where silent listeners mouth the speaker's words"**,
and adds training-free "speaker-aware audio gating". It reports, against Wan 3.0, perceptual error −59 %, landmark
error −56 % and speech leakage −97 %. It also synthesises new angles (close-up, OTS) from one wide dialogue take plus
the audio. Project page: https://recinematography.github.io/. Read the abstract only; clips not watched. It is
research, not a product.

### 3.4 Voice: replacing and directing it

- **Voice reference for consistency:**
  - Seedance 2.5 takes reference audio. The binding example is "Mara from @Image 1, voiced by @Audio 1, speaks to Jun
    from @Image 2, voiced by @Audio 2"; reference_audios total up to 30 s (WaveSpeed).
  - Kling 4.0 takes up to 3 voice profiles of 5–30 s each and "audio input currently supports voice profile
    references only".
  - Flick's tutorial (A P4): an ElevenLabs voice sample as `@Audio` "doesn't need to contain the scene's actual
    lines".
  - Tutorials found, not watched by me: Rourke "Seedance 2.5 Tutorial: Consistent Voices With Elevenlabs V4" (2 weeks
    old; another reader of this job watches Rourke) and ElevenLabs' "AI Realism Workflow the Pros Use (Eleven v4 +
    Seedance 2.5)".
- **Real voice recorded first and used to drive:** second_bassoon names it as his next test and as hard because of
  room tone. Runway's Act-Two recipe records both actors in turn. moderndas announced a speech-to-speech
  voice-transfer tool on the thread ("demo soon", CLAIM ONLY). **No shown example of a recorded two-person
  conversation driving a native-audio video model was found.**
- **Room tone and over-clean audio betray the picture.** Shown by viewers of the best two-hander:
  - "the biggest issue is the slight tininess of the audio" (browne90068);
  - "The foley is a little aggressive … that spoon in clanking off his teeth pretty hard" (Ryan_Gasoline, about
    21 s);
  - "Stem out the audio and bring the metal to teeth sounds down. They are unnaturally loud. Also, there's a slight
    timing issue in the edit – feels slightly rushed" (turnkit).

  The fix the practitioners point to is stems: generate, separate dialogue, foley and ambience, re-balance, lay one
  continuous room tone under all the cuts.
  - Seedance 2.5's guide says "Dialogue, language, voice, background music, and sound effects can be edited
    separately" (A §1.1).
  - ByteDance Seed Audio 1.5 (announced 2026-12-01) "splits voices and sound effects into separate tracks"
    (minchoi, EHuanglu posts; CLAIM ONLY).
  - tarumainfo: "Random music usually sneaks in when there's no audio anchor … Lock concrete room tone in Audio:".
  - Loudness of the three café clips (my measurement): mean −16.9 dB (Kling 4.0), −18.3 dB (H3) and −25.4 dB
    (Seedance 2.5, peak −7.2). Kling and H3 come out normalised near 0 dBFS peak. Seedance keeps more dynamic range.

---

## 4. Two and three people talking (the core)

### 4.1 (a) One generation, multi-speaker native audio

**Demo: CharaspowerAI, Seedance 2.5 (Dreamina), 30 s one take, restaurant argument** (2026-09-20). Prompt in §1.3.
https://x.com/CharaspowerAI/status/2101733174912979337. WATCHED: 2 fps over the whole clip, 8 fps over 16.3–17.8 s,
my English transcript (`frames/charas-2fps/`, `frames/charas-spill/`, `transcripts/r3-charas-…srt`).

What holds:
- All 17 scripted lines are spoken, in order, word for word (my transcript, 0–30 s).
- Sampled frames match speaker to mouth: at 4.0 s her mouth is open on "You looked me in the eye…" while his is
  closed; at 9.0–9.5 s she gives the scripted "bitter half-laugh" on "Oh, so this is my fault now?"; at 23.5 s his
  mouth opens on "I care."
- Identity, hair and wardrobe are stable for 30 s.
- The listener behaves: he looks down at his drink at 1.5–5.5 s; both lean in as it escalates.
- Waiters and diners move in the background.

What breaks:
1. **Physical interaction.** At 16.55–16.80 s her hand reaches the glass. Between 16.80 and 17.68 s the camera jumps
   to a new, closer angle with a smear-morph (not a clean cut). The whisky glass is duplicated (two, then three
   glasses on the table at 17.05–17.30 s). The man's arm and hand dissolve into motion blur. After the spill his
   whisky sits on her side of the table. The phone he should grab stays on the table.
2. **Timing.** The silences ("A beat.", "Silence.", "Hold on the stunned silence") were compressed. 17 lines fill
   0–30 s and the final line ends at 30 s.
3. **Camera.** The requested 70–90° orbit did not happen. It stays a side-profile two-shot with small push-ins.

Rule of thumb that follows: a 30 s one-take holds for dialogue alone. Physical business goes in its own shot or is
cut away from.

**Practitioner and official syntax for (a):** speaker label + delivery + line, one action before each line, explicit
silence for the others:
- Kling 4.0: "When one person is speaking, the others remain silent."
- H3: "She closes her lips".
- Wan: "Immediately".
- ashercrw on heavypulp: "declared both speakers at the top of the prompt and gave them strict turns".
- seedance.tv blog (third-party, 2026-08-28, CLAIM ONLY): "Two characters are the most controllable setup", "Three
  characters can work when references are clearly different". Failure list: "identity blending after cuts, wrong
  speaker, swapped sides, frozen listeners, late or overlapping audio".
- WaveSpeed: "Two speakers in one shot is the hardest case"; the most common failure is a clipped final word ("End
  each line about one second after it would naturally finish").

**Failure modes I saw or that were shown:**
- listener mouthing an off-screen line (Nleinx6, SHOWN; the research name is speech leakage);
- both mouths moving together (helper A, Veo 3 Fast P2, sharp frame);
- garbled burned-in subtitle (Veo, A P2);
- object duplication on contact and camera teleport (above);
- pause compression (above).

### 4.2 (b) Coverage as in film-making: master + OTS + singles, cut on the dialogue

This is the strongest shown method. I watched three independent cases.

**Demo 1: second_bassoon, Beethoven and Stephan, Seedance 2.5, German, 57 s** (2026-11-03). WATCHED: every second,
plus 4 fps at 28.5–32.5 s (`frames/r3-bassoon-…-all/`, `frames/bassoon-dense-28/`).
- **Shots:**
  - master two-shot at 0:00, 0:43–0:47;
  - OTS on Beethoven from behind Stephan's shoulder (0:01–0:06, 0:10–0:15, 0:20–0:24, 0:37–0:42, 0:55–0:56);
  - reverse OTS on Stephan (0:07–0:09, 0:16–0:19);
  - medium singles and close-ups as the tension rises (0:25–0:36, 0:48–0:54).
  - About 20 shots, mostly 2–6 s.
- **Identity:** both faces, the shawl, the cravat, the waistcoat and the tiled stove hold across every shot. Candle
  and bottle positions shift a little between angles, much as in real coverage.
- **Listening:** the listener has business. Beethoven tears and eats bread and spoons soup (0:06, 0:11–0:15,
  0:21–0:22); Stephan breaks bread (0:07–0:09). Glances go up and down between lines.
- **Lines laid over the listener (L-cuts):** at 29.75 s the cut goes from Stephan, still finishing "Sei vorsichtig mit
  Karl", to Beethoven's close-up. Stephan's next line, "Mit dem Geld", plays over Beethoven, whose mouth stays shut
  through 30.0–32.25 s while his eyes narrow and shift. "Lass Karl nicht an dein Geld" plays over Beethoven at
  0:37–0:38 too.
- **Silences:** 8 s (16–24 s) and 6 s (36–42 s) of no speech, filled with eating and looks.
- **Picture:** a desaturated period look, soft 35 mm-like grain, motivated candle and window light.
- **What breaks:** viewers point to over-loud foley, a "tiny" voice, single German words and "slightly rushed" edit
  timing (§3.4). I saw no mouth error in the sampled section.

**Demo 2: heavypulp, "Dialogue scene from Homer's Odyssey built on Grok Imagine"** (2026-07-21, 21,326 likes, 3 min
in 3840×1920). https://x.com/heavypulp/status/2079629058287997221. WATCHED: every scene cut across the 3 min, 2 fps
at 80–96 s, my transcript of 48 lines (`frames/r3-heavy-720-cuts/`, `frames/heavy-dense-80/`).
- **Method (ashercrw's summary of heavypulp's thread, 2026-08-19; the thread itself was not opened because the X
  read budget was spent):**
  - "Built the establishing images first, then reused them as the launch image for every shot in the conversation, so
    the set geometry never drifts";
  - "Ran the entire dialogue from 2 over the shoulder angles, 1 sitting behind each character";
  - "When both voices had to land inside 1 take, declared both speakers at the top of the prompt and gave them strict
    turns";
  - "Asked for handheld continuous takes instead of locked off".
- **What I saw:** the dialogue part (1:13–2:44) cuts between exactly two OTS set-ups, with identical framing on every
  return. One looks past Odysseus' shoulder to Calypso with the cave behind; the other looks past Calypso's veil to
  Odysseus with the sea behind. Shots run about 6–13 s. A slight handheld drift is visible.
- **Touch:** at 90.5–95.5 s Calypso raises her hand to his head and her fingers rest in his hair at the ear. The
  fingers hold their shape and the contact reads, while she speaks in the same shot.
- **What breaks:** a strong 1970s film look (grain, warm print) covers some of the skin rendering. The opening part
  (0:00–1:00) is a montage, not dialogue.
- **mackaybell's counterpoint** (2026-08-04, quoting the editor Paul Hirsch): "each shot should play as long as
  possible, and you should try never to return to it again." Long runs of matched OTS "can feel uninspired". With AI
  every angle costs the same, so unique shots per moment are cheap.

**Demo 3: Flick, "How to Direct Multi-Character AI Scenes (5 Levels)", Level 1, a static two-person dialogue**
(YouTube Q2DAnXv7Vgc, about 2026-11, 31:04). WATCHED: 01:09–02:36 every 2 s (`frames/flick-l1/`); transcript in
`transcripts/flick-5levels-Q2DAnXv7Vgc.txt`. The shots are an OTS of the traveller in the doorway, a reverse on the
seated weaponsmith, his close-up, and inserts (the bow being sanded, a thumb, the box of cord). The listener keeps
working the bow while being spoken to.

Method, verbatim (02:39–04:07):
> Start with references for both characters and the workshop … First, create an image that establishes the layout … From that setup, create matching angles for each character. Their eyelines should connect and every cutback should preserve the framing, lighting, wardrobe, and background. Before generating video, cut these still images together. If the characters seem to switch positions or the room stops making sense, fix the images first. Then, use the approved images as references for your dialogue clips. Specify who speaks, their exact words, and how they deliver them. For example, the traveler says, "A young hunter came by." Calmly and directly. Keep the camera locked and the weaponsmith listening. Generate the reply from the reverse angle and add a quiet listening reaction. Then, create the inserts … These shots tell us what the characters are talking about and give us useful places to cut. Finally, choose the strongest takes and build the rhythm. Let a reply breathe or stay on the listener when their reaction matters more.

The model is not named in the parts I read; Flick's other material is Seedance 2.5.

Levels 3 to 5 of the same video use a 3D blocking timeline: camera paths, coloured stand-ins and an edit of fixed
cameras with cut points. That edit is exported as a **video reference**, and the prompt is split into "the same four
time ranges" ("roughly 30-second sequence with four shots and three hard cuts following the edited reference"). Read
the transcript only; not watched.

**Demo 4: AIPulseNewsX, 20 s phone call, Seedance** (2026-11-30): two separately generated characters cut together.
Read the text; video not watched. Rules, verbatim:
- "5-10 sec clips, generate each one 3-4 times";
- "cut between the two of them in CapCut. switching back and forth hides most of the weird AI wobble";
- "the 2nd generation is almost never the good one, the 4th usually is".

**Demo 5: RTrusardi, Seedance 2.5, two women in a fantasy meadow, 83 s** (2026-09-20). WATCHED every second. The
coverage is master, OTS on each, two-shot profile and a hand-on-shoulders touch (1:00), and it holds. **Identity
drift across shots:** the blonde's hair is a straight bob with a braid at 0:27 and a frizzy curl mass at 0:54–1:03;
her sleeves change between shots. The creator's own claim: "what sells it is a focus on micro expressions and
persona". The fantasy setting, so lower relevance for realism.

**How they keep people, wardrobe and room identical across shots** (consistent across demos 1–3 and the guides):
1. One establishing image, reused as the start frame for every angle (heavypulp), or matching stills generated from
   the layout image (Flick).
2. One reference image per character plus a set reference; a fixed anchor description pasted word for word (Veo
   S11: "Copy and paste the entire, unchanged character description into your prompt for every new scene … use the
   same seed").
3. Cut the stills together as an animatic **before** generating video, and fix position swaps there (Flick).
4. Screen direction and eyelines are decided in the stills; keeping the 180° line is automatic when every OTS starts
   from the same launch image (ashercrw).

**Where coverage fails:**
- identity drift across separate generations (Trusardi; Quartieri §4.4);
- continuity of small props between angles (Beethoven candles);
- edit rhythm: "slightly rushed" (turnkit);
- voices drifting between generations unless bound to a voice reference (§3.4).

### 4.3 (c) Audio-first: the conversation recorded or synthesised, then each character driven

**LongCat-Video-Avatar 1.5 multi-person demos** (Meituan, open; project page
https://meigen-ai.github.io/LongCat-Video-Avatar-1.5-Page/). WATCHED two:
- `multitalk/2.mp4` (26 s, a duet). Both singers face the lens, not each other. Mouths alternate with the song. The
  non-singer's mouth is mostly closed but sometimes moves with the other's part. Hand gestures are natural. It reads
  as two avatars side by side, not as a conversation.
- `multitalk/3.mp4` (13 s, mother and toddler, phone-UGC look). The mother speaks and looks down at the child (correct
  eyeline). The child listens with a hand over her mouth and reacts (smile at 5.3 s, eyes, a yawn-like mouth at
  12.7 s). Hands and skin are natural. **It reads as real home video.** The audio is one voice ("I love my mind. I
  love my body…"), so true turn-taking cannot be judged from this clip.

What I did not find: anyone in ad production showing a recorded or synthesised two-person conversation driving a
**close two-shot** with turn-taking that reads as real. The open audio-driven models are strongest for presenter,
UGC and to-camera frames. InfiniteTalk and MultiTalk tutorials exist (e.g. "WAN 2.1 InfiniteTalk … actually works
with 2 Speakers!", AI Late to Class) but they are older (repos last pushed 2026-05) and were not watched.

Hosted audio-first inside native models:
- Seedance 2.5 reference_audios (≤30 s total, bound "voiced by @Audio 1/2");
- Kling 4.0 voice profiles (≤3).

These bind **voices**, not a recorded performance's timing. H3's ComfyUI note suggests generating per-speaker audio
externally and referencing it. **CLAIM ONLY.**

### 4.4 Three people

**mxvdxn, one prompt, five models: three young women in an alley reunion** (2026-12-01, 102 s).
https://x.com/mxvdxn/status/2127630565126140064. WATCHED at every cut (`frames/r3-mxv-720-cuts/`). Each model made a
multi-shot sequence in one generation: wide, close-up, OTS and a three-shot with hands on shoulders.
- Seedance 2.5: the most consistent geography and faces across its internal cuts.
- Wan 3.0: consistent, softer acting.
- Kling 4.0: at 1:09 the second woman's identity changes and the hug pose differs.
- MiniMax H3: at 1:31 the wardrobe changes (shorts) and the setting reframes.
- Hands on shoulders hold in every model at this framing.
- His ranking is in §3.1. MAGI-2 appears but is excluded by the CEO.

**QuartieriForge, "3 Consistent Characters Talking | MiniMax H3"** (2026-11-29, 57 s, local H3 through his own app).
WATCHED every second plus my transcript (15 lines, all three voices distinct).
- Coverage: a wide master, two-shots, singles, OTS, and a brief arm-grab interaction in the wide (0:45–0:48).
- **Trick:** one of the three wears a full helmet, so only two mouths ever need syncing.
- The look is stylised and waxy (sci-fi). The blonde's face changes between 0:25 and 0:40.
- His claims (CLAIM ONLY): "Up to 5 minutes long", "A different AI voice for each character".

**Kling 4.0 official three-person, two-language template** (A §1.3): result not watched.

Rule of thumb from the shown cases: three people = master/three-shot for geography plus two-shots and singles for
lines. Never all three faces in close-up at once. Keep the speaker's face big and the others' faces small, turned
away or masked.

### 4.5 (d) Driving a two-person scene from a real two-person video

See §2 and B §12.4. Only SCAIL-2 is shown keeping two identities through contact, at wide framing. Kling 4.0 Omni did
two people by prompt, and object continuity broke at the hand-over. **A close dialogue two-shot from a real
two-person driver was not shown by anyone.**

The research direction is the "One Take, Many Cameras" paper (§3.3): new angles synthesised from one wide real or
generated dialogue take, driven by the audio.

### 4.6 (e) Physical interaction: what survives

| Interaction | Survives | Breaks | Source (watched) |
|---|---|---|---|
| Touch of hair, face or neck while speaking | yes, at medium close | — | Odyssey 90.5–95.5 s |
| Hands on shoulders, hug | yes | identity of the hugged person changes between shots (Kling 4.0) | mxvdxn; Trusardi 1:00 |
| Eating and handling bread or a spoon while talking | yes | the foley is too loud | Beethoven |
| Knocking a glass over in a one-take | **no**: glass duplication, arm smear, camera teleport | | Charas 16.8–17.7 s |
| Handing a pan from one person to the other (two-person replacement) | the event happens | object continuity (pan with and without eggs, empty hands) | B §12.4 (Kling 4.0) |
| Dance partners holding hands through a crossing (driver-based) | yes, with SCAIL-2 | the older SCAIL merges the two people | B §7 |

Rule of thumb: give the contact its own short shot, or cut away at the moment of contact and pick up after it. Stage
contact at medium framing. Keep props few and named. Seedance 2.5's own blog (2026-07-31) admits "the physical
plausibility of complex motions and the stability of scenes involving interactions among multiple subjects" still
need work.

### 4.7 How long a dialogue take holds, and how longer scenes are built

- **One generation:** Seedance 2.5 and Kling 4.0 now reach 30 s (CuriousRefuge 2026-12-02: "Kling doubled its max
  from 15 to 30 seconds, matching Seedance"; Seedance 4–30 s per WaveSpeed). MiniMax H3 is 4–15 s per its card.
  - The watched 30 s Seedance one-take held for the dialogue (identity and lines) and failed at the physical beat.
  - The Wan clip in the earlier reader's `long/wan-film30.mp4` (24 s, one woman walking a house with a candle, 3
    lines) holds identity through a walking camera across three rooms. Its speech is sparse: 3 lines in 24 s.
- **Shot lengths actually used in the convincing scenes:** 2–6 s (Beethoven) and 6–13 s (Odyssey OTS). The long
  scenes are made of many generations.
- **Stitching longer scenes:**
  - cutting to coverage (all the convincing demos);
  - a 3D-blocked edit used as a video reference for a 30 s multi-shot generation (Flick levels 3–5);
  - Gemini Omni extension "in 10 second intervals, up to 40 seconds total" (A §1.5);
  - invideo's report that 40 % of one episode's final shots were "Frankenstein shots stitched from the best seconds
    of two or more generations" (CLAIM ONLY, A P6);
  - mackaybell: shot extension is possible but long oners are overused.

---

## 5. Motion truth in general

- **Real-time pace and the slow-motion "float":**
  - Kling 4.0's own prompts write "very fast pacing, real-time motion", "15s, real time", "natural walking speed and
    no slow motion", "No … slow motion, no speed changes" (A §1.3).
  - Creatide (2026-07-29, CLAIM ONLY): drop negation-only lines; use kinetic verbs ("runner sprints forward at natural
    real-time pace"); one speed intent per generation; "Raising FPS smooths motion but doesn't make it faster";
    interpolation slows finished footage.
  - invideo: "rushed durations produce rushed, unnatural movement. If the motion comes back slightly too slow, speed
    it up in post" (CLAIM ONLY).
  - DavidRunsAds (2026-11-29) interpolated Seedance 2.5 and a rival to 60 fps for a comparison. Not watched.
  - **No shown before/after on speed was found.**
- **Weight and foot contact:** no dedicated shown test found. In the watched clips feet are mostly out of frame in
  dialogue; the Wan walk-and-talk holds.
- **Camera that sells reality:**
  - Kling Template B's handheld operator ("Breathing drift, small footsteps, slight roll, and delayed reframing … never
    mechanically stabilized") and our own trial's phone faults.
  - ashercrw: "perfectly still cameras read as rendered and a small drift reads as filmed" (the Odyssey OTS shots show
    a slight drift).
  - Runway's realism line: "Handheld documentary film style. Natural camera shake. Raw indie film aesthetic …
    Unpolished, authentic look."
  - The opposite for cinema: locked-off coverage, as in Beethoven and PixVerse ("no handheld shake").
  - **Gyroscope-driven shake:** no source found that records real phone gyroscope or IMU data and applies it to
    generated frames. Post tools (DaVinci Resolve Camera Shake, a ComfyUI CameraShake node) are synthetic shake.
- **Frame rate and shutter:** the watched clips come out at 24 fps (Seedance, Kling, H3, Beethoven), 30 fps (Wan 3.0
  Prime UGC; Wan film30) and 60 fps (the Charas X upload, interpolated). Kling material cites 30 fps for short-form.
  ByteDance: "Aperture, focal length, and shutter values can be included, but the intended visible result is usually
  clearer than a numeric value alone." No shown shutter test found.

---

## 6. The earlier reader's café clips and long clips (WATCHED)

Folder: `.planning/research/watch-links/2026-12-02-realism-review/`. My sheets are at 3 fps
(`frames/cafe-*/`), plus a transcript and loudness measurement of each.

**The "café dialogue" clips contain one person, not two.** All three models speak the same single line to camera,
"I quit my job today, and honestly, I've never felt better." (5 s). There is no listener, so they do not test
dialogue. What each model does with the one person:
- **Kling 4.0** (1280×720, 24 fps): the man speaks to the lens 0–3.3 s, smiling broadly. **At 3.67 s the model
  inserts an unrequested cut** to a closer angle; he laughs and drinks from a paper cup held in both hands. The hands
  are fine. A slightly glossy, presenter-like smile.
- **MiniMax H3** (1344×768): the most natural behaviour. Eyes drop to the cup and come back to the lens several
  times, shy grins, a small head bob, and he drinks at 4.0–5.0 s. A real café with a pastry case and a phone-like
  look. The line ends at 3.8 s.
- **Seedance 2.5** (1280×720): speaks to camera from 0.3 s with a restrained smile. At 3.3 s he raises the mug
  toward the camera (toast gesture), then drinks. A golden-hour café with background patrons who move little. The
  most cinematic grade. Quietest audio (mean −25.4 dB).

**Long clips** (`long/`):
- `wan-film30.mp4`: one woman, a walking UGC take through three rooms (§4.7).
- `wan-monologue.mp4`: a stylised fantasy character, one line held over 22 s, slow and expressive, not realism.
- `wan-ugc15.mp4` and `seedance-horse.mp4`: not dialogue, not used.

---

## 7. Method sheet

Strength: **SHOWN×N** = shown by N independent sources (W = I or a helper watched it) · **SHOWN×1** · **CLAIM ONLY**.

| # | Method | Solves | Exact tools and settings | Template | Evidence (URL + time, what was seen) | Strength | Cost / where it runs | Failure modes |
|---|---|---|---|---|---|---|---|---|
| M1 | **Coverage from a locked set image:** 2 OTS + singles + master, one speaker per shot, listener reactions, lines laid over reactions (L/J-cuts), inserts | dialogue 2, dialogue 3, long scene | Seedance 2.5 (native audio, 24 fps, image refs per character + set) · Grok Imagine (Odyssey) · edit in any NLE | Flick Level-1 text (§4.2); ashercrw's 5 rules (§4.2); Veo "paste the same description + seed" (A §1.5) | Beethoven x.com/second_bassoon/status/2117307653320007954 0:00–0:57 (OTS/reverse/CU, listener eats, "Mit dem Geld" over closed-mouth listener 30.0–32.25 s) · Odyssey x.com/heavypulp/status/2079629058287997221 1:13–2:44 (two OTS reused, touch 90–95 s) · Flick youtube Q2DAnXv7Vgc 1:09–2:36 · AIPulse (read) · Trusardi (drift) | **SHOWN×3 W** | Seedance 2.5 ≈ $0.36/s at 720p (WaveSpeed list) × 3–4 takes per shot; hosted | identity and wardrobe drift between generations; prop continuity; over-loud foley; voice drift without a voice reference; rushed edit rhythm |
| M2 | **Behaviour-not-emotion writing:** 2–4 visible/audible cues, beats in order, reactions on triggers, body actions as punctuation, anchor gestures, short lines | single performance, dialogue 2/3 | any native-audio model; ByteDance multi-stage template; Kling Template B | A §1.1, §1.3 (verbatim); second_bassoon's 5 rules | Beethoven sniffles (watched); Reddit 8 tests (A P1, watched); PixVerse micro-expressions (A P3, watched); Sjonkerr same-lines test (claim) | **SHOWN×3 W** (result); delta SHOWN×1 (P1) | prompt only | over-direction gives extra cuts, omitted events, compressed pauses; adjective piles give overacting or disfluency (r/VEO3) |
| M3 | **Explicit turn-taking and silence syntax:** speaker label + action before line + voice label; "others remain silent"; "closes her lips"; "Immediately" | dialogue 2, dialogue 3 | Kling 4.0 / 3.0, Wan 3.0, H3 `(S1)<d>`, Seedance `{}` or labelled lines; Veo colon without quotes | Kling Template A; H3 sitcom; Wan four principles (A §1.2–1.4) | Charas 30 s one-take: 17/17 lines on the right mouth (watched); mxvdxn 5 models (watched) | **SHOWN×2 W** | prompt only | listener mouthing; swapped voices; both mouths moving (Veo, A P2) |
| M4 | **Off-screen voice / turn the listener away** | dialogue 2 (listener) | any native-audio model | "Keep one person talking on screen, and let the other line come in as off-screen voice." | Nleinx6 x.com/Nleinx6/status/2127762121136222521 0–5 s side-by-side before/after (watched) | **SHOWN×1 W** (+ helmet trick, Quartieri) | free | limits staging; the listener's face is lost |
| M5 | **30 s one-take, two people, native audio** | dialogue 2, long take | Seedance 2.5 (Dreamina) 30 s; Kling 4.0 30 s | Charas prompt (§1.3) | x.com/CharaspowerAI/status/2101733174912979337: lines and identity hold 0–16.5 s; breaks at 16.8–17.7 s (glass duplication, arm smear, camera teleport); silences compressed | **SHOWN×1 W** | ≈ $10.8 per 30 s at 720p list price + retries | physical contact; pause compression; camera move ignored |
| M6 | **Three people: master/three-shot + two-shots + singles; keep extra faces small, turned or masked** | dialogue 3 | Seedance 2.5 best per mxvdxn; MiniMax H3 local (Quartieri app) | Kling Template A (A §1.3) | mxvdxn x.com/mxvdxn/status/2127630565126140064 (5 models, watched); QuartieriForge x.com/QuartieriForge/status/2127085960517075044 (H3, 57 s, watched) | **SHOWN×2 W** | hosted / local GPU | identity change between shots (Kling 1:09; Quartieri 0:25 vs 0:40); wardrobe change (H3 1:31) |
| M7 | **Phone-filmed driver ("act it out yourself") → Kling Motion Control** (+ one frame restyled in Nano Banana) | single performance; each side of a dialogue | Kling 3.0 Motion Control, 3–30 s, head and body visible, 12 cr/s Pro | B §1, §12.2 settings | Atomic Gains 1:20, 8:00–8:06 (lips match the driver); Sahand 2:51 (B, watched) | **SHOWN×2 W** | ~$0.13–0.17/s; hosted | one person per run; labels smear; face drifts toward the driver |
| M8 | **Act-Two, per-character dialogue compositing** (record A, play back, record B) | dialogue 2 (borrowed) | Runway Act-Two, ~$0.05/s, first 30 s | Runway help recipe (A §1.7) | B D7 (one man plays both roles, watched) | **SHOWN×1 W** | hosted | Runway has no native audio; the composite look; eyelines are on the operator |
| M9 | **Two-person replacement from a real two-person clip** | interaction, dialogue 2 (wide) | SCAIL-2 (open, MIT, ComfyUI, masks per person, SAM3 `max_objects 2`); Kling 4.0 Omni by prompt | Kling 4.0 replacement prompt (B §12.4) | SCAIL-2 project page frames, lindy hop 3.8 s (B, watched); Kling cooking clip 6–8 s (B, watched) | SCAIL-2 **SHOWN×2 W** (page + tutorial); Kling SHOWN×1 | local GPU / hosted | close-up faces not shown; object continuity at the hand-over (Kling); 512/704p |
| M10 | **Audio-driven avatar for to-camera or two-person-to-camera** | single performance (presenter/UGC); dialogue 2 (to camera) | LongCat-Video-Avatar 1.5 (open, MIT code, 8-step); Seedance 2.5 Talking Avatar (≤120 s, $0.22–0.44/s); OmniHuman 2.0 (claim) | — | LongCat demo multitalk/3 (mother and child, natural) and multitalk/2 (duet, faces to lens) (watched) | **SHOWN×1 W** | local GPU / hosted | faces to the lens rather than to each other; the non-speaker sometimes mouths along |
| M11 | **Lip-sync repair afterwards** (change a line, dub) | single line fixes, dubbing | P-Video-2-Pro-Lipsync (H3-based, ≤60 s, 1080p, $0.02625/s); ByteDance LipSync; sync-3 | — | vendor benchmark only | **CLAIM ONLY** | hosted | language quality unknown (Turkish and Arabic untested) |
| M12 | **Voice binding:** one voice reference per character (ElevenLabs-designed or recorded) | dialogue across shots | Seedance 2.5 reference_audios ≤30 s ("voiced by @Audio 1"); Kling 4.0 ≤3 voice profiles 5–30 s | WaveSpeed binding text (§3.4) | tutorials exist (Rourke, ElevenLabs), not watched by me | **CLAIM ONLY** (here) | ElevenLabs + model | generated speech can still differ from the reference |
| M13 | **Audio stems + one continuous room tone under the cut** | realism of all dialogue | Seedance 2.5 separate audio edit; Seed Audio 1.5 stems (claim); NLE mix | — | viewer critiques of the Beethoven scene ("tininess", "metal to teeth … unnaturally loud") | problem SHOWN×1; fix CLAIM ONLY | NLE | — |
| M14 | **3D-blocked edit as a video reference for a 30 s multi-shot generation** | dialogue 3, interaction, long take | Flick 3D timeline → video reference → Seedance 2.5 (4 time ranges, 3 hard cuts) | Flick transcript 20:23–22:51 | read the transcript only | **CLAIM ONLY** (not watched) | Flick + model | faces and fingers invented by the model (B §10) |
| M15 | **Real-time pace and handheld truth in the prompt** | single, dialogue | Kling "real time … no slow motion"; operator handheld block (Kling Template B) | A §1.3 | no shown before/after | **CLAIM ONLY** | prompt | negation lines may be ignored (Creatide claim) |

---

## 8. From the evidence only: what gets closest today to an undetectable 15–30 s two-person conversation

**Combination (each piece SHOWN above):**
1. **Lock the set and both people as stills first**: one establishing image, matched OTS and single frames from it,
   eyelines connected, and cut as an animatic before any video (M1, the Flick and heavypulp method).
2. **Generate one speaker per shot** from those launch frames in **Seedance 2.5** with native audio. Seedance is
   ranked first on lip-sync by OpenArt's own arena and preferred over Kling 4.0 for performance by two independent
   makers. Bind each character's voice to one reference audio (M12). Write the shot with M2 and M3: 2–4 visible cues,
   beats in order, a reason for each pause, body actions as punctuation, and the listener given business. Generate
   3–4 takes per shot.
3. **Shoot the reactions as their own shots**, with the listener turned or with closed lips (M4). Lay the other
   person's lines over them in the edit (the Beethoven L-cuts). Keep each shot at 2–13 s, as the watched scenes do.
4. **Keep physical contact out of the dialogue takes.** Give a touch its own medium shot; touch of hair or shoulders
   survives, object hand-overs and spills do not (§4.6).
5. **Rebuild the sound**: separate stems, bring the foley down, lay one continuous room tone under all the cuts (M13).
6. Where a real human performance is wanted, film each side on a phone and drive it through Kling Motion Control,
   one person per pass, with eyelines toward the partner's mark (M7/M8). This is the borrowed version of the same
   coverage.

The 30 s single-take route (M5) is shown to hold for talking only. It is the right choice when the scene has no
contact and the brief wants a oner. It still compresses pauses.

**What remains unsolved (by the evidence found on 2026-12-03):**
- Hand–object contact and physical escalation inside a dialogue take: duplication, smears, camera teleport.
- Listener "speech leakage": solved in research (arXiv 2611.33147, −97 %), not shown in any product. Today's
  workaround is staging (turned back, off-screen voice, mask).
- Written silences and pauses being compressed in long multi-line generations.
- Identity and wardrobe drift between separately generated shots, especially for three people.
- Close two-shot facial acting driven from a real two-person performance: not shown by anyone.
- Native speech quality in **Turkish and Arabic**: no test found. German works with single-word errors that natives
  hear.
- Audio realism: no shown method yet for driving a native-audio model from a recorded real conversation while
  matching room tone (second_bassoon names it as his open problem).
- Real gyroscope-driven handheld motion: no source found.

---

## 9. What I did, what failed, what I could not confirm

**Watched (frames read):**
- Café clips ×3 (3 fps);
- Beethoven 57 s (1 fps + 4 fps);
- Charas 30 s (2 fps + 8 fps);
- Trusardi 83 s (1 fps);
- Odyssey 3 min (all cuts + 2 fps section);
- QuartieriForge 57 s (1 fps);
- mxvdxn 102 s (all cuts);
- Nleinx6 5 s (2 fps);
- LongCat multitalk/2 and /3;
- Flick Level 1 (every 2 s);
- the earlier reader's wan-film30 and wan-monologue (1 fps).

Helpers A and B watched a further 3 and 9 demonstrations; their files say which.

**Transcribed myself** (local faster-whisper small, CPU): Beethoven (German), Charas, Odyssey, Quartieri, Nleinx6,
LongCat ×3, wan-film30, wan-monologue, café ×3 (through the local Speaches server). The files are in
`research/r3/transcripts/`.

**Read only (not watched):**
- heavypulp's own build thread (via ashercrw's summary);
- AIPulseNewsX phone call;
- Flick levels 3–5;
- the "One Take, Many Cameras" clips;
- OmniHuman 2.0;
- P-Video-2-Pro-Lipsync quality;
- Rourke and ElevenLabs voice tutorials;
- the CuriousRefuge comparison video (downloaded, not watched).

**Could not confirm:**
- which model Flick's Level 1 used (not named in the transcript sections read);
- Turkish and Arabic native lip-sync;
- any independent lip-sync benchmark that includes sync-3, P-Video or Kling 4.0;
- OmniHuman 2.0's multi-person claims;
- gyroscope-driven shake.

**used:**
- WebSearch, WebFetch;
- `hidden.py google`; opencli duckduckgo, youtube, twitter (search and thread); `reddit-search.sh`;
- the fxtwitter public API (curl) for tweet text and video URLs;
- `watch.sh`, `watchall.sh` (per-second and cuts), my own dense contact-sheet script (scratchpad);
- ffmpeg (downscale, loudness), yt-dlp (sections, subtitles), faster-whisper (local), the Speaches server;
- `gh api` (repo dates and licences);
- two helpers: A (official guides) and B (driving-video tools).

**failed:**
- opencli X thread reads: the shared X budget ran out ("20 reads per 15 min"). I switched to the fxtwitter API,
  which worked.
- The Speaches transcription queue was blocked by other readers (13 queued jobs). I switched to local faster-whisper
  on CPU, which worked.
- YouTube subtitles: HTTP 429 on the English track. The `en-orig` track downloaded and the video section came through
  yt-dlp.
- Background or long commands were blocked by the cost gate. Everything was rerun in the foreground under 4 minutes.

**not tried:** bilibili and Xiaohongshu (for Seedance, Wan and Kling technique in Chinese); Instagram and TikTok;
running AnyTalker, InfiniteTalk or LongCat locally; our own generation tests (outside a research piece).
