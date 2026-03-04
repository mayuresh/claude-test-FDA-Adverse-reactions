/**
 * App.jsx
 *
 * Root component and single source of truth for drill-down state.
 *
 * The UI has three levels that appear progressively side-by-side:
 *   Level 1 (always visible)  — ReactionChart: top 10 adverse reactions
 *   Level 2 (reaction chosen) — DrugChart:     top 10 drugs for that reaction
 *   Level 3 (drug chosen)     — GenderChart:   gender split for reaction+drug pair
 *
 * State:
 *   selectedReaction — the reaction the user clicked in Level 1 (or null)
 *   selectedDrug     — the drug the user clicked in Level 2 (or null)
 *
 * When a new reaction is selected, selectedDrug is reset to null so that
 * any previously open Level 3 panel is dismissed.
 */
import { useState } from 'react'
import ReactionChart from './components/ReactionChart'
import DrugChart from './components/DrugChart'
import GenderChart from './components/GenderChart'

export default function App() {
  const [selectedReaction, setSelectedReaction] = useState(null)
  const [selectedDrug, setSelectedDrug] = useState(null)

  // Handles a click on a reaction bar — opens Level 2 and closes Level 3
  const handleSelectReaction = (reaction) => {
    setSelectedReaction(reaction)
    setSelectedDrug(null)
  }

  return (
    <>
      <h1>FDA Drug Adverse Reactions</h1>

      {/* Panels flex side-by-side; each panel mounts only when its data is selected */}
      <div className="panels">
        {/* Level 1 — always rendered; highlights the currently selected reaction */}
        <ReactionChart selected={selectedReaction} onSelect={handleSelectReaction} />

        {/* Level 2 — mounts when a reaction is selected; re-fetches when reaction changes */}
        {selectedReaction && (
          <DrugChart
            reaction={selectedReaction}
            selected={selectedDrug}
            onSelect={setSelectedDrug}
          />
        )}

        {/* Level 3 — mounts only when both a reaction and a drug are selected */}
        {selectedReaction && selectedDrug && (
          <GenderChart reaction={selectedReaction} drug={selectedDrug} />
        )}
      </div>
    </>
  )
}
