import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { extractApiError } from '../../services/api'
import './AuthPage.css'

function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const errors = {}
    if (!fullName.trim()) errors.fullName = 'Full name is required.'
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }
    if (!password || password.length < 8) {
      errors.password = 'Password must be at least 8 characters.'
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.'
    }
    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      })
      navigate('/about-you')
    } catch (err) {
      const apiErr = extractApiError(err, 'Registration failed.')
      setFormError(apiErr.message)
      setFieldErrors(apiErr.fieldErrors || {})
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-card__eyebrow">Niyutam Business Verification</p>
        <h1 className="auth-card__title">Create account</h1>
        <p className="auth-card__subtitle">
          Start your business verification and save your progress at any step.
        </p>

        <form className="auth-card__form" onSubmit={handleSubmit} noValidate>
          {formError ? <div className="business-form__alert business-form__alert--error">{formError}</div> : null}

          <div>
            <label className="business-form__label" htmlFor="reg-fullname">
              Full name
            </label>
            <input
              id="reg-fullname"
              type="text"
              className={`business-form__control ${fieldErrors.fullName ? 'is-invalid' : ''}`}
              placeholder="e.g., Aarav Mehta"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {fieldErrors.fullName ? <p className="business-form__error">{fieldErrors.fullName}</p> : null}
          </div>

          <div>
            <label className="business-form__label" htmlFor="reg-email">
              Work email
            </label>
            <input
              id="reg-email"
              type="email"
              className={`business-form__control ${fieldErrors.email ? 'is-invalid' : ''}`}
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {fieldErrors.email ? <p className="business-form__error">{fieldErrors.email}</p> : null}
          </div>

          <div>
            <label className="business-form__label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              className={`business-form__control ${fieldErrors.password ? 'is-invalid' : ''}`}
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {fieldErrors.password ? <p className="business-form__error">{fieldErrors.password}</p> : null}
          </div>

          <div>
            <label className="business-form__label" htmlFor="reg-confirm">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type="password"
              className={`business-form__control ${fieldErrors.confirmPassword ? 'is-invalid' : ''}`}
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {fieldErrors.confirmPassword ? (
              <p className="business-form__error">{fieldErrors.confirmPassword}</p>
            ) : null}
          </div>

          <button type="submit" className="auth-card__submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account and start'}
          </button>
        </form>

        <p className="auth-card__footer">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage
