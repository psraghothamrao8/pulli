import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {PulliLeafInteractor} from "./PulliLeafInteractor"

// Done criterion 4: choosing Turmeric makes the next stroke yellow.
@component
export class Crit4TurmericLeafScenario extends Scenario {
  async run(): Promise<void> {
    const it = new PulliLeafInteractor()
    const p = await it.waitForGrid()
    await it.pinch("Btn_Clear")

    // Default stroke colour is Rice white.
    await it.pinch("Btn_RiceWhite")
    await it.drawStroke(0, 0, 0, 1)
    const white = p.lastStrokeColors()[0]
    expect(white.x > 0.9 && white.y > 0.9 && white.z > 0.8).toBe(true)

    await it.pinch("Btn_Turmeric")
    expect(p.currentColorName()).toBe("Turmeric")
    await it.drawStroke(1, 0, 1, 1)
    expect(p.strokeCount()).toBe(2)
    const cols = p.lastStrokeColors()
    expect(cols.length).toBe(4)
    for (const c of cols) {
      // Yellow: strong red and green, little blue.
      expect(c.x > 0.9).toBe(true)
      expect(c.y > 0.6 && c.y < 0.95).toBe(true)
      expect(c.z < 0.3).toBe(true)
    }
    // The earlier white stroke is unchanged.
    await it.pinch("Btn_Kumkum")
    expect(p.currentColorName()).toBe("Kumkum red")
  }
}
