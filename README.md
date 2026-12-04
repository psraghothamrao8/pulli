# Pulli

[![Pulli: draw a kolam on your own floor. Watch the demo on YouTube](media/pulli_keyart.png)](https://youtu.be/hRHTV4-SCkk)

**Draw a kolam on your own floor.** A SPECS Lens made for *Learn AR with SPECS* on Devpost.

**[Watch the 2-minute demo](https://youtu.be/hRHTV4-SCkk)** · [Devpost entry](https://devpost.com/software/pulli) · [Design brief](devpost/design-brief.md) · [LEAF tests: 5/5 pass](#how-it-was-built)

Every morning across South India, a kolam is drawn at the doorstep: a grid of dots (*pulli*) and lines that loop around them. Pulli puts a glowing 5x5 dot grid flat on the floor in front of you. Pinch two neighbouring dots and a chalk-white curve loops between them. Each stroke is mirrored four ways around the centre, so a symmetric kolam builds up on the floor while your hands stay free.

<p align="center"><img src="media/pulli_draw_bloom.gif" width="360" alt="Pinch two dots, the loop mirrors four ways, pick turmeric and kumkum, then Bloom"></p>
<p align="center"><sub>Recorded in the Lens Studio preview (SPECS, Sunlit Room). Pinch, mirror, colour, Bloom.</sub></p>

The full demo is on [YouTube](https://youtu.be/hRHTV4-SCkk) and in the [v1.0 release](https://github.com/psraghothamrao8/pulli/releases/tag/v1.0).

## Controls

All input is the standard pinch. In Lens Studio's Interactive Preview a mouse click is a pinch.

| Action | What happens |
|---|---|
| Pinch a dot | It brightens (selected) |
| Pinch a side-neighbour (up, down, left or right) | A curved line loops between the two dots, plus three mirrored copies |
| Rice white / Turmeric / Kumkum red | The next stroke uses that colour |
| Undo | Removes the last stroke and its mirrors |
| Bloom | Temple-bell chime; the strokes glow, enclosed cells fill with petal colour and the dots fade so only the kolam remains |
| Clear | Back to an empty grid with the hint card |

The grid fades in with a soft bell. The "Pinch two dots" hint fades after the first stroke. The palette dims until you hover over it.

## Open it

1. Install Lens Studio 5.25 or later.
2. Clone this repo and open `Lens.esproj`.
3. Choose Preview, Interactive, SPECS 27, with the **Sunlit Room** scene. Look down at the floor in front of the sofa, then click dots and buttons.

Main script: `Assets/Scripts/Pulli.ts`. Sounds: `Assets/Audio/` (made locally: dot bell, tap, temple bell).

## How it was built

1. **Plan:** Devpost's `plan-lens` skill (from [challengepost/learn-specs](https://github.com/challengepost/learn-specs), included under `.claude/skills/` and `.agents/skills/`) checked the idea against AR design rules and preview limits. It wrote the approved brief at [`devpost/design-brief.md`](devpost/design-brief.md).
2. **Build:** Snap's CLAD agents (the `ls-clad` plugin for Claude Code, working through the Lens Studio MCP) built the Lens from that brief, using the contest's build prompt (`devpost/build-prompt.txt`).
3. **Test:** CLAD wrote one LEAF scenario per done criterion (`Assets/Scripts/Leaf/`). All five pass in the Lens Studio preview:

| Done criterion | LEAF |
|---|---|
| 1. At start a 5x5 dot grid lies flat on the floor ahead | pass |
| 2. Pinching two neighbouring dots draws a curve and three mirrored copies | pass |
| 3. Undo removes the last stroke and its mirrors | pass |
| 4. Choosing Turmeric makes the next stroke yellow | pass |
| 5. Bloom plays a sound, makes the strokes glow and hides the dots | pass |

The tests drive the dots and buttons directly, so they prove the logic. Hand reach and comfort on real glasses are not tested.

## The `devpost/` folder

- `design-brief.md`: the approved brief, including a *Changes after the build* section
- `plan-prompt.txt`, `plan-transcript.md`: the planning session
- `build-prompt.txt`, `build-log.md`: the CLAD build and its follow-up design notes (`verify-prompt.txt`, `fix2-prompt.txt`)
- `screens/`: preview screenshots

## Doorstep layout vs preview layout

The brief asks for a 1 m x 1 m grid 1.2 m ahead. In the preview's Sunlit Room a sofa and a low table leave only about 70 cm of open floor. So this build uses 15 cm dot spacing, giving a 60 cm grid centred 72 cm ahead, and the preview camera is tilted down. To restore the doorstep layout, change two constants in `Assets/Scripts/Pulli.ts`:

```ts
const SPACING = 25                               // was 15
const GRID_CENTER = new vec3(0, FLOOR_Y, -120)   // was -72
```

## License

MIT. See [LICENSE](LICENSE). The `plan-lens` skill files are © Devpost, MIT. Lens Studio packages under `Packages/` and `Plugins/` belong to Snap Inc. and keep their own terms.
