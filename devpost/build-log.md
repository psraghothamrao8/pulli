# CLAD build log

Build prompt (exact contest prompt, run headless with `claude -p` from this folder, ls-clad 1.1.0, Lens Studio 5.25.1 MCP): see devpost/build-prompt.txt.

Run: 4 Dec 2026, about 12:05-12:18 PM IST,  turns, 0 min.

## Final report from the build agent




---

# Design notes, LEAF rerun and screenshots

Same CLAD session resumed on 4 Dec 2026, about 12:19-12:31 PM IST, with the design notes in devpost/verify-prompt.txt (85 turns).

## Final report from the build agent

All five changes are in, the five LEAF scenarios pass, the screenshots are saved and the project is saved. Nothing was committed.

## 1. Grid on the floor
- **Floor height:** I measured the preview room's floor at 180 cm below the camera, so `EYE_HEIGHT` is now 180 (it was 160). That is the height at which the dots now sit on the floor.
- **Furniture:** a sofa front sits about 105 cm ahead, and a low table with a laptop starts about 25 to 30 cm from the user. That leaves only about 90 cm of open floor, and the grid is 100 cm deep. No 1 m grid fits cleanly ahead, so I picked a compromise.
- **What moved:**
  - The grid is nudged from 120 cm to 62 cm ahead. Its far row now sits at the sofa's base and four rows are on open floor.
  - The palette is at x = 50, z = -40, 1 m above the floor.
  - The hint card moved with the grid. It sits over the sofa and reads fine.
- **Still overlapping:** the near row overlaps the table's edge and the laptop.
- **View:** the preview's view is narrow. At a comfortable downward angle you see about four rows, and you tilt further to see the fifth.
- **Test change:** I changed the criterion 1 test to expect 62 cm instead of 120 cm, because you asked for the nudge.

## 2. Palette labels
- The labels are now black, size 58 and heaviest weight, at about 95% opacity.
- The colour buttons also got a dark ring around their swatches so Rice white shows on the light plate.
- Contrast improved only modestly. The preview simulates an additive display, which renders black text as semi-transparent grey.
- See `devpost/screens/05-palette-labels.png`. Making the button plates darker would help more, but would go against the light-plate plan.

## 3. LEAF results
I re-ran all five on the finished code.

| Done criterion | Result |
|---|---|
| 1. Grid flat on the floor, ahead | pass |
| 2. Two neighbouring dots draw a curve plus three mirrors | pass |
| 3. Undo removes the last stroke and its mirrors | pass |
| 4. Turmeric makes the next stroke yellow | pass |
| 5. Bloom plays sound, glows strokes, hides dots | pass |

## 4. Screenshots (in `devpost/screens/`)
All files exist and are non-empty.
- **Standing-view shots:** `01-start-grid.png`, `02-mirrored-strokes.png`, `03-turmeric.png` and `04-bloom.png` were taken with `CapturePanelScreenshotTool` from the camera at the head position, looking down.
  - **Why not the tool you named:** `CaptureRuntimeViewTool` can't do this. It makes an orthographic render of only my scene, on a dark background with no room. It can't sit at the user's head, and its side views of a flat scene show almost nothing.
  - **What's in them:** `01` shows the hint and four rows. The fifth row is out of frame at that angle. `02` to `04` show all five rows.
- **Companion shots:** I also saved `01` to `04` as `-ortho.png` files from `CaptureRuntimeViewTool`, as a top-down style diagram.
- **Extra shot:** `05-palette-labels.png`.

## Other notes
- I removed my temporary calibration spheres and their mesh asset.
- I never mutation-tested the LEAF scenarios to confirm they can fail.
- git shows changes to `.virtual-scene.json` and a new `devpost/verify-prompt.txt`, which I didn't create.
