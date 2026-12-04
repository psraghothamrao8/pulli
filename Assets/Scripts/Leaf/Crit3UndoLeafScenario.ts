import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PulliLeafInteractor} from "./PulliLeafInteractor"

// Done criterion 3: Undo removes the last stroke and its mirrors.
@component
export class Crit3UndoLeafScenario extends Scenario {
  async run(): Promise<void> {
    const it = new PulliLeafInteractor()
    const p = await it.waitForGrid()
    await it.pinch("Btn_Clear")

    await it.drawStroke(2, 1, 2, 2)
    await it.drawStroke(2, 2, 3, 2)
    expect(p.strokeCount()).toBe(2)
    expect(p.lineCount()).toBe(8)

    await it.pinch("Btn_Undo")
    await sleep(200)
    expect(p.strokeCount()).toBe(1)
    expect(p.lineCount()).toBe(4)   // the last stroke and its three mirrors are gone
    const strokes = findSceneObjectByName("Strokes")
    expect(strokes.getChildrenCount()).toBe(1)

    await it.pinch("Btn_Undo")
    await sleep(200)
    expect(p.strokeCount()).toBe(0)
    expect(findSceneObjectByName("Strokes").getChildrenCount()).toBe(0)

    // Undo with nothing drawn is harmless.
    await it.pinch("Btn_Undo")
    expect(p.strokeCount()).toBe(0)
  }
}
