# r3 / A — Directing a human PERFORMANCE and DIALOGUE: the model makers' own guides, and practitioner guides with before/after

Read on 2026-12-03 by a research hand of the DXB Media Studio job. English; prompts and on-screen text copied verbatim.
Videos and frames for this piece: `/home/dxb/DxB Global OS/.planning/quick/20261203-medya-studyo/research/r3/A/` (`vids/`, `frames/`, `subs/`).

## 0. What was read, how, and how far to trust it

| # | Source | Owner | Page date | How read |
|---|---|---|---|---|
| S1 | ByteDance "Dreamina Seedance 2.5 Prompt Writing Guide" — https://bytedance.larkoffice.com/docx/A88jd0B47oAd8zxWp5ycZFMfnxh | ByteDance (official) | "Last updated: Aug 12" (2026) | The Lark page opened but served only its table of contents (body needs a log-in/JS). Body read in full from Higgsfield's verbatim copy, which says *"Copied from official Bytedance guide"*: https://higgsfield.ai/enterprise-help-center/platform/seedance-prompt-guides . Every heading of the copy matches the Lark TOC one for one. |
| S2 | "Seedance 2.5: One-take creation, flexible referencing" — https://seed.bytedance.com/en/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5 | ByteDance Seed (official) | 2026-07-31 | full text |
| S3 | Dreamina "Seedance 2.5 Prompt Guide: Formula, Examples & Pro Tips" — https://dreamina.capcut.com/seedance/seedance-2-5-prompt | ByteDance/CapCut product page (official product marketing) | Oct 24, 2026 | full text (lines cut at 700 chars in my extract; key parts copied) |
| S4 | Alibaba Cloud Model Studio "Video generation prompt guide" — https://www.alibabacloud.com/help/en/model-studio/text-to-video-prompt | Alibaba (official) | Last Updated: Oct 11, 2026 | full text |
| S5 | Kling 4.0 User Guide — https://kling.ai/quickstart/kling-4-model-user-guide | Kuaishou/Kling (official) | Nov 4, 2026 | full text |
| S6 | Kling VIDEO 3.0 Model User Guide — https://kling.ai/quickstart/klingai-video-3-model-user-guide | Kling (official) | Feb 6, 2026 | full text |
| S7 | Kling blog "Kling Video 3 Omni native lip sync audio guide" — https://kling.ai/blog/kling-video-3-omni-native-lip-sync-audio-guide | Kling (official blog) | undated on page (sidebar posts Nov–Dec 2026) | full text |
| S8 | MiniMax H3 "Video Prompt Writing Guide (T2VA / I2VA / FL2VA / L2VA)" and "… ref" — https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/docs/VIDEO_PROMPT_WRITING_GUIDE_base_en.md and …_ref_en.md ; official skill https://github.com/MiniMax-AI/MiniMax-H3/tree/main/skills/h3-prompt-writing | MiniMax (official; H3 is open weights, repo created 2026-07-28, last modified 2026-11-24) | — | raw markdown downloaded and read in full |
| S9 | Google Cloud blog "The ultimate prompting guide for Veo 3.1" — https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1 | Google (official) | October 16, 2025 | full text |
| S10 | "Video generation prompt guide" (Gemini Omni Flash and Veo) — https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/video/video-gen-prompt-guide | Google (official) | Last updated 2026-12-01 UTC | full text |
| S11 | "Best practices for generating videos" — https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/video/best-practice | Google (official) | Last updated 2026-12-01 UTC | full text |
| S12 | DeepMind "How to create effective prompts with Veo 3" — https://deepmind.google/models/veo/prompt-guide/ and "… with Gemini Omni" — https://deepmind.google/models/gemini-omni/prompt-guide/ | Google DeepMind (official) | undated | full text |
| S13 | OpenAI Cookbook "Sora 2 Prompting Guide" — https://cookbook.openai.com/examples/sora/sora2_prompting_guide | OpenAI (official) | Mar 12, 2026 ("Updated – March 2026"); page now says *"This recipe is archived and may reference outdated models or APIs."* OpenAI announced the shutdown of the Sora app **and API** on 2026-03-24 (Axios, CBS, Engadget). | full text |
| S14 | Runway Academy "Prompting Guide" https://academy.runwayml.com/prompt-guide ; Help Center "Creating with Gen-4.5", "Text to Video Prompting Guide", "Introduction to Prompting", "Aleph 2.0 Prompting Guide", "Creating Multi-Character Dialogues with Act-Two" (help.runwayml.com) | Runway (official) | undated | full text |
| S15 | Runway "Seedance 2.5 prompt guide" — https://runway.com/resources/seedance-2-5-prompt-guide | Runway (a host of Seedance, not its maker) | September 25, 2026 | full text |
| S16 | Luma Learning Center "Ray 3.2 Video to Video / Prompting, Outputs & Controls" — https://lumalabs.ai/learning-center/articles/ray-3-2-video-to-video ; "Luma Introduces Ray3.2" https://lumalabs.ai/news/introducing-ray-3-2 | Luma (official) | May 27, 2026 (article, author Davicho Barona); June 9, 2026 (news) | full text |
| S17 | Runware "Wan 3.0 prompting guide" — https://runware.ai/docs/models/alibaba-wan3-0/guides/prompting ; ComfyUI "Wan 3.0" partner node page https://docs.comfy.org/tutorials/partner-nodes/wan/wan3-0 ; ComfyUI "MiniMax H3 prompt guide" https://docs.comfy.org/tutorials/video/minimax/minimax-h3-prompt-guide | API providers (not the model makers) | undated | full text |

No official Wan 3.0-only prompting page was found beyond S4 (wan.video front page only states "Native 30s · Cinematic Realism · Immersive Audiovisual · Omni-Creation · Video Editing"). No official Veo 4 exists on any Google page I read; Google's current line is **Gemini Omni** ("Omni 1.1" named on S12) beside **Veo 3.1** — S10 and S11 are written for "Gemini Omni Flash and Veo".

---

## 1. Per model — what the makers teach

### 1.1 ByteDance Seedance 2.5 (official guide S1; blog S2; Dreamina S3)

**Core formula (S1 §1.1), verbatim:**
`Subject + Action or Event + Scene and Environment (Optional) + Visual Style (Optional) + Camera Movement/Cut (Optional) + Audio (Optional)`

Basic template (S1):
```
<Subject> performs <primary action or event> in <scene and environment>.
The visuals feature <visual style>.
Use <shot size, camera angle, camera movement, or cuts>.
Audio includes <dialogue, ambience, sound effects, or music>.
```

**Dialogue syntax (S1 §1.3), verbatim table:**

| Content | Syntax | Example |
|---|---|---|
| Music | `()` | `(Soft, rhythmic piano music plays in the background)` |
| Sound Effects | `<>` | `<A bell rings in the distance>` |
| Dialogue | `{}` | `{Hello, welcome back.}` |
| Subtitles | `【】` | `【Chapter One: Departure】` |

"Prompts can be written entirely in natural language. When you need to distinguish music, sound effects, dialogue, and subtitles more explicitly, use the following syntax."

Dialogue Language Reinforcement (S1): "When dialogue is not in Chinese, specify the language before the line: `The girl says softly in Japanese: {もう大丈夫です}`" and the formula
**`Dialogue Language + Regional Variety or Accent + Delivery Style + Speaker + {Dialogue}`**
```
Dialogue language: American English. The girl says in natural, conversational American English: {I thought you weren't coming.}

Dialogue language: authentic Los Angeles English. The young man says in natural Los Angeles vernacular: {No way, you actually made it.}
```

**Assigning a line to a character (multi-character):** S1 has no speaker-tag syntax of its own; it binds each person to a named label and a reference, and forbids swapping:
```
[Characters]
<Conservator> corresponds to @Image 1. Use only the appearance, hairstyle, and clothing.
<Registrar> corresponds to @Image 2. Use only the appearance, hairstyle, and clothing.
<Exhibition Installer> corresponds to @Image 3. Use only the appearance, hairstyle, and clothing.
<Guide> corresponds to @Image 4. Use only the appearance, hairstyle, and clothing.
Do not interchange the four characters' appearances, clothing, actions, positions, or dialogue.
...
[Motion and Audio]
@Video 1 defines the motion of <Conservator> opening <Sample Case>. Do not use the person or scene from the video.
@Audio 1 defines <Guide>'s voice and specified dialogue.
```
"Do not write, '@Images 1 through 4 define four characters respectively.' That wording does not state which image corresponds to which character."

**Emotional direction and observable performance (S1 §3.4) — the core performance teaching, verbatim:**
> Emotion words such as "tense," "warm," or "oppressive" communicate an overall direction, but they leave more room for interpretation in the performance. For more stable control of acting, add directly visible or audible cues such as eye movement, brow tension, mouth movement, breathing, gaze direction, and hand movement.
> You do not need to list every facial detail. For a single emotional transition, two to four clear cues are usually enough. Use event-triggered stages only when the emotion changes several times.

