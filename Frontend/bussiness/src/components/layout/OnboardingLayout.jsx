import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopUtilityBar from '../common/TopUtilityBar'
import ProgressHeader from '../ProgressHeader'
import RegistrationProgress from '../RegistrationProgress'
import BottomNavigation from '../BottomNavigation'
import HelpModal from '../modals/HelpModal'
import { useRegistration } from '../../context/RegistrationContext'
import { STEP_DEFINITIONS } from '../../utils/countriesData'
import '../../pages/BusinessDetailsPage.css'

function OnboardingLayout({
  stepId,
  title,
  progressCurrent,
  progressTotal,
  estimatedTime,
  formId,
  onSaveLater,
  saving = false,
  continueLabel = 'Save and continue',
  onContinueClick,
  hideSaveLater = false,
  children,
}) {
  const navigate = useNavigate()
  const { verification } = useRegistration()
  const [helpOpen, setHelpOpen] = useState(false)

  const currentIdx = STEP_DEFINITIONS.findIndex((s) => s.id === stepId)
  const prevStep = currentIdx > 0 ? STEP_DEFINITIONS[currentIdx - 1] : null
  const isLocked =
    verification?.status === 'SUBMITTED' ||
    verification?.status === 'UNDER_REVIEW' ||
    verification?.status === 'APPROVED'

  function handleBack() {
    if (prevStep) {
      navigate(prevStep.path)
    } else {
      navigate('/about-you')
    }
  }

  return (
    <div className="business-page">
      <TopUtilityBar />
      <ProgressHeader
        activeStepId={stepId}
        completedSteps={verification?.completedSteps || []}
      />
      <main className="business-page__main">
        <section className="business-page__intro" aria-labelledby={`${stepId}-heading`}>
          <h1 id={`${stepId}-heading`}>{title}</h1>
          <RegistrationProgress current={progressCurrent} total={progressTotal} />
          <p className="business-page__time">This should take about {estimatedTime}.</p>
          {verification?.status === 'REJECTED' && verification.adminRemarks ? (
            <div className="business-form__alert business-form__alert--error" style={{ marginTop: 20 }}>
              <strong>Changes requested:</strong> {verification.adminRemarks}
            </div>
          ) : null}
          {isLocked ? (
            <div className="business-form__alert business-form__alert--warning" style={{ marginTop: 20 }}>
              Application status is <strong>{verification.status.replace('_', ' ')}</strong>. Editing is locked while under review.
            </div>
          ) : null}
          <a
            className="business-page__help"
            href="#get-help"
            onClick={(event) => {
              event.preventDefault()
              setHelpOpen(true)
            }}
          >
            Get help
          </a>
        </section>

        <div style={{ minWidth: 0 }}>{children}</div>
      </main>
      <BottomNavigation
        formId={formId}
        onBack={handleBack}
        hideBack={!prevStep}
        onSaveLater={onSaveLater}
        hideSaveLater={hideSaveLater || isLocked}
        continueLabel={continueLabel}
        onContinueClick={onContinueClick}
        saving={saving}
        disabled={isLocked && Boolean(formId)}
      />
      <HelpModal isOpen={helpOpen} stepId={stepId} onClose={() => setHelpOpen(false)} />
    </div>
  )
}

export default OnboardingLayout
