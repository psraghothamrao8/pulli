// Pulli: a kolam practice Lens for Specs.
// A 5x5 grid of glowing dots lies on the floor. Pinch a dot, then a neighbouring dot:
// a chalk-white curved line loops between them and is mirrored four ways around the
// grid centre. A small palette (UIKit buttons) picks colour, Undo, Bloom and Clear.
// Guided mode: "Lotus" and "Star" lay a faint dotted path of a traditional kolam on the
// grid. Each segment lights up as you trace it (mirroring means you only trace one
// quarter); when every segment is lit the kolam completes and blooms by itself.
// Affordances: a ring in the chosen colour marks the dot you are pointing at, and once a
// dot is picked a faint preview of the curve (all four mirrored copies) shows before the
// second pinch.
//
// Everything is built from code in onAwake so the scene needs one object and no
// @input wiring. Units are centimetres; +Y is up, the camera starts at the origin
// looking down -Z, and the floor is FLOOR_Y below it.

import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {System3} from "UIKit.lspkg/Scripts/Themes/System-3.0/System3"
import {ThemeService} from "UIKit.lspkg/Scripts/Themes/ThemeService"

const BASE_MAT = requireAsset("../Materials/PulliUnlit.mat") as Material
const SND_DOT = requireAsset("../Audio/DotBell.wav") as AudioTrackAsset
const SND_BLOOM = requireAsset("../Audio/TempleBell.wav") as AudioTrackAsset
const SND_TAP = requireAsset("../Audio/Tap.wav") as AudioTrackAsset

// â”€â”€â”€ Layout (cm) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Measured in the Interactive preview room: the floor is 180 cm below the camera (tracking
// origin). The sofa's front edge is about 105 cm ahead, so open floor is only ~85 cm deep:
// the grid is nudged nearer (centre 72 cm ahead) and its dot spacing shrunk from 25 to 15 cm
// (60 cm overall) so all five rows sit on open floor between the sofa front and the low
// table (seen from head height the table top also hides the floor behind it), instead of the
// 25 cm / 1.2 m the brief started from. On real glasses restore
// SPACING = 25 and GRID_CENTER z = -120: they are the only constants involved.
const EYE_HEIGHT = 180
const FLOOR_Y = -EYE_HEIGHT            // the virtual floor, relative to the tracking origin
const GRID_N = 5
const SPACING = 15                     // 5 x 5 dots -> 60 cm x 60 cm in the preview room (brief: 25 cm / 1 m)
const GRID_CENTER = new vec3(0, FLOOR_Y, -72)
const DOT_RADIUS = 2.5                 // 5 cm across
const DOT_HIT_RADIUS = 6               // big targets: the collider is much larger than the dot
const Y_DOT = 0.4                      // lifts above the floor so nothing flickers
const Y_STROKE = 0.9
const Y_PETAL = 0.2
const STROKE_HALF_W = 0.75             // 1.5 cm wide
const STROKE_BULGE = 8.5                // control-point offset; the curve peaks at half of it
const PALETTE_POS = new vec3(17, FLOOR_Y + 88, -76)    // waist height (raised 8 cm for the guide row), to the right, beside the grid and in the start view
const BTN_W = 16
const BTN_H = 6                        // 6 cm tall
const BTN_GAP = 1.5
const HINT_POS = new vec3(-10, FLOOR_Y + 55, GRID_CENTER.z - 36)   // just above the grid's far edge

// â”€â”€â”€ Colours â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
type Swatch = {name: string; color: vec4}
const SWATCHES: Swatch[] = [
  {name: "Rice white", color: new vec4(0.98, 0.96, 0.9, 1)},
  {name: "Turmeric", color: new vec4(1.0, 0.78, 0.08, 1)},
  {name: "Kumkum red", color: new vec4(0.92, 0.08, 0.14, 1)},
]
const DOT_COLOR = new vec3(1.0, 0.95, 0.82)
const PETAL_COLOR = new vec3(1.0, 0.52, 0.68)   // soft rose-pink (default)
const TEXT_DARK = new vec4(0, 0, 0, 1)   // palette labels: dark on the light button plates
const SWATCH_RING = new vec4(0.06, 0.06, 0.09, 1)

const FADE_SPEED = 1.6      // alpha per second
const BLOOM_SECONDS = 2.6

type Cell = {r: number; c: number}

// â”€â”€â”€ Guided kolams â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Each pattern lists the edges of its top-left quarter as [r1, c1, r2, c2]; the full
// pattern is that quarter mirrored four ways, exactly as the strokes are mirrored.
type Pattern = {name: string; quarter: number[][]}
const PATTERNS: Pattern[] = [
  // Lotus: centre square split by a cross, with petal tips at the four inner corners.
  {name: "Lotus", quarter: [[1, 1, 1, 2], [1, 1, 2, 1], [1, 2, 2, 2], [2, 1, 2, 2], [0, 1, 1, 1], [1, 0, 1, 1]]},
  // Star: four closed corner squares joined by a cross through the centre.
  {name: "Star", quarter: [[0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 1, 1], [1, 0, 1, 1], [0, 2, 1, 2], [1, 2, 2, 2], [2, 0, 2, 1], [2, 1, 2, 2]]},
]
const GUIDE_DOT_R = 0.8
const GUIDE_FAINT = new vec4(1, 1, 1, 0.3)
const GUIDE_LIT = new vec4(1.0, 0.82, 0.2, 0.95)
const RING_INNER = 3.6
const RING_OUTER = 4.6

