---
status: approved
---

# Design brief: Pulli

<!-- Filled in by plan-lens from the learner's interview. Use the learner's words. Mark any value they didn't choose as (default). -->

## The one spatial moment
A kolam practice Lens. Kolam is the South Indian threshold drawing made each morning with rice flour: a grid of dots (pulli) with lines looping around them. It is morning and I stand at my doorstep looking down. A 5x5 grid of soft glowing dots lies on the floor about 1.2 m ahead. I pinch two neighbouring dots and a chalk-white curved line loops between them, and the Lens mirrors every stroke four ways around the centre, so a symmetric kolam blooms on my real floor while my hands stay free.

## Why it belongs on glasses
- Uses: draws in the world (the drawing sits on the real floor at real size) and leaves your body free (hands draw, eyes stay on the floor).
- Why it's better than the phone or laptop version: on a phone I would have to hold the phone instead of drawing and look down at a screen, not at my floor.

## Product or overlay
- Type: product: the virtual drawing is the experience.
- What the real version would sense: nothing. Nothing real needs recognising.
- Stand-in for the preview: none needed. In the preview, the floor is the virtual floor.

## Where things live
- Where the user is looking during the main task: down at the floor grid, standing at the doorstep.
- Dot grid: flat on the floor, 1.2 m ahead of the user's start position, 5x5 dots, 1 m x 1 m overall, dots 5 cm across (dot spacing 25 cm, centred on the grid) (default spacing). The dots are soft and glowing.
- Palette panel: small panel at waist height (about 1.0 m above the floor) (default), 0.5 m to the user's right. Buttons: Rice white, Turmeric, Kumkum red, Undo, Bloom, and Clear. Buttons are large, about 6 cm tall (default).
- Hint card: a short card reading "Pinch two dots", just above the grid, a little below eye level, tilted toward the user (default tilt). Text is light and large enough to read from the doorstep.
- Strokes: chalk-white curved lines (Rice white by default), about 1.5 cm wide (default), lying flat on the floor just above the surface so they don't flicker against it (default).

## Hands and input
- Select a dot: pinch it. It brightens.
- Draw a stroke: pinch a neighbouring dot. A curved line loops between the two dots (the curve bulges to one side, default), and three mirrored copies appear: mirrored across the grid's centre, left-right, up-down, and 180° around it (default). Four strokes in all.
- Choose a colour or action: pinch a palette button (Rice white, Turmeric, Kumkum red, Undo, Bloom, Clear). The next stroke uses the chosen colour.
- Undo: removes the last stroke and its three mirrors.
- Bloom: see "When things show".
- Clear: resets the drawing to the starting state (empty grid, hint card back, dots visible).
- Neighbouring means sides only: up, down, left, right (default).
- Targets are big and highlight when aimed at.
- Standard pinch only. No custom gestures, no voice, so no voice fallback is needed.
- In the preview, the mouse is one hand: clicking a dot selects it, clicking a neighbouring dot draws the stroke.

## When things show
- Dot grid: fades in at start with a soft bell. Stays visible while drawing. Fades away on Bloom, so only the kolam remains. Returns on Clear.
- Hint card: shows at start, fades after the first stroke. Returns on Clear (default).
- Palette panel: always present, but dims until hovered.
- Bloom: plays a temple-bell chime, animates the strokes glowing, fills the enclosed cells with petal colour (a soft rose-pink) (default), and fades the dots so only the kolam remains.
- If something needs attention out of view: none. The palette sits close to the grid, to the user's right.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. At start a 5x5 dot grid lies flat on the floor about 1.2 m ahead.
2. Pinching two neighbouring dots draws a curved line between them and three mirrored copies appear.
3. Undo removes the last stroke and its mirrors.
4. Choosing Turmeric makes the next stroke yellow.
5. Pressing Bloom plays a sound, makes the strokes glow and hides the dots.

## Out of scope
- Custom gestures, voice, and two-hand input.
- Recognising the real floor, saving the drawing between sessions, or sharing it with another person.
- People of any kind, and recording or capturing anyone or anything.
- Free-hand drawing and strokes between non-neighbouring dots.

## Risks and open questions
- Narrow view: on real glasses, the 1 m grid and the palette 0.5 m to the right may not both fit in view when looking down, so the user may need to turn slightly to reach the palette. Feel unproven; the preview can show the layout but not the real field of view.
- The hint card is described as "a little below eye level" yet "just above the grid" on the floor. The brief places it just above the grid's far edge, tilted toward the user; adjust after seeing it in the preview.
- Which pairs count as "neighbouring" (sides only, or diagonals too) was not decided. Default: sides only, up/down/left/right.

## Changes after the build
Design notes given to CLAD after the first build, once the Lens was seen in Lens Studio's preview room:
- Floor height: the preview room's floor is 180 cm below the user's eyes (not the assumed 160 cm), so the grid now sits on the visible floor.
- Grid size and distance: in the preview room a sofa stands about 105 cm ahead and a low table hides the floor nearer than about 36 cm, leaving roughly 70 cm of open floor. So for the preview the grid spacing went from 25 cm to 15 cm (60 cm across instead of 1 m), centred about 72 cm ahead, with the preview camera tilted down so all five rows show from the start view. Done criterion 1 is checked at this size and distance. On a real doorstep the intended layout is unchanged: 1 m grid, 1.2 m ahead (two constants in Pulli.ts, SPACING = 25 and the grid centre at -120).
- Palette and hint card: the palette sits just right of the grid, about 80 cm above the floor, instead of 0.5 m to the right, because at 0.5 m it fell outside the preview's view once the grid moved closer. The hint card sits above the grid's far edge, shifted a little left so the palette doesn't cover it.
- Palette labels: made black, larger and bolder, with a dark ring around each colour swatch, because the light UIKit button plates made the labels hard to read.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
