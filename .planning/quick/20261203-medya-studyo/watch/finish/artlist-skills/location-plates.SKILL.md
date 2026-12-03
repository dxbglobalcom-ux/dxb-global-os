---
name: location-plates
description: Use when creating an empty location or environment plate for AI video (Seedance etc.): colour palette, light sources, camera setup, and making the space ready for characters and action.
---

# Location plates for AI video

A location plate is an empty photograph of the set, taken from where the camera will be. It's a stage, built for a scene that hasn't happened yet. Characters come in separately from their own sheets (see the character-sheets skill), and the video model combines them. So the plate's job is to give the model the room's geometry, materials and light, plus a clear, lit place for the action to happen.

## 1. Empty, always

No people, no hands, no silhouettes in doorways. A person in the plate fights the character references, and you get two of them, or the wrong one. Props a character will use (a sink, an exam table, a mirror) are in the plate. Props they'll carry are not.

## 2. Light the action, not just the room

The most common failure: a moody room where the place the character stands is dark. Then the character comes out lit from behind or not at all, and no prompt fixes it later.
- Decide where the characters stand and what they do **before** writing the prompt, then put a named light source over or in front of that spot ("the exam table sits directly under the ceiling fluorescent").
- Every light has a physical source in or just outside the frame: a window, a ceiling panel, a bare bulb over a mirror, a screen. No unexplained glow, haze or colour.
- Light the faces' side. A source behind the action gives silhouettes. If the camera looks toward a window, the subject needs a second source on the camera side.
- Keep the real exposure. Let corners and corridors go dark; don't lift every shadow. Darkness around a lit action zone is what makes it read as a real place.

## 3. Colour: 60-30-10, decided with the characters

- **60%** is the dominant colour: walls, floor, the shadow tone (e.g. cool blue-teal clinic).
- **30%** is the secondary: furniture, cabinetry, mid-tone materials (e.g. warm beige cabinets and table vinyl).
- **10%** is the accent, and it's where the eye goes. Often it's a character's wardrobe (a green tie, rose scrubs), so the plate leaves room for it: the accent is small and placed near the action, and no other colour in the plate competes with it. If the plate has its own accent object (a yellow sharps bin), keep it small and away from the faces.
- Tie every colour to a physical object or light ("the warm cream from the old fluorescent tube", "the cool blue from the corridor window"). A colour declared as a palette, with nothing producing it, renders as a tint over everything.
- Warm/cool contrast between the action zone and the surroundings separates the scene in depth (warm lit room seen from a cool dark corridor, or the reverse).

## 4. Build the frame in three planes

- **Foreground:** something that frames the shot and sits soft or dark (door frame, wall edge, the corner of a counter). It gives depth and tells you where the camera is.
- **Midground:** the action zone: lit, uncluttered, with clear floor space for the blocking.
- **Background:** the room's character: fixtures, wall details, a window. Slightly softer and less saturated than the midground.

## 5. One plate per camera setup

- Generate the plate from the actual camera position each shot needs: height, lens and direction ("eye level, 35mm, looking straight down the corridor into the room"). A wide establishing plate isn't a close-up's background.
- For a reverse angle, describe a real change in camera position: the opposite wall is now visible and foreground and background shift in parallax. A recentred crop of the same plate isn't a reverse.
- Build each plate fresh from its prompt. Don't chain edits off a previous generation unless the user asks, because geometry and camera drift compound.

## 6. Make it lived-in and specific to a time and place

- Name the era and the budget of the space: a 1990s community clinic, not "a clinic"; a tired rental bathroom, not "a bathroom".
- Add wear where hands and feet go: scuffed baseboards, a chipped sink edge, a water stain under the tap, tape on the corner of a poster. Clean showroom spaces read as generated.
- Mirrors and glass: decide what they reflect. Angle a mirror so it doesn't show the camera position, and say what it shows ("the mirror reflects the tiled wall behind the camera, no camera or light visible").

## 7. Hold up at 4K

- No readable text, signage, logos or brand names. Video models copy text and warble it. Posters and labels are fine if they're out of focus or too far away to read.
- Avoid fine repeating patterns (tight tile grids, mesh, striped fabric) in large areas. They shimmer and moiré once the video moves and is upscaled.
- Real surfaces with real texture: grout, painted drywall with roller texture, worn vinyl. Detail should match the distance: crisp in the action zone, falling off with depth.

## Prompt template (negatives at the end, always give the full prompt)

```
Empty [LOCATION, era and budget], photographed as a real film set from the exact camera position of the shot: [height], [lens], [direction the camera faces and what it looks through or past].

ACTION ZONE: [where the characters will stand or sit, the props they use there], with clear floor space, lit directly by [named practical source above or in front of it].
LIGHT: [each source, where it is, its quality and colour temperature, what it lights]. Corners and [corridor/background] fall to real darkness; no unmotivated glow or haze.
COLOUR (60-30-10): 60% [dominant colour] from [walls/floor/shadow], 30% [secondary] from [furniture/materials], 10% [accent] only from [small object near the action] — leave the accent for the characters' wardrobe if it's theirs.
PLANES: foreground [framing element, soft/dark], midground [action zone], background [room details, slightly softer and less saturated].
WEAR: [2–3 specific signs of use].
CAMERA: real cinema camera, [lens] at [aperture], natural exposure, subtle film grain. Photographed, not generated: real camera, real materials, no CGI, no AI smoothness.

Avoid: people, hands or silhouettes; readable text, signs, logos or brand names; fine repeating patterns across large areas; lifted shadows or even, flat exposure across the whole frame; unexplained coloured light or glow; a dark action zone; mirrors reflecting a camera or crew.
```

## Check before using a plate

- Is the action zone lit from a source you can name, and lit from the side the camera sees?
- Can you point at what makes each of the three colours, and is the 10% free for the characters?
- Is it truly empty?
- Is there zero readable text, and no big moiré-prone pattern?
- Is it shot from the real camera position this shot needs, with clear foreground, midground and background?

Recommended model: a strong photoreal image model at its highest resolution, in 16:9 for video plates. Seedream 5.5 at 3K (available on Artlist) works well.
