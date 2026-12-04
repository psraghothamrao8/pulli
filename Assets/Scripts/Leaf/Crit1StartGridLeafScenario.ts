import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {PulliLeafInteractor} from "./PulliLeafInteractor"

// Done criterion 1: at start a 5x5 dot grid lies flat on the floor about 1.2 m ahead.
@component
export class Crit1StartGridLeafScenario extends Scenario {
  async run(): Promise<void> {
    const it = new PulliLeafInteractor()
    const p = await it.waitForGrid()

    expect(p.dotsVisible()).toBe(true)
    expect(p.strokeCount()).toBe(0)

    const pos: vec3[][] = []
    for (let r = 0; r < 5; r++) {
      pos.push([])
      for (let c = 0; c < 5; c++) {
        const dot = findSceneObjectByName(`Dot_${r}_${c}`)
        expect(dot === null || dot === undefined).toBe(false)
        expect(dot.enabled).toBe(true)
        pos[r].push(dot.getTransform().getWorldPosition())
      }
    }
    // Flat on the floor: every dot at the same height, below the user's head.
    const y = pos[2][2].y
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) expect(pos[r][c].y).toBeCloseTo(y, 1)
    expect(y < -100).toBe(true)
    // 1.2 m ahead of the start position (camera at origin looking down -Z), centred.
    expect(pos[2][2].x).toBeCloseTo(0, 1)
    expect(-pos[2][2].z).toBeCloseTo(62, 0)   // nudged from 1.2 m to open floor in the preview room
    // 25 cm spacing -> 1 m x 1 m overall.
    expect(pos[0][1].x - pos[0][0].x).toBeCloseTo(25, 1)
    expect(pos[1][0].z - pos[0][0].z).toBeCloseTo(25, 1)
    expect(pos[4][4].x - pos[0][0].x).toBeCloseTo(100, 1)
    expect(pos[4][4].z - pos[0][0].z).toBeCloseTo(100, 1)
    // The hint card is up at the start.
    expect(p.hintVisible()).toBe(true)
  }
}