type Stroke = {
  a: Cell
  b: Cell
  colorIndex: number
  group: SceneObject
  lines: SceneObject[]
  cores: RenderMeshVisual[]
  glows: RenderMeshVisual[]
  edges: string[]
  pts: vec3[][]   // per line: [start, control, end] in world space
}

function obj(parent: SceneObject | null, name: string, pos?: vec3): SceneObject {
  const so = global.scene.createSceneObject(name)
  if (parent) so.setParent(parent)
  if (pos) so.getTransform().setLocalPosition(pos)
  return so
}

function edgeKey(a: Cell, b: Cell): string {
  const first = a.r < b.r || (a.r === b.r && a.c <= b.c)
  const p = first ? a : b
  const q = first ? b : a
  return `${p.r},${p.c}-${q.r},${q.c}`
}

/** Rotate so the local +Z faces `target` (a world point), used to tilt cards toward the user. */
function facing(from: vec3, target: vec3): quat {
  const d = target.sub(from).normalize()
  const yaw = Math.atan2(d.x, d.z)
  const pitch = -Math.asin(Math.max(-1, Math.min(1, d.y)))
  return quat.angleAxis(yaw, vec3.up()).multiply(quat.angleAxis(pitch, vec3.right()))
}

@component
export class Pulli extends BaseScriptComponent {
  /** Test and tooling hook: the one live instance. */
  static instance: Pulli | null = null

  private root!: SceneObject
  private strokesRoot!: SceneObject
  private petalsRoot!: SceneObject
  private dotsRoot!: SceneObject
  private discMesh!: RenderMesh

  private dotInteractables: {cell: Cell; so: SceneObject; core: RenderMeshVisual; glow: RenderMeshVisual; hover: boolean}[] = []
  private strokes: Stroke[] = []
  private edgeCounts = new Map<string, number>()
  private petals: {so: SceneObject; rmv: RenderMeshVisual}[] = []

  private selected: Cell | null = null
  private colorIndex = 0
  private strokeSerial = 0

  private dotsAlpha = 0
  private dotsTarget = 1
  private hintAlpha = 0
  private hintTarget = 1
  private hintText!: Text
  private blooming = false
  private bloomClock = 0
  private bloomed = false

  private panelAlpha = 0.95
  private panelTarget = 0.95
  private panelHovers = 0
  private panelTexts: Text[] = []
  private swatchDiscs: {so: SceneObject; rmv: RenderMeshVisual; index: number}[] = []
  private swatchRings: {so: SceneObject; index: number}[] = []

  private guideIndex = -1
  private guideRoot!: SceneObject
  private guideMarks: {key: string; rmvs: RenderMeshVisual[]; lit: boolean}[] = []
  private guideDone = false
  private guideLabels: {text: Text; index: number}[] = []

  private hoverCell: Cell | null = null
  private ringObj!: SceneObject
  private ringRmv!: RenderMeshVisual
  private previewRoot!: SceneObject
  private previewLines: RenderMeshVisual[] = []
  private previewKey = ""

  private audioDot!: AudioComponent
  private audioBloom!: AudioComponent
  private audioTap!: AudioComponent
  private startClock = 0
  private startBellPlayed = false

  // â”€â”€â”€ lifecycle â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  onAwake(): void {
    Pulli.instance = this
    ThemeService.getInstance().setTheme(System3)
    this.root = this.getSceneObject()
    this.discMesh = this.buildDiscMesh(1, 28)

    this.audioDot = this.makeAudio("Snd_DotBell", SND_DOT, 0.7)
    this.audioBloom = this.makeAudio("Snd_TempleBell", SND_BLOOM, 1.0)
    this.audioTap = this.makeAudio("Snd_Tap", SND_TAP, 0.6)

    this.dotsRoot = obj(this.root, "DotGrid", GRID_CENTER)
    this.strokesRoot = obj(this.root, "Strokes")
    this.petalsRoot = obj(this.root, "Petals")
    this.guideRoot = obj(this.root, "Guide")
    this.buildAffordances()
    this.buildDots()
    this.buildHint()
    this.buildPalette()

