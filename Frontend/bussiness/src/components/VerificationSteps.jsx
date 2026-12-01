import './VerificationSteps.css'

function VerificationSteps({ steps, onSelectStep }) {
  return (
    <ol className="verification-steps">
      {steps.map((step) => (
        <li
          key={step.id}
          className={`verification-step verification-step--${step.status}`}
          aria-current={step.status === 'current' ? 'step' : undefined}
        >
          {onSelectStep ? (
            <button
              type="button"
              className="verification-step__btn"
              onClick={() => onSelectStep(step)}
            >
              <span className="verification-step__bar" />
              <span className="verification-step__label">{step.label}</span>
            </button>
          ) : (
            <>
              <span className="verification-step__bar" />
              <span className="verification-step__label">{step.label}</span>
            </>
          )}
        </li>
      ))}
    </ol>
  )
}

export default VerificationSteps
