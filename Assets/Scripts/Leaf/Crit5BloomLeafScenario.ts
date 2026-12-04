import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PulliLeafInteractor} from "./PulliLeafInteractor"

// Done criterion 5: pressing Bloom plays a sound, makes the strokes glow and hides the dots.
@component
export class Crit5BloomLeafScenario extends Scenario {
  async run(): Promise<void> {
    const it = new PulliLeafInteractor()
    const p = await it.waitForGrid()
    await it.pinch("Btn_Clear")

    // Close one cell (1,1)-(2,2) on all four sides so Bloom has something to fill.
    await it.drawStroke(1, 1, 1, 2)
    await it.drawStroke(2, 1, 2, 2)
    await it.drawStroke(1, 1, 2, 1)
    await it.drawStroke(1, 2, 2, 2)
    expect(p.strokeCount()).toBe(4)
    expect(p.dotsVisible()).toBe(true)
    expect(p.isGlowing()).toBe(false)
    expect(p.bloomSoundPlaying()).toBe(false)

    await it.pinch("Btn_Bloom")
    await sleep(300)
    expect(p.bloomSoundPlaying()).toBe(true)   // the temple-bell chime
    expect(p.isBlooming()).toBe(true)

    await sleep(3500)
    expect(p.isGlowing()).toBe(true)           // strokes glow
    expect(p.dotsVisible()).toBe(false)        // dots faded away
    expect(p.petalCount() > 0).toBe(true)      // enclosed cells filled with petals
    expect(p.hasBloomed()).toBe(true)
    expect(p.strokeCount()).toBe(4)            // the kolam itself remains

    // Clear brings the grid and hint back.
    await it.pinch("Btn_Clear")
    await sleep(1800)
    expect(p.strokeCount()).toBe(0)
    expect(p.dotsVisible()).toBe(true)
    expect(p.hintVisible()).toBe(true)
    expect(p.isGlowing()).toBe(false)
  }
}
