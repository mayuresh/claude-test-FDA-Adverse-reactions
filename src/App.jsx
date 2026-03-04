import { useState } from 'react'
import ReactionChart from './components/ReactionChart'
import DrugChart from './components/DrugChart'
import GenderChart from './components/GenderChart'

export default function App() {
  const [selectedReaction, setSelectedReaction] = useState(null)
  const [selectedDrug, setSelectedDrug] = useState(null)

  const handleSelectReaction = (reaction) => {
    setSelectedReaction(reaction)
    setSelectedDrug(null)
  }

  return (
    <>
      <h1>FDA Drug Adverse Reactions</h1>
      <div className="panels">
        <ReactionChart selected={selectedReaction} onSelect={handleSelectReaction} />
        {selectedReaction && (
          <DrugChart
            reaction={selectedReaction}
            selected={selectedDrug}
            onSelect={setSelectedDrug}
          />
        )}
        {selectedReaction && selectedDrug && (
          <GenderChart reaction={selectedReaction} drug={selectedDrug} />
        )}
      </div>
    </>
  )
}
