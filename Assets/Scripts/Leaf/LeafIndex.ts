import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {Crit1StartGridLeafScenario} from "./Crit1StartGridLeafScenario"
import {Crit2MirrorStrokeLeafScenario} from "./Crit2MirrorStrokeLeafScenario"
import {Crit3UndoLeafScenario} from "./Crit3UndoLeafScenario"
import {Crit4TurmericLeafScenario} from "./Crit4TurmericLeafScenario"
import {Crit5BloomLeafScenario} from "./Crit5BloomLeafScenario"
import {Crit6GuidedKolamLeafScenario} from "./Crit6GuidedKolamLeafScenario"
import {Crit7AffordanceLeafScenario} from "./Crit7AffordanceLeafScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "crit1-start-grid", typename: Crit1StartGridLeafScenario.getTypeName()},
    {id: "crit2-mirror-stroke", typename: Crit2MirrorStrokeLeafScenario.getTypeName()},
    {id: "crit3-undo", typename: Crit3UndoLeafScenario.getTypeName()},
    {id: "crit4-turmeric", typename: Crit4TurmericLeafScenario.getTypeName()},
    {id: "crit5-bloom", typename: Crit5BloomLeafScenario.getTypeName()},
    {id: "crit6-guided-kolam", typename: Crit6GuidedKolamLeafScenario.getTypeName()},
    {id: "crit7-affordances", typename: Crit7AffordanceLeafScenario.getTypeName()},
  ]
}
