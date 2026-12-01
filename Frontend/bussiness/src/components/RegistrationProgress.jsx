import './RegistrationProgress.css'

function RegistrationProgress({ current = 1, total = 4 }) {
  const radius = 11
  const circumference = 2 * Math.PI * radius
  const filled = circumference * (current / total)

  return (
    <div className="registration-progress">
      <svg
        className="registration-progress__ring"
        width="32"
        height="32"
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
        <circle cx="16" cy="16" r={radius} fill="none" stroke="#ddd6ce" strokeWidth="2.5" />
        <circle
          cx="16"
          cy="16"
          r={radius}
          fill="none"
          stroke="#3c2a1e"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference - filled}`}
          transform="rotate(-90 16 16)"
        />
      </svg>
      <p className="registration-progress__label">
        {current} of {total} steps
      </p>
    </div>
  )
}

export default RegistrationProgress