    this.createEvent("UpdateEvent").bind(() => this.update(getDeltaTime()))
  }

  // â”€â”€â”€ builders â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  private makeAudio(name: string, track: AudioTrackAsset, volume: number): AudioComponent {
    const a = obj(this.root, name).createComponent("Component.AudioComponent") as AudioComponent
    a.audioTrack = track
    a.volume = volume
    return a
  }

  private mat(color: vec4): Material {
    const m = BASE_MAT.clone()
    m.mainPass.baseColor = color
    return m
  }

  /** A flat disc in the XZ plane (facing +Y), unit radius by default. */
  private buildDiscMesh(radius: number, segs: number): RenderMesh {
    const b = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3, normalized: true},
      {name: "texture0", components: 2},
    ])
    b.topology = MeshTopology.Triangles
    b.indexType = MeshIndexType.UInt16
    const data: number[] = [0, 0, 0, 0, 1, 0, 0.5, 0.5]
    for (let i = 0; i <= segs; i++) {
      const t = (i / segs) * Math.PI * 2
      const x = Math.cos(t) * radius
      const z = Math.sin(t) * radius
      data.push(x, 0, z, 0, 1, 0, 0.5 + 0.5 * Math.cos(t), 0.5 + 0.5 * Math.sin(t))
    }
    b.appendVerticesInterleaved(data)
    const idx: number[] = []
    for (let i = 1; i <= segs; i++) idx.push(0, i + 1, i)
    b.appendIndices(idx)
    const rmesh = b.getMesh()
    b.updateMesh()
    return rmesh
  }

  /** A flat ring (annulus) in the XZ plane. */
  private buildRingMesh(inner: number, outer: number, segs: number): RenderMesh {
    const b = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3, normalized: true},
      {name: "texture0", components: 2},
    ])
    b.topology = MeshTopology.Triangles
    b.indexType = MeshIndexType.UInt16
    const data: number[] = []
    const idx: number[] = []
    for (let i = 0; i <= segs; i++) {
      const t = (i / segs) * Math.PI * 2
      const cs = Math.cos(t)
      const sn = Math.sin(t)
      data.push(cs * outer, 0, sn * outer, 0, 1, 0, i / segs, 0)
      data.push(cs * inner, 0, sn * inner, 0, 1, 0, i / segs, 1)
    }
    b.appendVerticesInterleaved(data)
    for (let i = 0; i < segs; i++) {
      const v = i * 2
      idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3)
    }
    b.appendIndices(idx)
    const rmesh = b.getMesh()
    b.updateMesh()
    return rmesh
  }

  /** A flat ribbon following a quadratic bezier on the floor plane. Points are world XZ. */
  private buildRibbonMesh(p0: vec3, c: vec3, p1: vec3, halfW: number): RenderMesh {
    const b = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3, normalized: true},
      {name: "texture0", components: 2},
    ])
    b.topology = MeshTopology.Triangles
    b.indexType = MeshIndexType.UInt16
    const SEG = 24
    const data: number[] = []
    const idx: number[] = []
    for (let i = 0; i <= SEG; i++) {
      const t = i / SEG
      const u = 1 - t
      const x = u * u * p0.x + 2 * u * t * c.x + t * t * p1.x
      const z = u * u * p0.z + 2 * u * t * c.z + t * t * p1.z
      const dx = 2 * u * (c.x - p0.x) + 2 * t * (p1.x - c.x)
      const dz = 2 * u * (c.z - p0.z) + 2 * t * (p1.z - c.z)
      const len = Math.max(1e-4, Math.hypot(dx, dz))
      const nx = -dz / len
      const nz = dx / len
      data.push(x + nx * halfW, 0, z + nz * halfW, 0, 1, 0, t, 0)
      data.push(x - nx * halfW, 0, z - nz * halfW, 0, 1, 0, t, 1)
    }
    b.appendVerticesInterleaved(data)
    for (let i = 0; i < SEG; i++) {
      const v = i * 2
      idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
    }
    b.appendIndices(idx)
    const rmesh = b.getMesh()
    b.updateMesh()
    return rmesh
  }

  private cellPos(cell: Cell): vec3 {
    return new vec3(
      GRID_CENTER.x + (cell.c - (GRID_N - 1) / 2) * SPACING,
      FLOOR_Y,
      GRID_CENTER.z + (cell.r - (GRID_N - 1) / 2) * SPACING,
    )
  }

  /** The hover ring and the four preview-curve lines (hidden until needed). */
  private buildAffordances(): void {
    this.ringObj = obj(this.root, "HoverRing")
    this.ringRmv = this.ringObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    this.ringRmv.mesh = this.buildRingMesh(RING_INNER, RING_OUTER, 40)
    this.ringRmv.mainMaterial = this.mat(new vec4(1, 1, 1, 0.9))
    this.ringObj.enabled = false

    this.previewRoot = obj(this.root, "PreviewCurve")
    for (let k = 0; k < 4; k++) {
      const line = obj(this.previewRoot, `Preview_${k}`, new vec3(0, FLOOR_Y + Y_STROKE - 0.2, 0))
      const rmv = line.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
      rmv.mainMaterial = this.mat(new vec4(1, 1, 1, 0.4))
      this.previewLines.push(rmv)
    }
    this.previewRoot.enabled = false
  }

  /** The four mirrored [start, control, end] curves for a stroke from a to b. */
  private strokeCurves(a: Cell, b: Cell): vec3[][] {
    const pa = this.cellPos(a)
    const pb = this.cellPos(b)
    const mid = pa.add(pb).uniformScale(0.5)
    const dir = pb.sub(pa)
    const perp = new vec3(-dir.z, 0, dir.x).normalize()   // the curve bulges to one side
    const ctrl = mid.add(perp.uniformScale(STROKE_BULGE))
    const cx = GRID_CENTER.x
    const cz = GRID_CENTER.z
    const xf: ((p: vec3) => vec3)[] = [
      (p) => p,
      (p) => new vec3(2 * cx - p.x, p.y, p.z),
      (p) => new vec3(p.x, p.y, 2 * cz - p.z),
      (p) => new vec3(2 * cx - p.x, p.y, 2 * cz - p.z),
    ]
    return xf.map((f) => [f(pa), f(ctrl), f(pb)])
  }

  private buildDots(): void {
    for (let r = 0; r < GRID_N; r++) {
      for (let c = 0; c < GRID_N; c++) {
        const cell = {r, c}
        const so = obj(this.dotsRoot, `Dot_${r}_${c}`)
        so.getTransform().setWorldPosition(this.cellPos(cell))

        const glowObj = obj(so, "Glow", new vec3(0, Y_DOT, 0))
        glowObj.getTransform().setLocalScale(new vec3(DOT_RADIUS * 2.4, 1, DOT_RADIUS * 2.4))
        const glow = glowObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
        glow.mesh = this.discMesh
        glow.mainMaterial = this.mat(new vec4(DOT_COLOR.x, DOT_COLOR.y, DOT_COLOR.z, 0))

        const coreObj = obj(so, "Core", new vec3(0, Y_DOT + 0.15, 0))
        coreObj.getTransform().setLocalScale(new vec3(DOT_RADIUS, 1, DOT_RADIUS))
        const core = coreObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
        core.mesh = this.discMesh
        core.mainMaterial = this.mat(new vec4(DOT_COLOR.x, DOT_COLOR.y, DOT_COLOR.z, 0))

        // Big, forgiving target: a sphere collider far larger than the 5 cm dot.
        const collider = so.createComponent("Physics.ColliderComponent") as ColliderComponent
        const sphere = Shape.createSphereShape()
        sphere.radius = DOT_HIT_RADIUS
        collider.shape = sphere

        so.createComponent(Interactable.getTypeName())
        const entry = {cell, so, core, glow, hover: false}
        this.dotInteractables.push(entry)

        const it = so.getComponent(Interactable.getTypeName()) as Interactable
        // onTriggerStart (not onTriggerEnd): a far-field pointer drifting off the collider
        // would otherwise miss the press.
        it.onTriggerStart.add(() => this.onDotPinched(cell))
        it.onHoverEnter.add(() => {entry.hover = true; this.hoverCell = cell})
        it.onHoverExit.add(() => {
          entry.hover = false
          if (this.hoverCell && this.hoverCell.r === cell.r && this.hoverCell.c === cell.c) this.hoverCell = null
        })
      }
    }
  }

  private buildHint(): void {
    const so = obj(this.root, "HintCard", HINT_POS)
    so.getTransform().setWorldRotation(facing(HINT_POS, new vec3(0, 0, 0)))
    this.hintText = so.createComponent("Component.Text") as Text
    this.hintText.text = "Pinch two dots"
    this.hintText.size = 80
    this.hintText.weight = 900
    this.hintText.depthTest = false
    this.hintText.horizontalAlignment = HorizontalAlignment.Center
    this.hintText.verticalAlignment = VerticalAlignment.Center
    this.hintText.horizontalOverflow = HorizontalOverflow.Overflow
    this.hintText.layoutRect = Rect.create(-30, 30, -4, 4)
    this.hintText.textFill.mode = TextFillMode.Solid
    this.hintText.textFill.color = new vec4(1, 1, 1, 0)
  }

  private buildPalette(): void {
    const pal = obj(this.root, "Palette", PALETTE_POS)
    pal.getTransform().setWorldRotation(facing(PALETTE_POS, new vec3(0, 0, 0)))
    pal.createComponent("Component.Canvas")

    const colX = (BTN_W + BTN_GAP) / 2
    const rowY = (BTN_H + BTN_GAP)
    const specs: {name: string; label: string; x: number; y: number; onTap: () => void; swatch?: number}[] = [
      {name: "Btn_RiceWhite", label: "Rice white", x: -colX, y: rowY, swatch: 0, onTap: () => this.chooseColor(0)},
      {name: "Btn_Turmeric", label: "Turmeric", x: -colX, y: 0, swatch: 1, onTap: () => this.chooseColor(1)},
      {name: "Btn_Kumkum", label: "Kumkum red", x: -colX, y: -rowY, swatch: 2, onTap: () => this.chooseColor(2)},
      {name: "Btn_Undo", label: "Undo", x: colX, y: rowY, onTap: () => this.undo()},
      {name: "Btn_Bloom", label: "Bloom", x: colX, y: 0, onTap: () => this.bloom()},
      {name: "Btn_Clear", label: "Clear", x: colX, y: -rowY, onTap: () => this.clear()},
      {name: "Btn_Lotus", label: "Lotus", x: -colX, y: -2 * rowY, onTap: () => this.setGuide(0)},
      {name: "Btn_Star", label: "Star", x: colX, y: -2 * rowY, onTap: () => this.setGuide(1)},
    ]
    for (const s of specs) {
      const host = obj(pal, s.name, new vec3(s.x, s.y, 0))
      const btn = host.createComponent(Button.getTypeName()) as Button
      btn.size = new vec3(BTN_W, BTN_H, 1)   // before init: the content reads it when it builds
      const label = obj(host, "Label", new vec3(s.swatch !== undefined ? 1.5 : 0, 0, 0.5))
      const t = label.createComponent("Component.Text") as Text
      t.text = s.label
      t.size = 44
      t.weight = 900
      t.depthTest = true
      t.horizontalAlignment = HorizontalAlignment.Center
      t.verticalAlignment = VerticalAlignment.Center
      t.horizontalOverflow = HorizontalOverflow.Overflow
      t.layoutRect = Rect.create(-BTN_W / 2 + 2, BTN_W / 2 - 2, -2, 2)
      t.textFill.mode = TextFillMode.Solid
      t.textFill.color = TEXT_DARK
      this.panelTexts.push(t)
      if (s.name === "Btn_Lotus") this.guideLabels.push({text: t, index: 0})
      if (s.name === "Btn_Star") this.guideLabels.push({text: t, index: 1})

      if (s.swatch !== undefined) {
        // A coloured disc beside the label; the chosen one is larger. A dark ring behind it keeps
        // Rice white visible on the light plate.
        const ring = obj(host, "SwatchRing", new vec3(-BTN_W / 2 + 2.6, 0, 0.45))
        ring.getTransform().setLocalRotation(quat.angleAxis(-Math.PI / 2, vec3.right()))
        const ringRmv = ring.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
        ringRmv.mesh = this.discMesh
        ringRmv.mainMaterial = this.mat(SWATCH_RING)
        this.swatchRings.push({so: ring, index: s.swatch})
        const d = obj(host, "Swatch", new vec3(-BTN_W / 2 + 2.6, 0, 0.5))
        d.getTransform().setLocalRotation(quat.angleAxis(-Math.PI / 2, vec3.right()))
        const rmv = d.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
        rmv.mesh = this.discMesh
        rmv.mainMaterial = this.mat(SWATCHES[s.swatch].color)
        this.swatchDiscs.push({so: d, rmv, index: s.swatch})
      }

      btn.onTriggerUp.add(() => s.onTap())
      const it = host.getComponent(Interactable.getTypeName()) as Interactable
      if (it) {
        it.onHoverEnter.add(() => {this.panelHovers++; this.panelTarget = 1})
        it.onHoverExit.add(() => {
          this.panelHovers = Math.max(0, this.panelHovers - 1)
          if (this.panelHovers === 0) this.panelTarget = 0.95
        })
      }
    }
    this.refreshSwatches()
  }

  // â”€â”€â”€ interaction logic â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  private onDotPinched(cell: Cell): void {
    if (this.dotsAlpha < 0.5 || this.blooming || this.bloomed) return
    if (this.selected === null) {
      this.selected = cell
      this.audioTap.play(1)
      return
    }
    const s = this.selected
    if (s.r === cell.r && s.c === cell.c) {
      this.selected = null   // pinching the same dot again deselects it
      return
    }
    const neighbouring = Math.abs(s.r - cell.r) + Math.abs(s.c - cell.c) === 1   // sides only
    if (!neighbouring) {
      this.selected = cell   // not a neighbour: just move the selection
      this.audioTap.play(1)
      return
    }
    this.selected = null
    this.addStroke(s, cell)
  }

  private chooseColor(i: number): void {
    this.colorIndex = i
    this.refreshSwatches()
    this.audioTap.play(1)
  }

  /** Pick a guided kolam (tap the active one again to go back to free drawing). */
  private setGuide(i: number): void {
    const next = this.guideIndex === i ? -1 : i
    this.guideIndex = -1
    this.clear()
    for (const m of this.guideMarks) for (const r of m.rmvs) r.getSceneObject().destroy()
    this.guideMarks = []
    this.guideIndex = next
    this.audioTap.play(1)
    for (const g of this.guideLabels) {
      g.text.text = g.index === next ? `[ ${PATTERNS[g.index].name} ]` : PATTERNS[g.index].name
    }
    if (next < 0) {
      this.hintText.text = "Pinch two dots"
      return
    }
    const cellXf: ((q: Cell) => Cell)[] = [
      (q) => q,
      (q) => ({r: q.r, c: GRID_N - 1 - q.c}),
      (q) => ({r: GRID_N - 1 - q.r, c: q.c}),
      (q) => ({r: GRID_N - 1 - q.r, c: GRID_N - 1 - q.c}),
    ]
    const seen = new Set<string>()
    for (const e of PATTERNS[next].quarter) {
      for (const f of cellXf) {
        const a = f({r: e[0], c: e[1]})
        const b = f({r: e[2], c: e[3]})
        const key = edgeKey(a, b)
        if (seen.has(key)) continue
        seen.add(key)
        const pa = this.cellPos(a)
        const pb = this.cellPos(b)
        const rmvs: RenderMeshVisual[] = []
        for (const t of [0.25, 0.5, 0.75]) {
          const p = pa.add(pb.sub(pa).uniformScale(t))
          const so = obj(this.guideRoot, `Guide_${key}_${t}`)
          so.getTransform().setWorldPosition(new vec3(p.x, FLOOR_Y + Y_DOT, p.z))
          so.getTransform().setLocalScale(new vec3(GUIDE_DOT_R, 1, GUIDE_DOT_R))
          const rmv = so.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
          rmv.mesh = this.discMesh
          rmv.mainMaterial = this.mat(GUIDE_FAINT)
          rmvs.push(rmv)
        }
        this.guideMarks.push({key, rmvs, lit: false})
      }
    }
    this.refreshGuide()
  }

  /** Light the traced segments, update the hint, and complete the kolam when all are lit. */
  private refreshGuide(): void {
    if (this.guideIndex < 0) return
    let lit = 0
    for (const m of this.guideMarks) {
      m.lit = this.edgeCounts.has(m.key)
      if (m.lit) lit++
    }
    const name = PATTERNS[this.guideIndex].name
    const total = this.guideMarks.length
    const done = total > 0 && lit === total
    if (done && !this.guideDone) {
      this.guideDone = true
      this.hintText.text = `${name} complete!`
      this.bloom()
    } else if (!done) {
      this.guideDone = false
      this.hintText.text = `Trace the ${name}  ${lit}/${total}`
    }
    this.hintTarget = 1
  }

  private refreshSwatches(): void {
    for (const s of this.swatchDiscs) {
      const k = s.index === this.colorIndex ? 1.4 : 0.9
      s.so.getTransform().setLocalScale(new vec3(k, k, k))
    }
    for (const r of this.swatchRings) {
      const k = (r.index === this.colorIndex ? 1.4 : 0.9) * 1.3
      r.so.getTransform().setLocalScale(new vec3(k, k, k))
    }
  }

  private addStroke(a: Cell, b: Cell): void {
    const key = edgeKey(a, b)
    if (this.edgeCounts.has(key) && this.strokes.some((s) => edgeKey(s.a, s.b) === key)) return   // already drawn

    // Four copies: as drawn, mirrored left-right, up-down, and 180 degrees around the centre.
    const curves = this.strokeCurves(a, b)
    const cellXf: ((q: Cell) => Cell)[] = [
      (q) => q,
      (q) => ({r: q.r, c: GRID_N - 1 - q.c}),
      (q) => ({r: GRID_N - 1 - q.r, c: q.c}),
      (q) => ({r: GRID_N - 1 - q.r, c: GRID_N - 1 - q.c}),
    ]

    this.strokeSerial++
    const group = obj(this.strokesRoot, `Stroke_${this.strokeSerial}`)
    const color = SWATCHES[this.colorIndex].color
    const stroke: Stroke = {a, b, colorIndex: this.colorIndex, group, lines: [], cores: [], glows: [], edges: [], pts: []}

    for (let k = 0; k < 4; k++) {
      const [p0, c, p1] = curves[k]
      const line = obj(group, `Line_${k}`)
      line.getTransform().setWorldPosition(new vec3(0, FLOOR_Y + Y_STROKE, 0))

      const glowObj = obj(line, "Glow", new vec3(0, -0.3, 0))
      const glow = glowObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
      glow.mesh = this.buildRibbonMesh(p0, c, p1, STROKE_HALF_W * 3.2)
      glow.mainMaterial = this.mat(new vec4(color.x, color.y, color.z, 0))
      glowObj.enabled = false

      const coreObj = obj(line, "Core")
      const core = coreObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
      core.mesh = this.buildRibbonMesh(p0, c, p1, STROKE_HALF_W)
      core.mainMaterial = this.mat(new vec4(color.x, color.y, color.z, 1))

      stroke.pts.push([p0, c, p1])
      stroke.lines.push(line)
      stroke.cores.push(core)
      stroke.glows.push(glow)

      const ek = edgeKey(cellXf[k](a), cellXf[k](b))
      stroke.edges.push(ek)
      this.edgeCounts.set(ek, (this.edgeCounts.get(ek) ?? 0) + 1)
    }
    this.strokes.push(stroke)
    this.hintTarget = 0   // the hint fades after the first stroke (free draw)
    this.refreshGuide()
  }

  private undo(): void {
    if (this.bloomed || this.blooming) this.unbloom()
    const s = this.strokes.pop()
    if (!s) return
    for (const ek of s.edges) {
      const n = (this.edgeCounts.get(ek) ?? 1) - 1
      if (n <= 0) this.edgeCounts.delete(ek)
      else this.edgeCounts.set(ek, n)
    }
    s.group.destroy()
    this.selected = null
    this.refreshGuide()
  }

  private clear(): void {
    for (const s of this.strokes) s.group.destroy()
    this.strokes = []
    this.edgeCounts.clear()
    this.selected = null
    this.unbloom()
    this.hintTarget = 1
    this.dotsTarget = 1
    this.guideDone = false
    this.refreshGuide()
  }

  private unbloom(): void {
    this.blooming = false
    this.bloomed = false
    this.bloomClock = 0
    for (const p of this.petals) p.so.destroy()
    this.petals = []
    for (const s of this.strokes) this.setGlow(s, 0)
    this.dotsTarget = 1
  }

  private bloom(): void {
    if (this.strokes.length === 0 || this.blooming || this.bloomed) return
    this.blooming = true
    this.bloomed = false
    this.bloomClock = 0
    this.selected = null
    this.audioBloom.play(1)
    this.dotsTarget = 0   // the dots fade away so only the kolam remains
    this.hintTarget = 0

    // Fill every enclosed cell (all four sides drawn) with petal colour.
    for (let r = 0; r < GRID_N - 1; r++) {
      for (let c = 0; c < GRID_N - 1; c++) {
        const sides = [
          edgeKey({r, c}, {r, c: c + 1}),
          edgeKey({r: r + 1, c}, {r: r + 1, c: c + 1}),
          edgeKey({r, c}, {r: r + 1, c}),
          edgeKey({r, c: c + 1}, {r: r + 1, c: c + 1}),
        ]
        if (!sides.every((k) => this.edgeCounts.has(k))) continue
        const center = this.cellPos({r, c}).add(this.cellPos({r: r + 1, c: c + 1})).uniformScale(0.5)
        const so = obj(this.petalsRoot, `Petal_${r}_${c}`)
        so.getTransform().setWorldPosition(new vec3(center.x, FLOOR_Y + Y_PETAL, center.z))
        so.getTransform().setLocalScale(new vec3(SPACING * 0.3, 1, SPACING * 0.3))
        const rmv = so.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
        rmv.mesh = this.discMesh
        rmv.mainMaterial = this.mat(new vec4(PETAL_COLOR.x, PETAL_COLOR.y, PETAL_COLOR.z, 0))
        this.petals.push({so, rmv})
      }
    }
  }

  /** k in 0..1: how strongly the strokes glow. */
  private setGlow(s: Stroke, k: number): void {
    for (let i = 0; i < s.cores.length; i++) {
      const col = SWATCHES[s.colorIndex].color
      const lift = k * 0.35
      s.cores[i].mainMaterial.mainPass.baseColor = new vec4(
        Math.min(1, col.x + lift), Math.min(1, col.y + lift), Math.min(1, col.z + lift), 1)
      s.glows[i].getSceneObject().enabled = k > 0.01
      s.glows[i].mainMaterial.mainPass.baseColor = new vec4(col.x, col.y, col.z, 0.55 * k)
    }
  }

  // â”€â”€â”€ per-frame â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  private update(dt: number): void {
    this.startClock += dt
    if (!this.startBellPlayed && this.startClock > 0.3) {
      this.startBellPlayed = true
      this.audioDot.play(1)   // the grid fades in with a soft bell
    }

    this.dotsAlpha = this.approach(this.dotsAlpha, this.dotsTarget, FADE_SPEED * dt)
    this.hintAlpha = this.approach(this.hintAlpha, this.hintTarget, FADE_SPEED * dt)
    this.panelAlpha = this.approach(this.panelAlpha, this.panelTarget, 3 * dt)

    const gridOn = this.dotsAlpha > 0.001
    this.dotsRoot.enabled = gridOn || this.dotsTarget > 0
    this.hintText.getSceneObject().enabled = this.hintAlpha > 0.001
    this.hintText.textFill.color = new vec4(1, 1, 1, this.hintAlpha)

    const pulse = 0.5 + 0.5 * Math.sin(this.startClock * 2.2)
    for (const d of this.dotInteractables) {
      const sel = this.selected !== null && this.selected.r === d.cell.r && this.selected.c === d.cell.c
      const k = sel ? 1.9 : d.hover ? 1.45 : 1
      const glowA = (sel ? 0.8 : d.hover ? 0.6 : 0.22 + 0.1 * pulse) * this.dotsAlpha
      const coreA = (sel || d.hover ? 1 : 0.9) * this.dotsAlpha
      const warm = sel ? 1 : d.hover ? 0.9 : 0
      d.core.mainMaterial.mainPass.baseColor = new vec4(1, DOT_COLOR.y + 0.05 * warm, DOT_COLOR.z + 0.18 * warm, coreA)
      d.glow.mainMaterial.mainPass.baseColor = new vec4(DOT_COLOR.x, DOT_COLOR.y, DOT_COLOR.z, glowA)
      d.core.getSceneObject().getTransform().setLocalScale(new vec3(DOT_RADIUS * k, 1, DOT_RADIUS * k))
      d.glow.getSceneObject().getTransform().setLocalScale(new vec3(DOT_RADIUS * 2.4 * k, 1, DOT_RADIUS * 2.4 * k))
    }

    this.updateAffordances(pulse)

    // Guide path: faint dots pulse gently; traced segments glow turmeric.
    for (const m of this.guideMarks) {
      const base = m.lit ? GUIDE_LIT : GUIDE_FAINT
      const a = m.lit ? base.w : base.w * (0.75 + 0.25 * pulse)
      for (const r of m.rmvs) r.mainMaterial.mainPass.baseColor = new vec4(base.x, base.y, base.z, a * this.dotsAlpha)
    }

    // Palette: dims until hovered.
    for (const t of this.panelTexts) {
      const c = t.textFill.color
      t.textFill.color = new vec4(c.x, c.y, c.z, this.panelAlpha)
    }
    for (const s of this.swatchDiscs) {
      const c = SWATCHES[s.index].color
      s.rmv.mainMaterial.mainPass.baseColor = new vec4(c.x, c.y, c.z, this.panelAlpha)
    }

    if (this.blooming) {
      this.bloomClock += dt
      const t = Math.min(1, this.bloomClock / BLOOM_SECONDS)
      const swell = Math.sin(Math.min(1, t * 1.4) * Math.PI)   // up then settle
      const glow = 0.55 + 0.45 * swell
      for (const s of this.strokes) this.setGlow(s, glow)
      const petalA = Math.min(1, t * 1.5) * 0.6
      for (const p of this.petals) {
        p.rmv.mainMaterial.mainPass.baseColor = new vec4(PETAL_COLOR.x, PETAL_COLOR.y, PETAL_COLOR.z, petalA)
      }
      if (t >= 1) {
        this.blooming = false
        this.bloomed = true
      }
    }
  }

  /** Hover ring on the targeted dot; preview of the curve once a dot is picked. */
  private updateAffordances(pulse: number): void {
    const live = this.dotsAlpha > 0.5 && !this.blooming && !this.bloomed
    const h = live ? this.hoverCell : null
    this.ringObj.enabled = h !== null
    if (h) {
      const p = this.cellPos(h)
      this.ringObj.getTransform().setWorldPosition(new vec3(p.x, FLOOR_Y + Y_DOT + 0.3, p.z))
      const k = 1 + 0.08 * pulse
      this.ringObj.getTransform().setLocalScale(new vec3(k, 1, k))
      const col = SWATCHES[this.colorIndex].color
      this.ringRmv.mainMaterial.mainPass.baseColor = new vec4(col.x, col.y, col.z, 0.95)
    }

    const s = live ? this.selected : null
    const show = s !== null && h !== null && Math.abs(s.r - h.r) + Math.abs(s.c - h.c) === 1
    this.previewRoot.enabled = show
    if (!show || s === null || h === null) {
      this.previewKey = ""
      return
    }
    const key = `${s.r},${s.c}>${h.r},${h.c}`
    if (key !== this.previewKey) {
      this.previewKey = key
      const curves = this.strokeCurves(s, h)
      for (let k = 0; k < 4; k++) {
        const [p0, c, p1] = curves[k]
        this.previewLines[k].mesh = this.buildRibbonMesh(p0, c, p1, STROKE_HALF_W * 0.8)
      }
    }
    const col = SWATCHES[this.colorIndex].color
    for (const l of this.previewLines) {
      l.mainMaterial.mainPass.baseColor = new vec4(col.x, col.y, col.z, 0.3 + 0.2 * pulse)
    }
  }

  private approach(v: number, target: number, step: number): number {
    if (v < target) return Math.min(target, v + step)
    return Math.max(target, v - step)
  }

  // â”€â”€â”€ read-only state for tests and tooling â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  /** Number of user strokes (each is drawn as four mirrored lines). */
  strokeCount(): number {return this.strokes.length}
  /** Total visible line meshes across all strokes. */
  lineCount(): number {return this.strokes.reduce((n, s) => n + s.lines.length, 0)}
  lastStrokeColor(): vec4 | null {
    const s = this.strokes[this.strokes.length - 1]
    return s ? s.cores[0].mainMaterial.mainPass.baseColor : null
  }
  /** Colours of the four lines of the last stroke. */
  lastStrokeColors(): vec4[] {
    const s = this.strokes[this.strokes.length - 1]
    return s ? s.cores.map((c) => c.mainMaterial.mainPass.baseColor) : []
  }
  /** [start, control, end] world points of each line of the last stroke. */
  lastStrokePoints(): vec3[][] {
    const s = this.strokes[this.strokes.length - 1]
    return s ? s.pts : []
  }
  currentColorName(): string {return SWATCHES[this.colorIndex].name}
  dotsVisible(): boolean {return this.dotsRoot.enabled && this.dotsAlpha > 0.05}
  dotsAlphaValue(): number {return this.dotsAlpha}
  hintVisible(): boolean {return this.hintText.getSceneObject().enabled && this.hintAlpha > 0.05}
  isBlooming(): boolean {return this.blooming}
  hasBloomed(): boolean {return this.bloomed}
  isGlowing(): boolean {
    return this.strokes.length > 0 && this.strokes.every((s) => s.glows.every((g) => g.getSceneObject().enabled))
  }
  petalCount(): number {return this.petals.length}
  bloomSoundPlaying(): boolean {return this.audioBloom.isPlaying()}
  selectedCell(): Cell | null {return this.selected}
  gridCenter(): vec3 {return GRID_CENTER}
  guideName(): string {return this.guideIndex < 0 ? "" : PATTERNS[this.guideIndex].name}
  guideTotal(): number {return this.guideMarks.length}
  guideLit(): number {return this.guideMarks.filter((m) => m.lit).length}
  guideComplete(): boolean {return this.guideDone}
  hintString(): string {return this.hintText.text}
  ringVisible(): boolean {return this.ringObj.enabled}
  previewVisible(): boolean {return this.previewRoot.enabled}
}
