import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {Pulli} from "../Pulli"

/** Shared helpers for the Pulli scenarios. */
export class PulliLeafInteractor extends DefaultLeafInteractor {
  /** The live Pulli component, once the Lens has initialised. */
  async waitForPulli(): Promise<Pulli> {
    for (let i = 0; i < 40; i++) {
      if (Pulli.instance) return Pulli.instance
      await sleep(100)
    }
    throw new Error("Pulli did not initialise")
  }

  /** Wait until the dot grid has finished fading in so dots are pinchable. */
  async waitForGrid(): Promise<Pulli> {
    const p = await this.waitForPulli()
    for (let i = 0; i < 60 && p.dotsAlphaValue() < 0.99; i++) await sleep(100)
    return p
  }

  async pinch(name: string): Promise<void> {
    const target = findInteractablesByName(name, undefined, true)[0]
    if (!target) throw new Error(`"${name}" not found or not enabled`)
    await this.trigger(target)
    await sleep(250)
  }

  async pinchDot(r: number, c: number): Promise<void> {
    await this.pinch(`Dot_${r}_${c}`)
  }

  /** Point at a dot (no pinch) for ms; returns when the hover ends. */
  async hoverDot(r: number, c: number, ms: number): Promise<void> {
    const target = findInteractablesByName(`Dot_${r}_${c}`, undefined, true)[0]
    if (!target) throw new Error(`"Dot_${r}_${c}" not found or not enabled`)
    await this.hover(target, ms)
  }

  /** Pinch one dot then a neighbouring dot: one stroke. */
  async drawStroke(r1: number, c1: number, r2: number, c2: number): Promise<void> {
    await this.pinchDot(r1, c1)
    await this.pinchDot(r2, c2)
  }
}
