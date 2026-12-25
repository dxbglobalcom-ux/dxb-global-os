# Gece uc timing review

The CEO asked whether the first mock-up took 28 minutes and how this relates to office expertise. Review only. No production, new rule or change of ownership.

Local evidence under ~/Videos/dxb-motion/dxb-gece-uc-20s on 25 December (Berlin).
- stat -c '%w %y %n' on previs/man.py and the delivered 02 - Maket.mp4 gave 19:15:45 creation and 19:43:25 final write. This brackets about 28 minutes, not exact labour or GPU time. ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration found 1280x720, 768 frames, 32 seconds.
- find on each previs directory with -name '*.png' -printf '%TT\n' and sort gave t 19 frames, f 646 (19:28:17 to 19:34:07), g 698 (19:37:08 to 19:41:50). The latter spans 282 seconds between frame writes. Final pass through file completion spans 377 seconds. Session 8ae0658a at 18:37:04 UTC records retiming to the chosen reading. Work overlapped. No comparable benchmark or proven time saving.
- plan.py, work/look.jpg, previs/scene.py and previs/set_tower.py show literal narration, parcels, and a shallow extruded mark set to 24 across a 34-unit facade. Timing and visual review only. No listening verdict.

[Studio mandate](../../../board/rows/B43.md) and [foundation §4.1](../../jobs/20261117-temel/PLAN.md) distinguish ownership from tested professional capability. Second mock-up remains with its existing owner.

## Astra comparison, commissioned separately after the review

The CEO requested two narrated mock-ups, both produced by Astra. The lead wrote A (Yarın ilk iş), an independent Astra wrote B (Kaldığımız yer), then the CEO questioned the redundant ending of B and asked to see both. Omit the line about starting further ahead in the morning. The separate Claude Code film is outside this delivery. No new rule, release or final filming.

One physical camera path follows a lamp from the drawing through a configurator and film shoot to three storefronts. The separate bedroom has no tower in sight. The two cuts compare narration and timing on shared visuals. Blender EEVEE reused a local rig and original house assets. The existing Three.js shelf is installed, no engine comparison was run. Background reading was limited to written accounts of [one project shown through different tools](https://www.oneclub.org/awards/theoneshow/-award/36845/the-underdogs/) and [emotional framing and the delayed line](https://www.appliedartsmag.com/winners/lamp-recycled-w810?year=2019). No external footage or sound was used.

Local paths under ~/Videos/dxb-motion/astra-gece/. Preview review: cast-check.jpg confirms the skyline crop. Comparing preview.jpg and preview2.jpg caught and fixed the flattened lamp and last screen clipping. The first voice service was stopped when a concurrent GPU job appeared. Voice production resumed after the card cleared. Listening to voice/a-1263.wav and voice/b-1347.wav in full and voice/brand-1357.wav identified the better connected brand reading for B.

Final checks on A.mp4 and B.mp4. ffprobe -show_entries stream=codec_name,width,height,nb_frames,duration,sample_rate,channels,avg_frame_rate reported 1280×720 H.264, 24 fps, 768 frames, stereo AAC 48 kHz, both tracks 32.000 s each. Full ffmpeg -xerror decode with blackdetect, freezedetect and ebur128 returned 768 frames each, no black interval, A −16.0 and B −16.4 LUFS, both peaks −1.7 dBFS. The only sustained holds were intentional night and morning cast stills at 22.92–29.08 s and 23.67–29.08 s respectively. Office figures are placeholders. The lead listened to both final soundtracks in full in overlapping segments and inspected one frame per second plus transition sheets, not continuous playback. Desktop/DxB Global - Astra copies matched with cmp and sha256sum (A 894cf87c86c9, B 2c485882b366). Pending his viewing.
