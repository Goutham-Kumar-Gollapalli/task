import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useRegistration } from '../../context/RegistrationContext'
import './TopUtilityBar.css'

function TopUtilityBar() {
  const { user, logout } = useAuth()
  const { verification } = useRegistration()
  const navigate = useNavigate()
  const location = useLocation()

  if (!user) return null

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="top-utility">
      <div className="top-utility__inner">
        <div className="top-utility__left">
          <Link to={user.role === 'ADMIN' ? '/admin' : '/about-you'} className="top-utility__brand">
            Niyutam Business Onboarding
          </Link>
          {verification?.status ? (
            <span className={`status-badge status-badge--${verification.status}`}>
              {verification.status.replace('_', ' ')}
            </span>
          ) : null}
        </div>
        <div className="top-utility__right">
          {user.role === 'ADMIN' && location.pathname !== '/admin' ? (
            <Link to="/admin" className="top-utility__link">
              Admin Console
            </Link>
          ) : null}
          {user.role === 'ADMIN' && location.pathname === '/admin' ? (
            <span className="status-badge">ADMIN</span>
          ) : null}
          <span className="top-utility__email">{user.email}</span>
          <button type="button" className="top-utility__link" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}

export default TopUtilityBar
