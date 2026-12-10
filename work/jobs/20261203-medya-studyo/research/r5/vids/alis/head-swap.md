# Head Swap LoRA

[`minimax_h3_head_swap_v1.0_r32.safetensors`](../loras/minimax_h3_head_swap_v1.0_r32.safetensors)
is an experimental aligned-video head-replacement LoRA for MiniMax H3 `ref2va`.

**Trigger:** `head_swap:`

## Responsible use disclaimer

This LoRA is provided for research and creative use. You are solely responsible for how you use
it and for ensuring that you have the necessary consent and rights. The author is not responsible
for any deepfake or other content created with this LoRA. Do not use it for impersonation, fraud,
harassment, deception, or any unlawful or harmful purpose.

## Inputs

Both conditioning paths are required and have different roles:

- **Reference face image → native Ref Image channel:** send one clear image of the replacement
  face through H3's native image-reference path. It is `<Picture 1>` and defines `<Subject 1>`.
- **Complete base video → Add Guide:** send the original video through `MiniMaxH3AddGuide` at
  `frame_idx = 0`. It is the required aligned guide and is referred to as `<Video 1>`.

Do not send the base video through the native video-reference channel. Its correct input is
`Add Guide`; only the face image uses the native reference path.

- Match output aspect ratio, resolution and frame count to the source video.
- Start with LoRA strength `1.0`.

## Workflow

[`workflows/minimax_h3_head_swap_workflow.json`](../workflows/minimax_h3_head_swap_workflow.json)

The included workflow wires the face image into H3's native reference-image path and the complete
base video into `MiniMaxH3AddGuide`.

The intended edit is to replace only the complete head while preserving the source body,
clothing, pose, performance, timing, camera movement, lighting, background and composition.

## Prompt template

Use the complete structured format below. The `Facial details of <Subject 1>` line must be
generated from the actual reference image; do not reuse the example description for a different
person. An automatic vision prompter can extract this section from `<Picture 1>`.

```text
head_swap:

subject_definitions:

<Subject 1> is the reference head identity from <Picture 1>, including the complete head, facial identity, facial structure, head shape, hairstyle, hairline, skin appearance, proportions, and all distinctive visual features.

Facial details of <Subject 1>:
Male, oval face shape, average-sized head with strong jawline, light brown skin, dark eyes, grayish-white tousled hair, long full beard, no jewelry or glasses

<Subject 2> is the original person in <Video 1>, whose body, neck, clothing, pose, physical proportions below the head, actions, motion, timing, and interaction with the environment must remain unchanged.

<Video 1> is the source video for the target video edit, providing the original body performance, motion, camera movement, framing, timing, lighting, environment, scene composition, and temporal structure.

summary:

[video editing + reference generation]

The target video is an edited version of <Video 1>. Replace only the entire head of <Subject 2> with the reference head identity defined by <Subject 1> from <Picture 1>. Preserve the source video's body, clothing, performance, motion, camera behavior, environment, lighting, timing, and composition.

retention_analysis:

<Subject 1> (appears throughout the target video): attribute_transfer - the complete head identity from <Picture 1>, including facial identity, facial structure, hairstyle, head shape, proportions, skin appearance, and distinctive features, is transferred consistently onto the body of <Subject 2>.

<Subject 2> (appears throughout the target video): partially_preserved - the original body, neck position, clothing, pose, motion, gestures, actions, and physical performance are preserved, while only the original head is replaced.

<Video 1> (entire target timeline): partially_preserved - the original video timing, body motion, camera movement, framing, lighting, background, environment, scene composition, and temporal structure are preserved; only the subject's head appearance is modified.

detailed_description:

Preserve <Video 1> as the complete temporal and compositional foundation of the target video. <Subject 2> retains the exact original body, clothing, pose, body proportions, movement, gestures, actions, speed, timing, and interaction with the environment.

Replace only the entire original head of <Subject 2> with <Subject 1>, the reference head identity from <Picture 1>. Preserve the complete recognizable identity of <Subject 1>, including facial structure, skull and head shape, hairstyle, hairline, skin appearance, facial proportions, eyes, eyebrows, nose, mouth, jawline, ears, and distinctive identifying features.

The transferred head follows the original head motion and performance of <Subject 2> throughout <Video 1>, including head rotation, tilt, pitch, yaw, natural translation, facial orientation, gaze direction, and perspective changes. Maintain anatomically correct head scale and a seamless connection between the transferred head and the original neck.

Preserve the lighting conditions of <Video 1> on the transferred head. The head naturally responds to changes in illumination, shadows, highlights, color temperature, exposure, depth of field, motion blur, occlusion, camera angle, and perspective while continuously maintaining the identity established by <Picture 1>.

Maintain strong temporal consistency across every frame. The identity, facial geometry, hairstyle, head size, skin appearance, and distinguishing features of <Subject 1> remain stable during motion and viewpoint changes. Prevent identity drift, facial morphing, hairstyle changes, head-size fluctuations, geometry instability, texture crawling, temporal flickering, frame-to-frame inconsistency, or sudden changes in facial appearance.

Do not alter the body, clothing, hands, pose, gestures, action, background, objects, environment, camera trajectory, framing, lens behavior, scene timing, or composition inherited from <Video 1>. The final result should appear as though <Subject 1>'s head naturally belonged to <Subject 2>'s body during the original recorded performance.

overall_soundscape:

Preserve the original audiovisual timing and visible action structure of <Video 1>. No visual modifications are made outside the head replacement.

non_diegetic_music:
N/A
```

This is a research model, not a production face-swap system. Exact identity is not guaranteed,
and difficult angles, occlusion, motion blur, small faces and long clips can cause drift.

There is not yet a Head Swap example video in this repository.

[Back to the repository index](../README.md)
