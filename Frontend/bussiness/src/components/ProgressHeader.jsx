import { useNavigate } from 'react-router-dom'
import VerificationSteps from './VerificationSteps'
import { STEP_DEFINITIONS } from '../../utils/countriesData'
import './ProgressHeader.css'

const PART_META = [
  { id: 'verify', title: 'Part 1: Get verified' },
  { id: 'present', title: 'Part 2: Present your house' },
]

function ProgressHeader({ activeStepId, completedSteps = [] }) {
  const navigate = useNavigate()
  const completedSet = new Set(completedSteps)

  const parts = PART_META.map((part) => ({
    ...part,
    steps: STEP_DEFINITIONS.filter((s) => s.partId === part.id).map((step) => {
      let status = 'pending'
      if (step.id === activeStepId) {
        status = 'current'
      } else if (completedSet.has(step.id)) {
        status = 'complete'
      }
      return { ...step, status }
    }),
  }))

  return (
    <header className="progress-header">
      <div className="progress-header__scroller">
        <div className="progress-header__track">
          {parts.map((part) => (
            <section
              key={part.id}
              className={`progress-header__part progress-header__part--${part.id}`}
              aria-label={part.title}
            >
              <h2 className="progress-header__title">{part.title}</h2>
              <VerificationSteps steps={part.steps} onSelectStep={(step) => navigate(step.path)} />
            </section>
          ))}
        </div>
      </div>
    </header>
  )
}

export default ProgressHeader
