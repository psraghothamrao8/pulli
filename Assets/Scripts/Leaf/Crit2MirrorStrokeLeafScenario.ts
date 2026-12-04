import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PulliLeafInteractor} from "./PulliLeafInteractor"

// Done criterion 2: pinching two neighbouring dots draws a curved line between them
// and three mirrored copies appear.
@component
export class Crit2MirrorStrokeLeafScenario extends Scenario {
  async run(): Promise<void> {
    const it = new PulliLeafInteractor()
    const p = await it.waitForGrid()
    await it.pinch("Btn_Clear")

    // Non-neighbouring (diagonal) dots draw nothing.
    await it.drawStroke(1, 1, 2, 2)
    expect(p.strokeCount()).toBe(0)
    await it.pinchDot(2, 2)   // pinching the selected dot again deselects it

    // Neighbouring dots (a side apart) draw one stroke = four lines.
    await it.drawStroke(1, 1, 1, 2)
    await sleep(200)
    expect(p.strokeCount()).toBe(1)
    expect(p.lineCount()).toBe(4)
    const strokes = findSceneObjectByName("Strokes")
    expect(strokes.getChildrenCount()).toBe(1)
    expect(strokes.getChild(0).getChildrenCount()).toBe(4)

    // Curved: the control point is off the straight line between the ends.
    const [l0, l1, l2, l3] = p.lastStrokePoints()
    const off = (l: vec3[]) => {
      const mid = l[0].add(l[2]).uniformScale(0.5)
      return mid.distance(l[1])
    }
    expect(off(l0) > 5).toBe(true)

    // Mirrors around the grid centre (cx, cz): left-right, up-down, 180 degrees.
    const cx = p.gridCenter().x
    const cz = p.gridCenter().z
    for (let i = 0; i < 3; i++) {
      expect(l1[i].x).toBeCloseTo(2 * cx - l0[i].x, 2)
      expect(l1[i].z).toBeCloseTo(l0[i].z, 2)
      expect(l2[i].x).toBeCloseTo(l0[i].x, 2)
      expect(l2[i].z).toBeCloseTo(2 * cz - l0[i].z, 2)
      expect(l3[i].x).toBeCloseTo(2 * cx - l0[i].x, 2)
      expect(l3[i].z).toBeCloseTo(2 * cz - l0[i].z, 2)
    }
    // The hint fades after the first stroke.
    await sleep(1500)
    expect(p.hintVisible()).toBe(false)
  }
}
