import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { extractApiError } from '../../services/api'
import './AuthPage.css'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.')
      return
    }

    setSubmitting(true)
    try {
      const user = await login({ email: email.trim(), password })
      if (user.role === 'ADMIN') {
        navigate('/admin')
      } else {
        navigate('/about-you')
      }
    } catch (err) {
      const { message } = extractApiError(err, 'Invalid email or password.')
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-card__eyebrow">Niyutam Business Verification</p>
        <h1 className="auth-card__title">Sign in</h1>
        <p className="auth-card__subtitle">
          Resume your business registration or review verification progress.
        </p>

        <form className="auth-card__form" onSubmit={handleSubmit} noValidate>
          {error ? <div className="business-form__alert business-form__alert--error">{error}</div> : null}

          <div>
            <label className="business-form__label" htmlFor="login-email">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              className="business-form__control"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div>
            <label className="business-form__label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="business-form__control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="auth-card__submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-card__footer">
          New business applicant? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  )
}

export default LoginPage
