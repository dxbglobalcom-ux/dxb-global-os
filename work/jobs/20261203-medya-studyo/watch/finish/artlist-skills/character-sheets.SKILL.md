---
name: character-sheets
description: Use when creating a character reference sheet (3/4 headshot, 3/4 full body, reverse shot) for AI video, or a variant sheet of an existing character, for Seedance or similar.
---

# Character sheets for AI video

A character sheet is the one image a video model uses to keep a person the same in every shot. It isn't a portrait. Every choice on it either helps the model hold identity, or gets copied into every shot it's used in. So keep the sheet plain, flat and specific.

## The layout (always this, in one 16:9 image)

Three panels side by side on one continuous backdrop. No borders, gutters, labels, numbers or captions.

1. **Left: 3/4 headshot.** Head and shoulders, turned about 30–45° off camera, eyes toward the lens or just off it. Fills the panel from just above the hair to mid-chest. This is the face reference.
2. **Centre: 3/4 full body, wide.** Head to toe, both feet on the floor and in frame, same 3/4 turn. Arms relaxed at the sides, hands visible. This is the build, height and wardrobe reference.
3. **Right: reverse shot.** Full body from directly behind, same scale as the centre panel. This is the back of the head, hair and back of the wardrobe. Over-the-shoulder and walk-away shots need it.

Why 3/4 and not straight on: a front-on face flattens the nose, cheekbones and jawline, and the model has to guess the depth. A 3/4 turn shows the profile and the front at once. The reverse shot exists because over-the-shoulder shots are where identity drifts most (wrong hair, wrong collar) when there's no back reference.

## Backdrop and light

- Mid-grey seamless paper backdrop. Floor visible in the centre and right panels, with a soft contact shadow under the feet.
- Flat, soft, even light: a large frontal soft source plus fill. No dramatic key, no rim light, no coloured light. A sheet lit with hard directional light fights whatever light the destination scene has. A flat sheet takes on the scene's light cleanly.
- The same light and backdrop tone in all three panels.

## Making the person real

The enemy is the AI beauty face: symmetrical, poreless, waxy, too young for the stated age, perfect hair.
- Give a specific age, not a range, and let the face show it: crow's feet, under-eye texture, uneven tone, visible pores, stray hairs, grey in the beard or temples where it fits.
- Name one or two specific imperfections (a slight asymmetry in the brows, a small scar, freckles across the nose). Specific beats "natural".
- Fabric is real fabric: creases at the elbows and knees, a slightly rumpled collar, weave visible up close.
- Neutral expression, mouth closed, relaxed posture. The performance comes from the video prompt or performance reference, not the sheet. A smiling sheet produces a character who can't stop smiling.

## Wardrobe is a colour decision

- Lock exact colours and garments ("dusty rose scrubs", "bottle-green tie", "white lab coat to mid-thigh"). Vague colour words drift between shots.
- Choose the wardrobe colours knowing which location they'll stand in. A character's signature colour often *is* the scene's 10% accent under the 60-30-10 rule (see the location-plates skill), so it must contrast with the location's dominant colour, not match it.
- Only props the character always carries (a stethoscope, a cap). Anything on the sheet shows up in every shot, so leave out bags, phones, mugs and lanyards with text.

## No text anywhere

No name tags, logos, printed shirts or labels on the sheet. Video models copy text and warble it. If a badge is needed, make it blank.

## Real people vs invented characters

- **A real person (including yourself):** photograph the three angles for real, against a plain wall, in flat light. Image models don't hold a real face reliably, so don't generate or "fix" a real person's sheet with an image edit. Solve problems inside the video prompt instead.
- **An invented character:** generate the sheet with a strong photoreal text-to-image model at the highest resolution available, in 16:9. Recommended: Seedream 5.5 at 3K (available on Artlist).
- **A variant of an existing character** (a plastic-skin version, a heavier or thinner build, an aged-up version): image-to-image from the original sheet or real photos. Change only the one variable and describe it as a physical material or measurement ("skin is glossy moulded silicone with a faint seam at the jawline", "carries about 20 kg more, fuller face and neck"). Keep the same three angles, backdrop and light.
- Extra angles (a true profile, a low angle) are separate panels only when the scene needs that view.

## Prompt template (negatives at the end, always give the full prompt)

```
Character reference sheet, one 16:9 photograph made of three panels side by side on one continuous mid-grey seamless paper backdrop, no borders, no gutters, no labels.

LEFT PANEL: 3/4 headshot of [WHO: specific age, heritage if relevant, build, hair, facial hair], head turned about 35 degrees to camera [left/right], head and shoulders filling the panel from just above the hair to mid-chest, neutral expression, mouth closed.
CENTRE PANEL: the same person, full body head to toe at the same 3/4 turn, standing relaxed, arms at the sides, hands visible, both feet flat on the floor with a soft contact shadow.
RIGHT PANEL: the same person, full body from directly behind at the same scale, showing the back of the head, hair and the back of the wardrobe.

WARDROBE: [exact garments and exact colours, fit, length, any always-carried prop].
SKIN AND DETAIL: [visible pores, age-true texture, 1–2 specific imperfections], real fabric creases at elbows and knees.
LIGHT: flat, soft, even frontal light with fill, identical in all three panels, no directional key, no rim light, no coloured light.
CAMERA: real full-frame photograph, 85mm for the headshot and 50mm for the full-body panels, chest height, sharp focus, natural colour. Photographed, not generated: real camera, real materials, no CGI, no AI smoothness.

Avoid: text, logos, name tags, labels or numbers anywhere; panel borders; smiling or posed expressions; beauty retouching or poreless skin; props other than those listed; dramatic or coloured lighting; cropped feet; different scale between the centre and right panels.
```

## Check before using a sheet

- Same person in all three panels: hairline, ear shape, beard line and build all match.
- The headshot really is 3/4, not front-on.
- Both feet are in frame in the centre and right panels, at the same scale.
- Hands have five natural fingers and nothing is in them that shouldn't be.
- The back view matches the front: hair, collar, hem length, colour.
- No text anywhere, including on clothing.
- Wardrobe colours read clearly against the location they're going into.

If something's off, regenerate from the prompt rather than chaining edits. Don't feed an earlier generation back in as the reference unless the user asks.

## Using the sheet in a video prompt

Give each character its own reference (one sheet = one image reference) and the location as a separate empty plate. Video models combine separate references better than a person pre-composited into the scene. Say what each panel is for: "match the face from the left panel of @img1, build and wardrobe from the centre and right panels".
