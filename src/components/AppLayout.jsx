import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useFinance } from '../context/useFinance.js'
import FigmaIcon from './FigmaIcon.jsx'
import { Notice } from './Shared.jsx'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/transactions', label: 'Transactions', icon: 'transactions' },
  { to: '/budgets', label: 'Budgets', icon: 'budgets' },
  { to: '/goals', label: 'Goals', icon: 'goals' },
  { to: '/profile', label: 'Profile & Settings', icon: 'profile' },
]

function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { profile } = useFinance()
  const [storageError, setStorageError] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const pageTitle =
    navigation.find((item) => location.pathname.startsWith(item.to))?.label || 'Dashboard'

  useEffect(() => {
    const handleStorageError = (event) => setStorageError(event.detail)
    window.addEventListener('spendwise-storage-error', handleStorageError)
    return () => window.removeEventListener('spendwise-storage-error', handleStorageError)
  }, [])

  return (
    <div className="app-shell">
      <aside aria-label="Main navigation" className="sidebar">
        <NavLink aria-label="SpendWise dashboard" className="sidebar-brand" to="/dashboard">
          <span>
            <strong>SpendWise</strong>
            <small>WORKSPACE</small>
          </span>
        </NavLink>
        <nav className="sidebar-navigation">
          {navigation.map(({ to, label, icon }) => (
            <NavLink
              aria-label={label}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              key={to}
              title={label}
              to={to}
            >
              <FigmaIcon name={icon} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <span className="topbar-page-title">{pageTitle}</span>
          <div className="topbar-actions">
            <div className="notification-wrap">
              <button
                aria-expanded={notificationsOpen}
                aria-label="Notifications"
                className="icon-button notification-button"
                onClick={() => setNotificationsOpen((open) => !open)}
                type="button"
              >
                <FigmaIcon name="bell" />
              </button>
              {notificationsOpen && (
                <div className="notification-popover">
                  <strong>You’re all caught up</strong>
                  <span>No new notifications.</span>
                </div>
              )}
            </div>
            <button
              className="profile-menu-button"
              onClick={() => navigate('/profile')}
              type="button"
            >
              <FigmaIcon name="profileSmall" />
              <span>{profile.name}</span>
              <FigmaIcon name="chevron" />
            </button>
          </div>
        </header>

        <nav aria-label="Mobile navigation" className="mobile-navigation">
          {navigation.map(({ to, label, icon }) => (
            <NavLink
              aria-label={label}
              className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}
              key={to}
              to={to}
            >
              <FigmaIcon name={icon} />
              <span>{label === 'Dashboard' ? 'Home' : label === 'Transactions' ? 'Activity' : label === 'Profile & Settings' ? 'Profile' : label}</span>
            </NavLink>
          ))}
        </nav>

        <main className="page-content">
          <Outlet />
          <Notice tone="error">{storageError}</Notice>
        </main>
      </div>
    </div>
  )
}

export default AppLayout