Template — Single Emotional Transition:
```
The overall emotion shifts from <starting emotion> to <ending emotion>.
After <triggering event>, <subject> first shows <immediate observable reaction>.
Then, <eyes, brows, mouth, breathing, gaze, or hand movement> gradually <changes>.
Finally, <subject> expresses <target emotion> through <restrained or explicit outward behavior>.
```
Template — Multi-Stage Emotion (this is ByteDance's **listening/reacting** structure: emotion advances on triggers the character hears or sees):
```
When <subject> hears or sees <first triggering event>, <first observable reaction>.
When <second triggering event> occurs, <change in expression, gaze, or breathing>.
After confirming <critical information>, the emotion that <subject> tries to restrain or conceal gradually becomes visible through <observable behavior>.
Finally, <subject's final action, expression, or manner of speaking>.
```
Example:
```
Applause marking the end of the performance comes from behind the stage. The young actor's fingers suddenly stop on the program, the gaze turns slowly toward the curtain, and the shoulders remain tense.
After confirming that the curtain call is over, the actor exhales softly. The shoulders gradually relax, a restrained smile appears, and the eyes slowly well with tears, but the actor never turns to leave.
```
Pre-submission checklist line: "Are abstract emotions and cinematography terms paired with directly visible or audible cues?"

**Beats / timecodes (S1 §2.2):** for 30-second clips, "divide the story into consecutive stages. Give each stage only one primary state change, and state what should be directly visible at the end of that stage." Long-Video Template:
```
[Generation Goal]
Generate a <video type>. The central subject is <subject>, and the primary event is <story summary>.

[Stage 1]
Initial state: <initial state of characters, props, and scene>.
Primary event: <one primary action or event>.
End state: <character positions, prop ownership, or visible scene state>.

[Stage 2]
Continue from the previous stage: <state that must remain unchanged>.
Primary event: <one primary action or event>.
End state: <observable state>.

[Stage 3]
Primary event: <closing event>.
End state: <final visible state>.

[Maintain Consistency]
Keep <character identity, number of characters, clothing, prop ownership, spatial direction, and audio relationships> consistent.
```
Timestamps: "For ordinary narratives, use stages by default. Use one-second precision only when you need to control a critical handoff, entrance or exit, transition, or explicit beat." Patterns: `0-3 seconds... 3-7 seconds... 7-12 seconds...` · `At 5 seconds, the camera whip-pans rapidly to the left and completes the transition.` · `Three seconds after the character presses the button, the room lights gradually turn off.`
**What over-direction breaks (S1):** "Time ranges should be consecutive and non-overlapping. They represent an event's time budget, not a precise edit point … Too little content in a range gives the model more freedom; too much can cause excessive cutting or omitted events. Do not use timestamps to demand frequencies such as 'complete three actions in one second.'" Limitations: "Timestamps allocate time to events; they are not frame-accurate edit points."

**Audio editing after generation (S1 §2.4):** "Dialogue, language, voice, background music, and sound effects can be edited separately." e.g. `Edit @Video 1. Change <Presenter>'s spoken language to natural American English while preserving the dialogue content and speaking times. Keep all other character voices, background music, ambience, and visuals from @Video 1.`

**Camera (S1 §3.5):** handheld — specify "The subject being followed and the amount of shake"; uncommon terms → "keep the term itself and translate it into a directly observable visual change." "Aperture, focal length, and shutter values can be included, but the intended visible result is usually clearer than a numeric value alone."

**Blog S2 (2026-07-31) facts:** "Seedance 2.5 systematically optimizes details such as object textures, skin and eye features, lighting, and color saturation. The model also minimizes uncontrolled occurrences in subtitles and background music." Admitted limits: "there is still room for improvement, particularly regarding the physical plausibility of complex motions and the stability of scenes involving interactions among multiple subjects." Official example T2V prompt (one-take with an interaction):
> One-take handheld gimbal tracking shot. The camera slowly pushes in through a gap in a heavy red curtain and enters a warm-toned backstage dressing room. A young female singer, with her back to the camera, is adjusting her earpiece as a staff member reminds her it's time to go on. She turns toward the camera and starts singing citypop. The camera pulls back and tracks her as she passes through the curtain into a dim backstage corridor, interacting naturally with her dancers along the way; one staff member hands her a microphone. She and the dancers then step onto the stage, and the camera arcs around to the back, gradually revealing the red-and-black stage design, LED screens, spotlights, haze, and reflective floor. The camera finally pulls out to a wide shot of the arena, showing the packed audience, light boards, glow sticks, and cheering crowd, capturing the youthful, free-spirited climax of the concert.

**Dreamina S3 (Oct 24, 2026) — 8-part order:** "format → subject → action → environment → camera → look → timing → audio and constraints". "Write observable instructions. 'She turns toward the window and pauses' gives the model something to stage; 'make it emotional and beautiful' does not. If an instruction is essential, state it once near the beginning and reinforce it in the relevant timed beat instead of repeating it everywhere." On character scenes: "Eyeline logic matters: call out what each character is looking at and how they're blocked so reactions read clearly." Negatives: "keep them short, concrete, and grouped at the end. Do not write a long generic blacklist that competes with the scene description." Audio negatives: "no background music, no dialogue, or ambience only—state the intended audio behavior instead of simply asking for 'good sound'". "When instructions conflict, simplify. One prompt should not request a locked tripod and aggressive handheld motion…" Troubleshooting: "change one control layer at a time. First fix references and identity, then shot structure, then camera, then style and audio."
Dreamina's Performance Ad example (copied as far as the page text ran):
> 15 seconds, 9:16 vertical direct-response ad, three fast but coherent beats. Keep the creator from @Image1 and the bottle from @Image2 consistent. 00–03s: handheld close-up, creator looks into camera and says, "My desk used to look like this by noon," while pointing to three empty cups. 03–10s: two match-cut demonstrations—pouring the drink over ice, then working calmly at the desk—with the bottle label always facing camera. 10–15s: clean pack shot beside the creator, gentle push-in, spoken CTA: "One bottle. No afternoon crash." Bright window light, authentic UGC texture, readable composition, beat-matched natural cuts. Preserve face, bottle shape, label colors, and hand anatomy. No extra fi[…cut in my extract]

**Host-platform note (S15, Runway, Sep 25, 2026) — conflicts with S1:** Runway says 2.5 wants "Plain labeled dialogue lines" — `Dialogue (elderly woman): "Fly safe, my child."` — "rather than Seedance 2.0's four-symbol markup system of curly braces, parentheses, angle brackets, and corner brackets." ByteDance's own 2.5 guide (S1) still teaches the four-symbol markup. See §3. Runway also: "Cover the full duration in continuous, integer-second timestamps … A gap between two timestamped blocks doesn't get filled in; it's left ungoverned rather than inferred." "Roughly 6 to 8 seconds per beat … with 3 to 4 seconds often reserved for a closing beat." Runway's Seedance 2.5 acting example (verbatim, a strong comedy-performance template — note "never mugging or winking at the camera"):
```
Summary: In a packed, strobing nightclub, two out-of-place guys in their thirties stand shoulder to shoulder clutching drinks, visibly bored — until they briefly perform enthusiasm at each other and immediately deflate again. A single locked-off two-shot comedy spot that hard-cuts to a golf club logo card. The music is really loud, they can barely hear each other over the music.
Shot 1 (0–13s): [Two-shot, medium, locked-off camera at eye height, no movement, held unbroken for the entire shot] Guy 1 and Guy 2 stand side by side, wedged into the middle of a crowded nightclub, framed centered with dancers passing in and out of the soft foreground and background. Guy 1 is a white man in his mid-thirties, receding hairline, tucked-in short-sleeve button-up, holding a bottled beer with a napkin around it. Guy 2 is a South Asian man in his mid-thirties, glasses, quarter-zip pullover, holding a tall glass of something clear with a lime wedge. Behind and around them the club is dense with movement: bodies dancing, arms up, a magenta and cyan lighting rig strobing across the ceiling, haze in the beams, a bar glowing in the deep background.
0–6s: Both men are openly, unmistakably bored. Flat faces, no smiles, shoulders slack, feet planted. Guy 1 stares blankly into the middle distance and takes a slow sip he doesn't taste. Guy 2 looks up at the lighting rig, then down at his shoes, then checks his watch. A dancer bumps Guy 1's arm; he lifts the beer clear without reacting at all. Neither of them moves to the music.
6–8s: Guy 1 snaps abruptly into performance mode — face brightening, head bobbing to the beat, shoulders loosening. He leans in close to Guy 2's ear, cups a hand beside his mouth, and shouts with big forced enthusiasm, throwing a thumbs up: "THIS IS FUN!"
8–10s: Guy 2 instantly matches the energy, grinning wide, nodding hard, adding a small shoulder shimmy, and shouts back a beat too late and a beat too loud: "YEAH... THIS IS AWESOME!"
Beat.
Guy 1: "WE SHOULD DO THIS AGAIN!"
Guy 2: "TOTALLY!"
10–13s: The performance drains out of both of them within a second of finishing the sentence. Smiles collapse, heads stop bobbing, shoulders drop, eyes go dead and drift back to the middle distance. They face forward again in total silence between them while the club roars around them. Guy 1 takes another sip he does not want. Hold on the two bored faces to the end of the shot.
Shot 2 (13–18s): [Hard cut to a clean logo card, static] A crisp graphic card on a deep green background: the Oakwood Golf Club logo centered — a simple engraved oak tree emblem above the words "OAKWOOD GOLF CLUB" in a classic serif. Total quiet after the wall of club noise, with only faint birdsong and a distant golf swing. A warm, dry male narrator says: "There are better ways to spend your time. Oakwood Golf Club."
Overall requirements: Shot 1 is one continuous locked-off take with no cuts, no camera movement, and no reframing — all the comedy comes from the two men holding position while the club moves around them, and from the sharp on/off switch between boredom and performed enthusiasm. Both men's appearance and wardrobe must remain consistent; avoid face changes. The fake enthusiasm should be committed and sincere-looking while it lasts, never mugging or winking at the camera, and the return to boredom should be fast and complete. Dialogue is in English, shouted over the music with natural American accents and clean lip sync. Loud driving club music fills Shot 1 as diegetic sound from the room, mixed over crowd noise, muffled voices, and glass clinking; the music cuts out completely on the hard cut to the logo card. No subtitles.
```
(I did not watch Runway's rendered result of this prompt.)

### 1.2 Alibaba Wan 3.0 (Model Studio guide S4, Oct 11, 2026; providers S17)

**Sound formula (Wan 3.0/2.7/2.6/2.5), verbatim:**
`Prompt = Entity + Scene + Motion + Sound description (voice/sound effect/background music)`
**`Voice = Character's lines + Emotion + Tone + Speed + Timbre + Accent`**
Example: `A man is doing a stand-up comedy routine. He says, "Study hard and make progress every day," in a relaxed tone, at a moderate speed, with a clear voice, in American English.`
`Sound effect = Source material + Action + Ambient sound` · `Background music = Background music/score + Style`

**Multi-character dialogue: four naming principles** (S4, verbatim table — the most explicit speaker-attribution rules of any official guide):

| Principle | Guideline | Correct | Incorrect |
|---|---|---|---|
| Unique labels | Character labels must be unique and consistent — no pronouns or synonyms | `[Character A: Black-suited Agent]` and `[Character B: Female Assistant]` | `[Agent] says... Then, he says...` |
| Visual anchoring | Bind dialogue to a character's unique action — describe the action first, then the speech | `The agent slams his hand on the table. [Black-suited Agent, angrily]: "Where is the truth?"` | `[Black-suited Agent]: "Where is the truth?"` (no action anchor) |
| Distinct voice labels | Assign a unique tone and emotion label to each character | `[Black-suited Agent, raspy deep voice]: "Don't move."` | `[Man] says...` (too vague) |
| Temporal linking | Use clear linking words to control sequence and rhythm | `[Agent]: "Why?" Immediately, [Assistant]: "Because it's time."` | `[Agent]: "Why?" [Assistant]: "Because it's time."` (may merge speech) |

Official "Group conversation" example (generated on Wan 2.5 Preview; note the **listening** character is given behaviour too — "eyes slightly downcast", "exhales softly"):
> **Group conversation**,warm colors, daylight from large window, soft lighting, medium shot, center composition. A vintage wood-paneled dining room features dark wooden walls and a large window revealing lush green plants outside. Sunlight streams in through the window, casting gentle side lighting across the scene. The dining table is laden with roasted ham, fresh bread, grapes, silver cutlery, and a gleaming tea pot. A Caucasian man on the left wears a dark suit with a white shirt and black vest, his expression serious and focused as he speaks deliberately, forming clear lip movements. Across from him, a Caucasian woman with short brown hair sits in a dark dress adorned with delicate floral patterns, her calm face tinged with melancholy, eyes slightly downcast in quiet contemplation. Their hands rest lightly on the table, unmoving. **The man speaks in a low tone: "We can't keep pretending everything is unchanged." The woman exhales softly, then murmurs, "But what if forgetting hurts more than remembering?"**

"Timbre" example (breath-level delivery): `…to whisper with innocent tenderness: "Don't be afraid, I'll protect you." … capturing the delicate movement of her lips as she speaks again, voice barely above a breath: "I'm here." Faint ambient sounds of a creaking house and distant crickets fill the silence,`

**Multi-shot formula (Wan 3.0/2.7/2.6):** `Prompt = Overall description + Shot number + Timestamp + Shot content` — "Shot content: … Include actions, speech, expressions, and posture." Example:
```
This story is a short play about giving up and regaining hope, told from a third-person perspective.  Shot 1 [0–3 s] A boy sits alone in a corner of a playground, looking down at a letter in his hand. He sighs softly, his eyes filled with confusion.  Shot 2 [4–6 s] Hard cut transition, fixed camera position, focusing on the boy's eyes, which are glistening with tears, showing loss and helplessness.  Shot 3 [7–10 s] Hard cut transition, the scene changes to a simple classroom. A girl with a gentle and firm gaze, dressed in plain clothes, walks over to the boy with a warm and determined smile to comfort him.
```
Single-shot: "To generate a single-shot video, write 'Generate single shot.'"
**Reference-to-video (Wan 3.0/2.7) lines rule:** "When you describe lines in the prompt—for example, 'X says: 'xxx''—the model preserves them exactly. If you do not describe lines, the model adds them freely. To suppress lines entirely, write 'No dialogue.' … To suppress background music, write 'No background music.'"
**What not to prompt (S4, verbatim rows):** "Very long or complex action sequences — A character performing a 30-second choreographed sequence. Keep actions simple and short" · "**Lip-synced dialogue to specific words — Lip sync to exact words does not work reliably**" · "Rapid scene changes within a single clip — Cuts happen between clips, not within them. One clip = one continuous shot" (this row sits awkwardly beside the same page's multi-shot formula; probably older text).
Motion: "Describes the details of the motion, including its amplitude, speed, and effect" — "Use adjectives such as 'quickly' or 'slowly' to control the speed and intensity of the motion."

**Provider guides (not Alibaba):** Runware (S17) — "quote the exact line in the prompt, name a visible speaker on camera with enough detail (age, hair, clothing) to pin who's talking, and close with 'no on-screen text' or 'no subtitles' so the model renders the line as audio rather than baking it into the frame." "Verbs beat adjectives for sound events." "Spatial cues place layers in the mix. 'Foreground clink,' 'distant chatter,' 'off-camera door closing'." "Prompt beats vs prompt density. A prompt that carefully names 5–10 shot beats reliably outperforms one that piles on 40 adjectives … Past a few hundred well-chosen words, the model's attention narrows to what's stated most concretely and repeatedly, and softer clauses drop out of the mix." "Roughly 5 to 8 seconds per beat gives the shot room to breathe." "Without a camera cue, the model defaults to gentle drift." Runware hero prompt:
> A 10-second warm interior shot in a modern home office in warm morning light. A woman in her thirties with a short blonde bob, wire-frame glasses, and a light cream sweater sits at a warm walnut desk with a small ring light off to the side, looking directly at camera with a warm confident smile. On the desk in front of her, a sleek matte-black wireless keyboard, a small ceramic pot with a succulent, and a modern silver smartphone standing upright showing a bright generic app interface. She says naturally: "Every morning I spend twenty minutes just planning the day. It's the single thing that changed how I work." Camera locked at eye level in a close mid-shot, shallow depth of field with her face in sharp focus, warm daylight softening the background where a small home office with framed prints and a shelf of books is visible. Audio: her voice clean and warm, the soft ambient tone of the room, distant birdsong through an open window. No music, no on-screen text, no subtitles.
ComfyUI Wan 3.0: up to 30 s single pass, audio on by default, up to 10 image / 5 video / 5 audio references tagged `@Image1` `@Video1` `@Audio1`; "State what each reference controls (product design, character identity, style, motion, voice)".

### 1.3 Kuaishou Kling 4.0 (S5, Nov 4, 2026) and Kling 3.0 (S6 Feb 6, 2026; S7)

**Kling 4.0 principle (S5):** "Use descriptive language and minimize abstract terms and negative instructions. … Negative prompts can increase the likelihood of errors. Only two types of negative instructions are truly necessary: **no subtitles and no background music**. The model may add these by default, so explicitly exclude them when they are not needed." Table: ❌ "Premium look" → ✅ "Side backlighting outlines the object's edges, the background is blurred, and fine matte grain is visible on the surface." · ❌ "Don't show the element's face while they're on the phone." → ✅ "The element is shown in profile while talking on the phone."
**Omni Reference prompt structure (S5):**
```
[Asset Roles]
@Image1 defines ___; preserve its ___.
@Image2 defines ___; preserve its ___.  Reference the ___ of @Video1.
[Overall Settings]
Scene and texture: ___; visual style: ___; camera tone: ___.
[Sequence of Events]
0–X s: ___ (visuals + action + emotion)
X–Y s: ___ (camera movement + additional details)
Y s–end: ___ (closing shot)
[Audio]
Dialogue/voiceover + ambient sounds + music + sound effects
```
Limits: text ≤ 8,000 tokens; 3–30 s; up to 3 voice profiles (5–30 s audio each); 15 reference assets. "Audio input currently supports voice profile references only … Background music and sound effects are generated by the model based on the visuals." "Audio-visual synchronization and Smart Storyboard are enabled by default."
**Dialogue (S5 ⑦):** "To generate speech in a specific language, write the dialogue in that language inside quotation marks." "For a more specific voice, describe the speaker's age, vocal tone, speaking speed, and emotion." Example: `The promotional character has the voice of a 15-year-old adult woman. She speaks in English with sincerity and emotional engagement: "I honestly love this Kling jacket—the cropped fit feels so confident, and it goes with everything." Start with warm appreciation, emphasizing "love" and "confident."`
**Length (S5 FAQ):** "Are longer prompts always better? No. Start with one sentence that clearly describes the element, scene, action, and emotion. Then add only the details that meaningfully affect the result, such as camera work, timing, audio, and preservation requirements. This is more effective than piling on adjectives." — yet every official showcase prompt on the same page is a 12–15-section production brief (below). Real-time speed is written into Kling's own prompts: "Epic scale, very fast pacing, real-time motion", "15s, real time", "All movements feel realistic and weighty, with natural walking speed and no slow motion", "No cuts, no jump cuts, no white flashes, no dissolves, no slow motion, no speed changes".

**Official template A — three-person, two-language dialogue with turn-taking, pauses and listening (S5, verbatim):**
```
SCENE CONTEXT EXACT 3 UNIQUE HUMAN CHARACTERS ACROSS THE VIDEO: Three people are in a bright, clean, fictional city tourist information center. Maintain consistent color tones throughout. The tourist stands on the left, the interpreter stands in the middle, and the tourism staff member stands on the right. A city map and route diagram are placed on the information desk. Background text and map labels must be blurred and unreadable. No real brands, organization names, logos, or watermarks may appear.  ACTION TIMING: 0–3 seconds: Medium shot of all three people. The Spanish female tourist looks at the interpreter in the middle, raises the map in her hand, and speaks in natural, clear, slightly slow Spanish: “¿Dónde está la estación de metro más cercana?” After she finishes speaking, pause for approximately 0.5 seconds. The interpreter turns to the tourism staff member and translates into Chinese: “她想知道最近的地铁站在哪里。”  3–7 seconds: Cut to the interpreter and the tourism staff member. The tourism staff member looks at the map (do not use a close-up of the map) and answers in natural, clear Chinese: “沿这条路直走，步行大约五分钟就能到。” After the staff member finishes speaking, pause for approximately 0.5 seconds. The interpreter confirms understanding and turns toward the tourist.  7–11 seconds: The interpreter translates the staff member's answer into natural, clear, slightly slow Spanish: “La estación de metro está a unos cinco minutos a pie. Siga recto por esta calle.” While speaking, the interpreter points to the route on the map, and the tourist studies it attentively.  11–15 seconds: Return to a medium shot of all three people. After understanding the directions, the Spanish tourist smiles, nods, and says in Spanish: “Muchas gracias.” All three maintain a natural service interaction as the scene ends.  AUDIO: - The Spanish tourist speaks only Spanish. - The Chinese tourism staff member speaks only Chinese. - The Chinese interpreter speaks Chinese first, then Spanish. - Each person has a distinct voice. - When one person is speaking, the others remain silent. No interruptions or overlapping dialogue. - All dialogue must have clear vocals, with lip movements synchronized to the corresponding language. - Spanish pronunciation must be natural and standard, without English-accented pronunciation. - Speech should be slightly slow, with natural pauses between sentences. - Retain subtle ambient sounds from a tourist information center. Do not add background music. Ambient sounds must not overpower the dialogue.  CAMERA: Begin with a medium shot of all three people to establish their relationships. When the tourist speaks, cut to a two-shot of the tourist and interpreter. When the interpreter relays the question, cut to the interpreter and staff member. During the staff member's response, include a close-up of the map route. When the interpreter translates into Spanish, return to a two-shot of the interpreter and tourist. End with a medium shot of all three people. Maintain consistent character positions, eyelines, and clothing throughout. Do not abruptly replace characters or change their spatial relationships.  STYLE: Realistic, natural, professional travel-service documentary style. Bright, clean lighting, natural facial expressions, and restrained movements. The scene should resemble an authentic interaction at an airport or city tourist information center.
```
Note the turn-taking rules inside it: "When one person is speaking, the others remain silent. No interruptions or overlapping dialogue." · "After she finishes speaking, pause for approximately 0.5 seconds." · "the interpreter points to the route on the map, and the tourist studies it attentively" (listener behaviour) · "Maintain consistent character positions, eyelines, and clothing throughout."

**Official template B — one speaker to camera, the most detailed performance direction in any official guide (S5, verbatim; contains irregular blinks, anticipatory breath, eyebrow/cheek cues tied to words, an "INNER, UNSPOKEN" thought, a human handheld operator, and a failure definition):**
```
1. SCENE CONTEXT EXACT 1 HUMAN CHARACTER — NO DUPLICATES. A woman enthusiastically presents the black Kling cropped puffer jacket she is wearing inside a minimalist fashion showroom. She maintains warm, confident eye contact with the camera while demonstrating the collar, chest logo, quilted construction, cropped silhouette, and pockets. One continuous 15-second vertical fashion shot.2. ACTIVE REFERENCES@image1 controls the woman’s exact identity, straight brown hair, blue eyes, small earrings, black Kling cropped puffer jacket, high collar, silver zipper, white chest logo, quilted panels, elastic cuffs, side pockets, loose blue jeans, black belt, showroom racks, window, and vertical composition. Preserve every detail exactly.  3. LOCATION MAP: The woman remains centered between two clothing racks. The left rack stays behind frame-left, the second rack remains in the rear-right, and the large window stays on frame-right. The camera remains directly in front of her and moves only slightly toward her left side.  4. FIRST FRAME AND SPATIAL BLOCKING: Match the reference composition. She stands in a relaxed three-quarter position with both arms resting naturally beside her body. The complete jacket, waistline, belt, and upper jeans remain visible. Her head turns toward the camera and her eyes lock naturally onto the lens.  5. FORMAT MODE: One uninterrupted 15-second vertical 9:16 shot. No cuts, fades, dissolves, speed ramps, wardrobe transformations, location changes, or duplicated poses.  6. OPTICS: 50mm equivalent lens with a 40° horizontal field of view. Medium fashion framing keeps her eyes, facial expression, collar, logo, zipper, sleeves, hem, pockets, and waistline readable. Moderate depth of field softly separates her from the clothing racks.  7. CAMERA: A human operator stands approximately two and a half meters away at chest height and performs one slow handheld clockwise arc of less than one meter. Breathing drift, small footsteps, slight roll, and delayed reframing remain visible. The camera never becomes mechanically stabilized or crops out the jacket hem.  8. ACTION TIMING 0.0–2.0s: She finds the lens, takes a light anticipatory breath, and forms a genuine welcoming smile.2.0–5.5s: While beginning her sentence, she touches the structured collar and follows the zipper downward with her fingertips, keeping her eyes on the lens.5.5–8.5s: Her voice becomes more animated as her hand pauses beside the white Kling logo and her free hand opens in a small expressive gesture.8.5–11.5s: She turns into a three-quarter side profile, slips both hands into the pockets, and looks back toward the lens with a confident smile.11.5–15.0s: She faces forward again, relaxes her shoulders, and finishes the presentation with bright eyes and a warm, satisfied expression.  9. PHYSICS The padded jacket compresses naturally beneath her fingertips and recovers after release. Quilted panels retain consistent volume. Sleeves bend and crease at the elbows, while the cropped hem shifts during her turn and settles under gravity. Hair and earrings respond with small delayed movement.  10. LIGHTING: Soft daylight from the large window on frame-right is the single motivated key source. It creates restrained highlights across her eyes, hair, black fabric, silver zipper, and cheekbones while preserving detail in the quilted panels. Ceiling track lights remain subtle background practicals.  11. AUDIO: Layered showroom ambience: quiet room tone, distant ventilation, soft jacket rustle, zipper contact, jeans movement, and restrained footsteps. In a sincere, emotionally engaged English voice, she says: “I honestly love this Kling jacket—the cropped fit feels so confident, and it goes with everything.” Begin with warm appreciation, emphasize “love” and “confident,” then finish with an audible smile. Her lips, breath, expression, and garment gestures synchronize exactly with the sentence. SFX only, no music, no score, no song, no soundtrack.  12. CHARACTER ACTING: She speaks as someone genuinely excited by how the jacket makes her feel. Her eyes stay connected to the lens with living highlights and irregular natural blinks. Her eyebrows lift slightly on “love,” her cheeks rise on “confident,” and her final smile reaches both eyes. She never looks down at the garment while speaking; her hands locate each feature naturally through touch. INNER, UNSPOKEN: “This feels completely like me.”  13. STYLE: Minimal contemporary fashion content captured by an imperfect human companion. Clearly handheld intimacy, old-photograph softness, organic film grain, restrained contrast, natural fabric texture, gentle window halation, and no digital sharpening. Color balance: 60% black and charcoal, 25% cool white showroom tones, 15% faded blue denim and natural skin.  14. QUALITY The woman’s identity, eye color, hairstyle, earrings, jacket geometry, quilted panels, collar, zipper, cuffs, pockets, jeans, and belt remain consistent. The white Kling wordmark remains correctly spelled, stable, and attached to the same chest position. Eyes, lips, hands, fingers, sleeves, and fabric folds remain anatomically coherent.  15. POSITIVE CONSTRAINTS: Exactly one woman wears exactly one black Kling jacket throughout the shot. She maintains direct lens connection while speaking and looks back toward the lens during the side pose. She speaks exactly one emotional English passage and performs one continuous garment presentation. The jacket remains fully zipped and its logo stays visible during front-facing moments. Add no second person, clothing change, subtitle, price, promotional overlay, mirror reflection, music, or runway movement. A flat, emotionless delivery, wandering eyeline, malformed wordmark, changing jacket length, extra limb, or fabric passing through her body equals a failed shot.
```

**Kling 3.0 (S6) — multi-character coreference and syntax actually shown:** "By clearly specifying dialogue for each character in your prompt, VIDEO 3.0 will automatically match each character with their corresponding lines." Official example (speaker label + parenthetical delivery + colon):
```
Home setting with a faint hum of the living room air conditioner in the background for a realistic daily vibe. Mom (softly, in a surprised tone): Wow, I didn't expect this plot at all. Dad (in a low voice, agreeing, in a calm tone): Yeah, it's totally unexpected. Never thought that would happen. Boy (in an excited tone): It's the best twist ever! Girl (nodding along, in an enthusiastic tone): I can't believe they did that!
```
Two-person shot/reverse-shot in one generation (S6, verbatim):
```
Outdoor terrace of a European villa, by a dining table with a blue and white checkered tablecloth, a young white woman in a blue and white striped short-sleeve shirt and khaki shorts, with a brown belt, sits barefoot, opposite a young white man in a white T-shirt. The camera zooms in, the woman swirls the juice in a glass, her eyes looking at the distant woods, and says "These trees will turn yellow in a month, won't they?". Close-up of the man, he lowers his head and says, "but they'll be green again next summer.". Then the woman turns her head, smiles at the man opposite, and says, "Are you always this optimistic? Or just about summer?". Then the man lifts his head, looks at the woman and says, "Only about summers with you."
```
Multi-Shot: "From classic shot-reverse-shot dialogues to advanced techniques like cross-cutting dialogue and voice-over, the model understands cinematic languages". Accent: "Simply tag the desired dialect or accent for the speech content." Voice bound to an Element: "If you choose a subject with a pre-bound voice tone, it's not recommended to set the tone again in the prompt."
**Kling lip-sync guide (S7):** "A clean script works better than a complicated structure. Keep each speaker's line close to the character name, and add delivery notes such as whispering, surprise, hesitation, or a low voice only when they matter to the scene." Tips: "Emotional Delivery: Describe visible expression and delivery …" · "Visible Face and Framing: Keep the speaking face readable when lip movement and expression matter" · "Clean References: … verify the audio reference has no overlapping voices or loud music" · "**Script Simplicity: Simpler grammar often leads to better results. Break complex sentences into shorter dialogue lines to help the model maintain a natural rhythm.**" · "For expressive dialogue, write the speaker, line, emotion, and visible reaction together."

### 1.4 MiniMax H3 / Hailuo 3.0 (S8 — official, open-weights model card on Hugging Face)

**Three fixed fields (T2VA):**
```
integrated_multimodal_description: [Shot 1] ...

overall_soundscape: ...

non_diegetic_music: ...
```
"Every detail should correspond to something visible or audible". Shots: "Do not add a timestamp to the first shot. Use sequential shot numbers for later shots, and begin each one with a strictly increasing cut time" — `[Shot 2] At 00:03.500, the camera cuts to...`. Camera = motion type + amplitude (`with small amplitude` / `with large amplitude`) + speed (`at slow speed` / `at fast speed`), "written as a natural English action within the shot, rather than stacked as separate labels".

**Speaker/dialogue syntax (S8 §4.4), verbatim:**
> Subjects who speak, sing, or produce an off-screen human voice use stable IDs such as `(S1)` and `(S2)`. When multiple already-numbered speakers speak or sing together, use a compound ID such as `(S1,S2)`. A speaker keeps the same ID across shots; characters who never vocalize receive no speaker ID.
> When a speaker first appears, provide enough information from the visual and audio context to establish a stable identity, such as character type, age, gender, whether the person is on-screen, pitch, timbre, speaking rate, or accent. Place the speaker's identifying phrase, ID, action, and delivery outside `<d>`. Inside `<d>`, include only the language tag and the actual user-provided spoken content.
```
The young woman with a quiet, breathy voice (S1) says: <d>[English] I get off at the next station.</d>
The two children (S1,S2) shout together, <d>[English] Wait for us!</d>
The man (S1) says in an off-screen voiceover: <d>[English] I still remember that road.</d> while his lips remain completely closed.
```
Cross-cut lines: `<scenetrans>`; truncated line at clip end: `<cutoff>`. ComfyUI's summary of the same rules adds: "Ellipses often hurt intelligibility. Close each line with one terminal mark" and "Multi-speaker + audio refs: Wrong-speaker assignment can happen. **Tie lines to visible events, not timecodes.** If needed, generate per-speaker audio externally and reference with the right marker" and "No negatives: `BasicGuider` runs at `cfg` 1 with no negative branch. Ban lists add unwanted concepts." `overall_soundscape` = "ambient sound, physical action sounds, and non-verbal human sounds … such as wind, rain, traffic, footsteps, fabric movement, impacts, **breathing, laughter, or panting**" (1–4 sentences). `non_diegetic_music`: "do not use abstract mood words".

Official T2VA example (verbatim):
```
integrated_multimodal_description: [Shot 1] Live-action, cinematic, a medium-wide shot frames a baker opening the shutters of a small street bakery before sunrise. The camera pushes in with small amplitude at slow speed as the middle-aged baker with a calm, slightly raspy voice (S1) places a fresh loaf on the wooden counter and says: <d>[English] First batch of the morning.</d> [Shot 2] At 00:05.000, the camera cuts to a close-up of steam rising from the sliced bread while the baker's final words carry over from the previous shot.

overall_soundscape: Wooden shutters scrape open over a quiet street as trays clink softly inside the bakery. The doorbell rings once, followed by light footsteps and the crisp sound of bread being sliced.

non_diegetic_music: A soft acoustic-guitar pattern at a moderate tempo, joined by sparse upright-bass notes and a gentle fade at the end.
```
Official two-speaker, three-shot sitcom example from the reference guide (verbatim body; note **"She closes her lips"** / **"He closes his mouth"** after each line — the explicit stop-talking cue — and the listener's reaction before the reply):
```
detailed_description:
The target video uses a realistic multi-camera sitcom style with warm indoor lighting.
[Shot 1] A medium shot establishes <Subject 1>, the coffee shop with its exposed brick wall, orange tufted sofa, patterned pillows, neon sign, and wooden coffee table. <Subject 3> (S1), the young woman with long blonde hair and a light-pink button-down shirt with rolled-up sleeves, sits on the sofa holding a chocolate-chip cookie. From the left, <Subject 4>, the young man with short wavy brown hair and a dark-grey hoodie with drawstrings, enters holding the leash of <Subject 2>, the thick-furred white Samoyed with pointed ears, a dark nose, and a curved tail. The dog lunges toward the cookie and pulls the leash taut. <Subject 3> (S1) jerks her hand back and, using the clear youthful voice timbre referenced from <Audio 1>, exclaims with light annoyance, <d>[English] Hey! Watch your dog!</d> She closes her lips and guards the cookie while <Subject 4> pulls the dog back.
[Shot 2] At 00:03.000, the shot cuts to a close-up of <Subject 4> (S2), the young man in the dark-grey hoodie from Shot 1, sitting beside <Subject 3> on the sofa and holding <Subject 2> securely in his arms. <Subject 4> (S2) says in a casual young male voice with a playful tone and an easy conversational pace, <d>[English] He just likes cookies more than me.</d> He closes his mouth into an apologetic smile and strokes the dog's thick white fur.
[Shot 3] At 00:05.000, the shot cuts to a close-up of <Subject 3> (S1), the blonde woman in the light-pink shirt from Shot 1. Her annoyance softens as she looks toward the Samoyed. <Subject 3> (S1) replies in the same clear youthful voice referenced from <Audio 1> with an amused cadence, <d>[English] Well, he has good taste at least.</d> She smiles and raises the cookie in a small toast-like gesture. A classic canned audience laugh begins immediately after the line and continues through the final frame.

overall_soundscape:
Soft indoor coffee-shop room tone continues throughout the scene.

non_diegetic_music:
N/A
```
Model card facts: dialogue "Stable support for 11 languages"; the hosted "H3-Context-IR" prompt-rewriting stage is **not** in the open-source release ("We provide an API that enables users to reproduce the behavior of the official workflow") — so local H3 runs need the prompt already written in this format. Official skill tip: "Prefer concrete visual and audio details over abstract words like 'cinematic' or 'beautiful'." "Always match the total duration of the description to the requested video length (4–15 seconds)."

### 1.5 Google Veo 3.1 and Gemini Omni (S9–S12)

**Formula (S9, Oct 16, 2025):** `[Cinematography] + [Subject] + [Action] + [Context] + [Style & Ambiance]`. Example: "Medium shot, a tired corporate worker, rubbing his temples in exhaustion, in front of a bulky 1980s computer in a cluttered office late at night. …"
**Dialogue — two official Google texts disagree:**
- S9 (blog, 2025-10-16): "Dialogue: Use quotation marks for specific speech (e.g., A woman says, "We have to leave now.")." Its ingredients-to-video dialogue example: `Using the provided images for the detective, the woman, and the office setting, create a medium shot of the detective behind his desk. He looks up at the woman and says in a weary voice, "Of all the offices in this town, you had to walk into mine."` then `…create a shot focusing on the woman. A slight, mysterious smile plays on her lips as she replies, "You were highly recommended."` (one speaker per generated shot).
- S11 (best practices, updated 2026-12-01): "**Avoid quotation marks.** To prevent the model from rendering text in the video, use a colon (`:`) after the speaker's action to denote speech and avoid using quotation marks (`"`). Not recommended: A woman says: "My name is Clara." Recommended: A woman says: My name is Clara."
- S10 (prompt guide, updated 2026-12-01) uses the colon form: "the man in the red hat says: Where is the rabbit?" and the two-speaker example:
```
"A medium shot in a dimly lit interrogation room. The seasoned detective says: Your story has holes. The nervous informant, sweating under a single bare bulb, replies: I'm telling you everything I know. The only other sounds are the slow, rhythmic ticking of a wall clock and the faint sound of rain against the window"
```
**Audio (S10):** "Clearly specify if you want audio. We recommend that you use separate sentences in your prompt to describe the audio." S9: `SFX: thunder cracks in the distance` · `Ambient noise: the quiet hum of a starship bridge`.
**Action / micro-behaviour vocabulary (S10):** "Action brings the subject to life, describes movements, interactions, and subtle expressions." "Subtle actions: a gentle breeze ruffling hair, leaves rustling, a subtle nod, fingers tapping impatiently, eyes blinking slowly". Sequenced-emotion example: "…The character's eyes, previously focused and calm, widen in a flash of alarm as a floorboard creaks off-screen. They quickly palm the chip, their head snapping up to scan the dimly lit room, their body tense and listening for any other sound". Medium shot "Commonly used for dialogue"; over-the-shoulder "common in conversations". Pacing keywords listed include "slow-motion" (as an option, i.e. it is a deliberate choice).
**Timestamp prompting (S9, verbatim):**
```
[00:00-00:02] Medium shot from behind a young female explorer with a leather satchel and messy brown hair in a ponytail, as she pushes aside a large jungle vine to reveal a hidden path.
[00:02-00:04] Reverse shot of the explorer's freckled face, her expression filled with awe as she gazes upon ancient, moss-covered ruins in the background. SFX: The rustle of dense leaves, distant exotic bird calls.
[00:04-00:06] Tracking shot following the explorer as she steps into the clearing and runs her hand over the intricate carvings on a crumbling stone wall. Emotion: Wonder and reverence.
[00:06-00:08] Wide, high-angle crane shot, revealing the lone explorer standing small in the center of the vast, forgotten temple complex, half-swallowed by the jungle. SFX: A swelling, gentle orchestral score begins to play.
```
**Over-direction (S11):** "Focus short videos on a single scene … Trying to chain multiple distinct events (A then B then C) in one prompt for a short video often leads to muddled or incomplete videos." Image-to-video: "Prompt for motion only … Re-describe the character, the background, or the lighting depicted in the image. Redundant prompts confuse the model". Negatives (S10): "Not recommended: using instructive language or words such as 'no' or 'don't' … Recommended: Describe what you don't want to see. For example, 'wall, frame'" (that is for the separate negative-prompt field).
**Voice consistency across shots (S11), verbatim method:** "give your character a name and a specific voice style … Copy and paste the entire, unchanged character description into your prompt for every new scene … use the same seed parameter." Scene 1 prompt:
```
"A medium shot, with the camera slowly dollying forward in a dimly lit, grand Parisian archive. Dust motes dance in a single beam of light from a high window. Clara, a historian in her early 30s, with observant, dark brown eyes that hold a quiet intensity. She has chin-length, black hair styled in a classic bob. She is dressed in a sophisticated, dark navy-blue wool coat, with a silk scarf patterned with subtle gold and cream designs tied around her neck. She stands before a large, ancient wooden table, carefully turning the fragile, yellowed page of a massive, leather-bound book. Her expression is one of deep concentration. In a voice that is crisp and clear, with a thoughtful, analytical tone and a standard American accent, Clara says: It has to be here"
```
(Scenes 2 and 3 repeat the description and voice sentence word for word and change only action/place/line: "…Clara says: I knew it. The path starts from here" / "…Clara says: After all these years, I've found it".)
**DeepMind Veo 3 page (S12):** "Veo 3 can generate dialogue. You can either pick a topic for characters to talk about, or give characters specific things to say." "Use specific and detailed descriptions about each character's appearance, voice, action, and dialogue." Short-form example: `Camping (Stop Motion): Camper: "I'm one with nature now!" Bear: "Nature would prefer some personal space."` (speaker-colon-quote).
**Gemini Omni (S12):** "With Veo, you need to share precise instructions to get the best results. But with Gemini Omni, you don't have to be as prescriptive with your prompt." Camera: "If you want a continuous shot, ask for 'one continuous shot' or 'oner'. Try out specific angles – like 'static', 'locked off', or 'fixed'." Camera look: "natural smartphone zoom", "film camera", "webcam style". Edits by conversation; scene extension "in 10 second intervals, up to 40 seconds total". No dialogue-specific syntax is given on the Omni page.

### 1.6 OpenAI Sora 2 (S13 — archived; app and API shutdown announced 2026-03-24)

Kept because its dialogue-block format is the one many practitioners copy into other models.
"Dialogue must be described directly in your prompt. Place it in a block below your prose description so the model clearly distinguishes visual description from spoken lines. Keep lines concise and natural, and try to limit exchanges to a handful of sentences so the timing can match your clip length. For multi-character scenes, label speakers consistently and use alternating turns; this helps the model associate each line with the correct character's gestures and expressions." "a 4-second shot will usually accommodate one or two short exchanges, while an 8-second clip can support a few more. Long, complex speeches are unlikely to sync well and may break pacing." "If your shot is silent, you can still suggest pacing with one small sound, such as 'distant traffic hiss' or 'a crisp snap.'"
```
A cramped, windowless room with walls the color of old ash. A single bare bulb dangles from the ceiling, its light pooling onto the scarred metal table at the center. Two chairs face each other across it. On one side sits the Detective, trench coat draped across the back of his chair, eyes sharp and unblinking. Across from him, the Suspect slouches, cigarette smoke curling lazily toward the ceiling. The silence presses in, broken only by the faint hum of the overhead light.

Dialogue:
- Detective: "You're lying. I can hear it in your silence."
- Suspect: "Or maybe I'm just tired of talking."
- Detective: "Either way, you'll talk before the night's over."
```
**Action verbs vs adjectives (S13):** "Instead of 'moves quickly,' specify 'jogs three steps and stops at the curb.' Verbs and nouns that point to visible results will always give you a clearer, more consistent output." "Movement is often the hardest part to get right, so keep it simple. Each shot should have one clear camera move and one clear subject action. Actions work best when described in beats or counts – small steps, gestures, or pauses". Weak `Actor walks across the room.` → Strong `Actor takes four steps to the window, pauses, and pulls the curtain in the final second.`
**Length:** "Shorter prompts give the model more creative freedom … Longer, more detailed prompts restrict the model's creativity. It will try to follow your guidance, but might not always do so reliably." "The model generally follows instructions more reliably in shorter clips … you may see better results by stitching together two 4 second clips". Ultra-detailed production example includes a shot list with timing and purpose: `2.40–4.00 — "Turn and Pause" (50 mm, slow arc in) … traveler turns slightly toward camera … Eyes flick up toward something unseen. Purpose: create human focal moment with minimal motion.` and "Camera Notes (Why It Reads): Keep eyeline low and close to lens axis for intimacy. … Preserve subtle handheld imperfection for realism." Sound: "Diegetic only: faint rail screech, train brakes hiss, distant announcement muffled (-20 LUFS), low ambient hum. Footsteps and paper rustle; no score or added foley."
Descriptive Prompt Template (verbatim):
```
[Prose scene description in plain language. Describe characters, costumes, scenery, weather and other details. Be as descriptive to generate a video that matches your vision.]

Cinematography:
Camera shot: [framing and angle, e.g. wide establishing shot, eye level]
Mood: [overall tone, e.g. cinematic and tense, playful and suspenseful, luxurious anticipation]

Actions:
- [Action 1: a clear, specific beat or gesture]
- [Action 2: another distinct beat within the clip]
- [Action 3: another action or dialogue line]

Dialogue:
[If the shot has dialogue, add short natural lines here or as part of the actions list. Keep them brief so they match the clip length.]
```
Example 2 (dialogue lines with parenthetical delivery inside the action list): `- Woman (laughing): "See? Even the city dances with us tonight."` · `- Man (smiling): "Only because you lead."`

### 1.7 Runway Gen-4.5, Aleph 2.0, Act-Two (S14)

Gen-4.5 spec table (Help Center): Text/Image to Video, 2–10 s, 720p, 24/25 fps — **no audio or dialogue appears anywhere in its spec or guide**; Runway's own route to dialogue is Act-Two (record a real performance, transfer it) — "Creating Multi-Character Dialogues with Act-Two": record each character's lines ("Solo recording: Record the first character's dialogue, then play it back while recording the second character. This helps with pacing and creates natural conversation flow"), generate a 10 s ambient base clip with both characters, crop to one character at a time in Act-Two with that actor's driving performance, composite in an editor. "Note that Aleph isn't a lip-sync model".
Prompting rules: "Extremely complex, multi-paragraph prompts reduce the room for creative freedom a model has … This over-specification can paradoxically lead to unexpected or unnatural results, as the model struggles to honor every detail simultaneously." "Use positive phrasing … `❌ not blurry` `✅ sharp focus, high detail`". "Avoid conflicting instructions." Structure: `[Camera] shot of [a subject/object] [action] in [environment]. [Supporting component descriptions]` (T2V) and `The camera [motion description] as the subject [action]. [Additional descriptions]` (I2V). Sequential prompting: `X occurs, then Y occurs. Finally, Z occurs.` or `[00:01] X occurs. [00:03] Y occurs. [00:04] Z occurs.` Realism vocabulary in Runway's own Gen-4.5 example: "Handheld documentary film style. Natural camera shake. Raw indie film aesthetic. Natural lighting. Unpolished, authentic look. Low budget realism. Observational feel." Unwanted cuts: "consider adding a prompt component like `Continuous, seamless shot`" and increase duration. Minimal motion: "`The locked-off camera remains perfectly still.`" "`Minimal subject motion only.`" Aleph 2.0: prompt = action verb + description, e.g. `Change the outfit and bag to soft yellow`; "keep everything else exactly the same".

### 1.8 Luma Ray 3.2 (S16)

Ray 3.2 "is not a text-to-video model. It is not an image-to-video animator. … Ray 3.2 starts with a source video and returns a re-imagined version of that same clip". Luma's answer to human performance is therefore **film it, then transform it**: "Preserve the performance: Enhanced Performance Tracking and Expressive Facial Performance … tracking the full expressive state for up to eight faces simultaneously, frame by frame" (news, June 9, 2026). Controls: "**Faces** locks facial identity and expression … Turn Faces on when the performance lives in the face, such as dialogue, reactions, close-ups, or emotional scenes." "For a dialogue close-up with a style change, use Faces on, Bodies on, and Blocking." No native audio is described in either Luma page. Prompt rules: "Your prompt should describe the target end state. Do not write commands. Do not describe the transformation process." "Avoid temporal language like 'throughout,' 'as it moves,' 'over time,' 'when,' 'then,' or 'gradually.'" "Avoid negation." "Avoid long mood essays." Preservation cue: `Preserve all other elements including subject identity, pose, and lighting.` "Carefully written production prompt: Enhance off."

---

## 2. Practitioner guides — performance direction, with before/after where one exists

Evidence legend: **SHOWN-WATCHED** = result visible and I read frames myself · **SHOWN-NOT-WATCHED** = result exists but I did not look · **CLAIM ONLY** = no result shown.

### P1 — Reddit u/Fun_Walk_4965, "Seedance 2.5 prompt guide from 8 controlled tests" — **SHOWN-WATCHED**
- Where: https://www.reddit.com/r/Seedance_AI/comments/1xu1tpt/ (posted "21d ago" ≈ 2026-11-12; read 2026-12-03). Video https://v.redd.it/qlu2kxovk31i1 → `A/vids/reddit-seedance25-8tests.mp4` (45.4 s); frames `A/frames/reddit8/frames/reddit-seedance25-8tests-all/sheet01–05.jpg`. Note: r/Seedance_AI is promoted by Atlas Cloud (its AutoModerator advertises the API); the poster links Atlas Cloud — treat as possibly vendor-adjacent.
- Setup (verbatim): "Base: sun breaking through after rain, a café with a striped awning and flower boxes, a woman with a yellow umbrella turns to camera. All 8 clips are 5s, 16:9, draft mode (480p …)." One change per clip: A Static camera (base) · B Slow push-in · C Orbit · D One-line prompt · E Action beats · F Dialogue line · G Bicycle bell cue · H Long structured prompt.
- Author's results: "A: Holds still, the turn happens in the second half" · "D: Different café, different outfit, plus a rainbow" · "E: Tilt, glance, turn, smile; never lowered the umbrella" · "F: Spoken word for word at about 2.8s" · "H: Most controlled frame, hair exactly as written". Talking-shot method: `as she turns she says, in a warm surprised voice, "Oh. You actually came."` "Speech to text matched it word for word." "H used CAMERA / LOOK / SCENE / SUBJECT / ACTION / SOUND blocks". "With only 'she turns around', the turn took the back half of the clip. Listing beats in order made E start moving within the first second". Final template: "camera line, one setting sentence with concrete nouns, three ordered beats, dialogue in quotes, one visible sound."
- What I saw in the frames: the opening grid shows all 8 labelled clips. **A (00:05–00:09)**: the woman stays back-to-camera until 00:08, turns at 00:08–00:09 — confirms "turn in the second half". **D (00:20–00:24)**: a different, plainer café, she wears a white sweater and brown skirt instead of the trench coat, and a rainbow appears at 00:22–00:24 — confirms. **E (00:25–00:29)**: she turns by ~00:27–00:28 (≈2–3 s in, earlier than A), umbrella stays up — mostly confirms (I would not say "within the first second" from 1-fps frames). **F (00:30–00:34)**: she turns and at 00:32 her mouth is open in an "Oh" with raised brows, then a small smile — consistent with the line; I did not run speech-to-text on the audio. **G (00:35–00:39)**: a cyclist rides through behind her at 00:36. The face in F differs from the other clips (identity drift between generations).
- The "prompts in the comments" were not visible to me (comment absent/deleted).

### P2 — Artificially Absurd Labs (YouTube), "How I FIXED VEO 3 Multi-Character Dialogue Errors" — **SHOWN-WATCHED** (before and after)
- Where: https://www.youtube.com/watch?v=VYH-zwR8iQU (≈1 year old per YouTube listing; Flow project dated "Jul 12" on screen). Transcript `A/subs/VYH-zwR8iQU.txt`; sections downloaded `A/vids/veo3jumble-40.mkv` (≈0:35–1:20), `veo3jumble-215.mkv` (≈3:35–4:35), `veo3jumble-505.mkv` (not read); frames `A/frames/veo3jumble-40/…`, `A/frames/veo3jumble-215/…`, sharp frames `A/frames/veo3jumble-before.png`, `A/frames/veo3jumble-after-subtitle.png`.
- Model on screen: Google Flow, "Veo 3 - Fast", Text to Video.
- Before (0:47–1:10): one prompt with both characters (professor + "Alfred the gorilla") in one shot. Creator: "both the gorilla and the other character … repeated the same line or even jumbled up the lines … I tried the same prompt probably three times and it just wasn't working." Frames: a two-shot, prompt beginning "bright, modern college classroom during an exam. Desks are spaced out, students are seated with papers and pencils. The atmosphere is quiet but…"; in the sharp frame both the professor's and the gorilla's mouths are open at the same moment. Who spoke which line I took from the transcript, not from listening.
- Change: "split both characters lines into separate scenes" — one speaker per generation, with a written pause inside each prompt ("the first part of the dialogue and the 1 second pause, then we have the second part"; gorilla prompt: line, "then there's a two second delay and then the students start laughing and he dips his head"), then intercut in CapCut, trimming the pauses.
- After (frames 3:47–3:58): two separate single-character generations — gorilla alone at a desk (prompt visible: "modern college classroom. Alfred is seated at a desk among other students, holding a pencil and test paper. Characters: Alfred: A large, 450-pound…"), professor alone at the whiteboard (prompt: "bright, modern college classroom during an exam. The atmosphere is quiet but tense — exam day vibes. The professor stands at the front of the class…"). **Also visible: Veo burned a garbled subtitle into the professor clip — "No excuass for loing la to"** (the creator then zoomed the frame to crop it out). This is exactly the artefact Google's 2026-12-01 best-practice page tells you to avoid by using a colon instead of quotation marks (S11) — I could not see whether this creator's prompt used quotes.
- Result as I saw it: after = clean one-face-per-shot dialogue, but at the price of shot/reverse-shot editing and a subtitle crop. Quality is low-budget (creator's own words "it worked out pretty well"); the method, not the craft, is the lesson.

### P3 — PixVerse (official channel of a host platform), "How to Prompt Micro-Expressions in AI Video | Seedance 2.5 + PixVerse Canvas" — **SHOWN-WATCHED (result only; no "before")**
- Where: https://www.youtube.com/watch?v=jqOLFmQxlQM (uploaded 2026-08-18; 0:21). `A/vids/pixverse-microexpr.webm`; frames `A/frames/pixverse/frames/pixverse-microexpr-all/sheet01–03.jpg`. Canvas with the prompts: https://app.pixverse.ai/canvas/project/view/418056822058775 (did not render for my readers — prompt text not read).
- Method as written in the description (verbatim): "1) Lock couple refs + reverse close-ups with matched eyelines 2) Tell the model: no big blocking — emotion from breath, facial micro-moves, weight shifts 3) Dialogue rules: natural English, interruptions, takeovers, mid-line tone changes 4) Performance beats from the original prompt: don't cry in the first 3s; hold; break on "I know!"; land soft on "But you weren't with me." 5) Camera: 85mm shallow DOF, full cross-cutting, no handheld shake".
- What I saw: alternating close-ups of a woman and a man, both looking just off-lens (matched eyelines). Her eyes are dry at 0:00–0:03, wet from ~0:07, tears on the cheek from ~0:10; the man's shot at 0:04 plays **while her line is still running** (subtitle "Don't stand there and act like I'm crazy" over his face): eyes closed, exhale — a listening reaction, which is the "takeover" the description promises. The "break on I know!" is visible at 0:14–0:15 (mouth wide, shouting), and the soft landing at 0:17–0:18 (lips pressed, quivering). Subtitles are burned in (editor or model — not determinable). Weakness I noted: his head/shoulder framing barely changes, i.e. little body; the performance is carried by face only.
- No prompt-off version is shown, so this proves the result, not the delta.

### P4 — Flick (flick.art): "Seedance Performance Guide" doc + YouTube "Your AI Characters Can't Act. Here's How to Direct Them." — **CLAIM ONLY for the delta** (guide clips and film not watched)
- Doc: https://flick.art/docs/seedance-prompts (read in full 2026-12-03; undated). Video: https://www.youtube.com/watch?v=yVLWnFi5K7Y (7:01, "2w ago"); transcript `A/subs/yVLWnFi5K7Y.txt` — read the transcript only.
- Core rule (verbatim): "Write performance as **visible or audible actions in the order they happen**." Instead of "she is sad / he looks suspicious / the delivery feels emotional" write "her eyes stop moving for one beat · his jaw tightens slightly · she takes one small inhale before speaking · the voice is low, breathy, and restrained · after hearing the line, she does not answer immediately". "One short shot = one primary performance beat". Sequencing words: "first · then · after · only after · before · throughout · while maintaining". Two layers: `Character: She slowly turns her head toward the sound.` / `Camera: Locked medium shot. The camera does not move.` Voice broken into **Volume · Pace · Pause · Breath · Emphasis · Delivery**, example:
```
He says, "Who saw him leave?"
Low, direct, and controlled.
Natural conversational pace.
A brief pause before "leave," with slight emphasis on the final word.
He does not raise his voice.
```
- Tutorial method (Seedance 2.5, 30 s, four shots, hard cuts): find the character's want ("she sings to keep herself present … She's trying to get through the next small phrase. That gives me something more useful than she's traumatized"), then translate to physical behaviour "in the order it happens" ("Her breath is short and uneven, so she can only manage a few words before she needs to stop … Sometimes she swallows before trying again … Her fingers can tremble against the family pendant … we don't need a big gesture"); a voice sample made in ElevenLabs as `@Audio` reference "doesn't need to contain the scene's actual lines"; review checklist: "are emotions expressed through visible actions and audible delivery? … do the reactions have clear triggers and do they happen in the intended order? … do the intensity, duration, and pauses fit the scene? … does each reference have a clear role". On a miss: "name that specific problem in the next direction, not simply make it sadder."

### P5 — @tarumainfo on X, "Auteur Script" notes from 8 months of Seedance 2.x testing — **CLAIM ONLY**
- https://x.com/i/status/2127202782948250037 (2026-11-30, 67 likes; read via opencli).
- Performance-relevant points (verbatim): "Acting is reacting. If someone cries while slapping—or one acts and the other reacts in the same moment—keep both in ONE [ACT]. Splitting with -> or a new line makes the model play them sequentially." · "[CAM] -> [ACT] -> {dialogue} -> Only direct what the active camera frame can actually see (no hand acting in a tight face close-up), and keep performance concrete instead of abstract." · "Write 'Speaker says in English {line}' instead of just 'says {line}'" · "Break long speeches up with [ACT] beats, use punctuation (... or —) for timing, and avoid ending a line on dialogue without a reaction or sound after it." · "Random music usually sneaks in when there's no audio anchor (and 'no music' doesn't really fix it). Lock concrete room tone in Audio:" · "Models tend to space lines evenly across a clip (10 lines in 10s ≈ ~1s per shot) … watch spoken words (~2–2.5 words/sec) so dialogue doesn't rush." · "re-typing static MS on line 2 triggers accidental cuts".

### P6 — invideo FAQ "How do you prompt AI video models to generate realistic walking and physical action scenes?" — **CLAIM ONLY**
- https://invideo.io/faq/how-do-you-prompt-ai-video-models-to-generate-realistic/ (Last updated August 1, 2026).
- Contrarian claim (verbatim): "**Skip timestamps and second-by-second acting cues.** Scripting the action beat-by-beat produces robotic, stilted performance, and timestamped dialogue makes Seedance 2.0 hallucinate filler lines to pad dead time. Give the action, the line, and the scene context, and let the model set its own pacing." Also: "rushed durations produce rushed, unnatural movement. If the motion comes back slightly too slow, speed it up in post"; "one documented episode averaged 3 generations per usable shot, and 17 of its final shots — over 40% — were Frankenstein shots stitched from the best seconds of two or more generations." "Acting a shot out on your phone and uploading the footage as reference works the same way for camera setups prompting can't reach."

### P7 — smaller items (all **CLAIM ONLY**)
- **JOEY** (YouTube, https://www.youtube.com/watch?v=5dWgZDka3Ww, 18:16, ~298k views, "3mo ago"; video Higgsfield-sponsored — sponsor part ignored; transcript `A/subs/5dWgZDka3Ww.txt` read). Method points: start every shot already in motion ("I never want a scene to start and end with a character starting and doing something"); style line "8K photorealism real organic film grain … It's not a 3D render, it's not a game engine, it's not a game cutscene aesthetic"; using a single start-frame image "we end up getting a little bit more plastic" so he anchors identity with element references instead; for stray music "test putting at the very top of your prompt no music whatsoever".
- **ClipSpeed** guide (https://www.clipspeed.ai/blog/ai-video-prompt-guide.html, Oct 8, 2026, by Kyle White): before/after **prompt rewrites with no shown outputs**. UGC Before: `Beautiful young woman talking about how much she loves her new travel mug, cinematic lighting, ultra realistic, 4K, trending on TikTok` → After: `Selfie-style medium close-up, phone held at arm's length by the subject, eye level, slight natural hand shake, phone front-camera look. A woman in her early 30s, hair in a loose claw clip, faded green sweatshirt, sits in the driver's seat of a parked car. She holds a matte white travel mug up to the lens, flips the lid open with her thumb, then presses it shut until it clicks. Midday daylight through the windshield, slightly overexposed on the left side of her face; the back seat is soft and out of focus. Casual pace; she looks back at the lens for the last second. Sound: muffled traffic outside, the lid clicking shut. She says, casually: "Flip, click. That's the whole lid."` — "'Beautiful' and 'ultra realistic' pull toward a textureless face". "Dialogue: one short line in quotes, with how it's said. Longer speech gives lip-sync more room to drift." "Listen to every spoken line before posting; models can swap or invent words."
- **r/VEO3 "How to prompt for acting?"** (https://www.reddit.com/r/VEO3/comments/1rm9mxg/): asker: "When I use prompts like 'natural acting' or 'colloquial tone,' the characters start stuttering, hesitating, and mixing up words. If I switch to 'dramatic acting,' the performance becomes overly exaggerated". Replies: "Veo over acts so prompting subtlety can help" (words "calm and subtle"); "even with a perfect prompt the acting is still going to be a hit&miss". — i.e. generic style words produce disfluency or overacting; concrete behaviour is the fix the official guides teach.

Searched but not used for lack of time: "Did Kling 3.0 Omni Finally Solve AI Dialogue? Real-World Stress Test" (AI for Real Life, 22:19), "How to Lip Sync with Kling 3.0: Multi-Character Dialogue" (https://www.youtube.com/watch?v=TtBcdVMUWyU), LTX "Control Precise Emotions with Prompts", Reddit "the trick to killing the AI look was telling…" (r/Seedance_AI 1ukf0as, saved to scratch but not analysed).

---

## 3. What the guides agree on / disagree on

**Agree (makers and practitioners alike):**
1. **Behaviour, not adjectives.** ByteDance ("add directly visible or audible cues such as eye movement, brow tension, mouth movement, breathing, gaze direction, and hand movement … two to four clear cues are usually enough"), Kling 4.0 ("minimize abstract terms"), OpenAI ("Verbs and nouns that point to visible results"), Runway ("Avoid ambiguous or conceptual language"), MiniMax ("Prefer concrete visual and audio details over abstract words"), Flick, ClipSpeed. Abstract "natural acting" produces disfluency or overacting (r/VEO3).
2. **Order the action; tie reactions to triggers.** ByteDance multi-stage emotion ("When <subject> hears or sees …"), Flick ("first / then / after / only after"), Sora ("beats or counts – small steps, gestures, or pauses"), Google ("eyes … widen … as a floorboard creaks off-screen").
3. **Name the speaker, keep the line next to the name, give each voice its own descriptor.** Wan's four principles, Kling 3.0 `Mom (softly, in a surprised tone):`, Sora `- Detective: "…"`, MiniMax `(S1)` + voice identity on first appearance, Veo "Clara … In a voice that is crisp and clear … Clara says:".
4. **Short lines; speech must fit the clip.** Sora (4 s ≈ one or two exchanges), Kling ("Break complex sentences into shorter dialogue lines"), ClipSpeed, tarumainfo (~2–2.5 words/s). Wan admits lip sync "to exact words does not work reliably".
5. **Explicit turn-taking and silence.** Kling 4.0 "When one person is speaking, the others remain silent. No interruptions or overlapping dialogue" + "pause for approximately 0.5 seconds"; Wan "Immediately, [Assistant]: …"; MiniMax "She closes her lips" after the line.
6. **Audio as named layers** (dialogue / ambience / SFX / music), with real room tone; and say when music or subtitles are not wanted (Kling: those two are the only negatives worth writing).
7. **Timestamps are budgets, not edit points** (ByteDance, Runway-on-Seedance, Flick, Kling keyframes).
8. **Real-time speed is written in, slow motion only when wanted** (Kling: "real time", "no slow motion", "natural walking speed"; Google lists slow-motion as a deliberate pacing choice).

**Disagree / conflict — name it, then test:**
1. **Quotation marks for dialogue (Google vs Google).** Veo 3.1 blog (2025-10-16) and DeepMind's page use quotes; Google's best-practice page (updated 2026-12-01) says use a colon and *no* quotes "to prevent the model from rendering text in the video". P2 frames show Veo 3 Fast burning a garbled subtitle into a dialogue clip. Kling, Wan, Sora, Seedance-on-Runway all use quotes (and fight subtitles with an explicit "No subtitles"); Runware adds "no on-screen text, no subtitles".
2. **Seedance 2.5 dialogue markup.** ByteDance's own 2.5 guide: `{line}` (+ `()` music, `<>` SFX, `【】` subtitles). Runway (host, 2026-09-25): 2.5 wants "plain labeled dialogue lines", the four-symbol markup is "Seedance 2.0's". Practitioners use `{}` (tarumainfo) and plain quotes (P1) — both reported working.
3. **How much to write.** Kling 4.0 FAQ ("Are longer prompts always better? No"), Runway ("over-specification can paradoxically lead to unexpected or unnatural results"), Sora ("Longer … might not always do so reliably"), Gemini Omni ("you don't have to be as prescriptive"), Runware ("Past a few hundred well-chosen words, the model's attention narrows") — **versus** Kling's own showcase prompts of 12–15 sections and P1's finding that the long structured prompt (H) gave "the most controlled frame". The reconciliation the sources themselves suggest: length is fine when it is structured beats and concrete nouns; what breaks is adjective piles, conflicting instructions, and too many events per time window (ByteDance: "too much can cause excessive cutting or omitted events").
4. **Beat-by-beat acting cues.** Official guides and Flick/P1 recommend ordered beats; invideo claims second-by-second acting cues make performance "robotic, stilted" and that timestamped dialogue makes Seedance 2.0 "hallucinate filler lines". No shown evidence either way on the acting point; P1 shows beats made the action start earlier but skipped one of four beats.
5. **Negatives.** Kling: only "no subtitles / no background music"; MiniMax: none at all (cfg 1, "Ban lists add unwanted concepts"); Veo/Runway/Luma: positive phrasing; Dreamina: short, concrete, grouped at the end; tarumainfo: "'no music' doesn't really fix it" — anchor room tone instead.
6. **Timecodes for speakers.** MiniMax (via ComfyUI): "Tie lines to visible events, not timecodes" because wrong-speaker assignment can happen; Kling 4.0's official three-person example ties every line to a time window *and* to a visible action.
7. **Multi-speaker in one generation vs one speaker per generation.** Kling 3.0/4.0, Wan, MiniMax, Sora present multi-speaker in one pass as supported; Google's own Veo 3.1 dialogue workflow generates one speaker per shot (ingredients-to-video), and P2 (Veo 3 Fast) shows the split fixing mixed-up lines; Runway's only dialogue route is per-character Act-Two compositing; ByteDance admits "stability of scenes involving interactions among multiple subjects" is still weak.
8. **Where the performance comes from.** Text-only direction (most guides) vs a real filmed performance transferred (Luma Ray 3.2 "Faces on" for dialogue; Runway Act-Two; invideo "acting a shot out on your phone and uploading the footage as reference").

---

## 4. Tools — used, failed, not tried

- Used: WebSearch; the reading chain `fetch.py` (all official pages); `curl` raw from Hugging Face; `gh api` (MiniMax skills repo); opencli YouTube / Twitter / Reddit; `hidden.py` (Reddit post full text); `yt-dlp` (subtitles, sections, HLS of v.redd.it); `watchall.sh` contact sheets; `ffmpeg` sharp frames.
- Failed: ByteDance Lark doc body (served TOC only; body taken from Higgsfield's verbatim copy, headings verified); Luma "ray-3-2-prompting-outputs-and-controls", "seedance-2-5-prompting-guide", "minimax-h3-prompting-guide" URLs → 404 (content found inside the ray-3-2-video-to-video article); Luma Freshdesk Ray3 article → 404; Artlist emotion-tips URL returned only the blog index; PixVerse Canvas (JS app) — prompts not readable; Reddit JSON via curl (blocked) and `yt-dlp` on the Reddit post (needs log-in) → solved via `hidden.py` and the v.redd.it HLS playlist; first subtitle request for yVLWnFi5K7Y hit HTTP 429, the `en-orig` track downloaded; `yt-dlp` warned "n challenge solving failed" but delivered 720p sections; `watch.sh` in background was blocked by the cost gate (used section downloads instead).
- Not tried: Kling 2.6 native-audio guide (3.0 and 4.0 supersede it), Wan 2.5/2.6 standalone audio guides (covered by S4's formula table), the Kling 3.0 Omni dialogue stress-test video and the Kling 3.0 lip-sync tutorial, LTX emotion video, audio speech-to-text check of P1 clip F.
