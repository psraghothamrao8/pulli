import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PulliLeafInteractor} from "./PulliLeafInteractor"

// Criterion 7 (affordances): pointing at a dot shows a ring; with a dot picked, pointing
// at a neighbour previews the curve before the second pinch, and nothing is drawn yet.
@component
export class Crit7AffordanceLeafScenario extends Scenario {
  async run(): Promise<void> {
    const it = new PulliLeafInteractor()
    const p = await it.waitForGrid()
    await it.pinch("Btn_Clear")
    await sleep(300)

    // Ring on hover, no preview without a picked dot.
    let h = it.hoverDot(3, 3, 900)
    await sleep(400)
    expect(p.ringVisible()).toBe(true)
    expect(p.previewVisible()).toBe(false)
    await h
    await sleep(200)

    // Pick (1,1), point at its neighbour (1,2): preview shows, no stroke yet.
    await it.pinchDot(1, 1)
    expect(p.selectedCell() !== null).toBe(true)
    h = it.hoverDot(1, 2, 900)
    await sleep(400)
    expect(p.previewVisible()).toBe(true)
    expect(p.strokeCount()).toBe(0)
    await h
    await sleep(200)
    expect(p.previewVisible()).toBe(false)

    // Pointing at a dot that is not a neighbour shows the ring but no preview.
    h = it.hoverDot(3, 3, 900)
    await sleep(400)
    expect(p.ringVisible()).toBe(true)
    expect(p.previewVisible()).toBe(false)
    await h
    await it.pinch("Btn_Clear")
  }
}
