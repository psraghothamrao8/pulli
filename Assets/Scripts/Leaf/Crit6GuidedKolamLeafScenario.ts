import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PulliLeafInteractor} from "./PulliLeafInteractor"

// Criterion 6 (guided mode): choosing "Lotus" lays a dotted path; tracing one quarter
// lights every segment (mirroring), and the kolam completes and blooms by itself.
@component
export class Crit6GuidedKolamLeafScenario extends Scenario {
  async run(): Promise<void> {
    const it = new PulliLeafInteractor()
    const p = await it.waitForGrid()
    await it.pinch("Btn_Clear")

    await it.pinch("Btn_Lotus")
    expect(p.guideName()).toBe("Lotus")
    expect(p.guideTotal()).toBe(20)
    expect(p.guideLit()).toBe(0)
    expect(p.hintString()).toBe("Trace the Lotus  0/20")

    // One quarter of the Lotus; the mirrors fill in the rest.
    await it.drawStroke(1, 1, 1, 2)
    await it.drawStroke(1, 1, 2, 1)
    expect(p.guideLit()).toBe(8)
    expect(p.guideComplete()).toBe(false)
    await it.drawStroke(1, 2, 2, 2)
    await it.drawStroke(2, 1, 2, 2)
    await it.drawStroke(0, 1, 1, 1)
    await it.drawStroke(1, 0, 1, 1)
    expect(p.guideLit()).toBe(20)
    expect(p.guideComplete()).toBe(true)
    expect(p.hintString()).toBe("Lotus complete!")
    expect(p.isBlooming()).toBe(true)

    await sleep(3200)
    expect(p.hasBloomed()).toBe(true)
    expect(p.petalCount()).toBe(4)          // the four centre cells are enclosed

    // Undo reopens the pattern; Star swaps the guide and resets the drawing.
    await it.pinch("Btn_Undo")
    expect(p.guideComplete()).toBe(false)
    expect(p.guideLit() < 20).toBe(true)
    await it.pinch("Btn_Star")
    expect(p.guideName()).toBe("Star")
    expect(p.strokeCount()).toBe(0)
    expect(p.guideTotal()).toBe(24)

    // Tapping the active guide again returns to free drawing.
    await it.pinch("Btn_Star")
    expect(p.guideName()).toBe("")
    expect(p.guideTotal()).toBe(0)
    await sleep(1200)
    expect(p.hintString()).toBe("Pinch two dots")
  }
}
