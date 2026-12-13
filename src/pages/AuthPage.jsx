import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFinance } from '../context/useFinance.js'
import { Notice } from '../components/Shared.jsx'

function AuthPage({ mode }) {
  const navigate = useNavigate()
  const { profile, updateProfile } = useFinance()
  const isSignup = mode === 'signup'
  const [name, setName] = useState(isSignup ? profile.name : '')
  const [email, setEmail] = useState(isSignup ? profile.email : '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const submit = (event) => {
    event.preventDefault()
    setError('')
    if (isSignup && !name.trim()) {
      setError('Enter your full name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (isSignup && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (isSignup) updateProfile({ name: name.trim(), email: email.trim() })
    navigate('/dashboard')
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link className="auth-brand" to="/dashboard">SpendWise</Link>
        <Link className="button button-outline" to={isSignup ? '/signin' : '/signup'}>
          {isSignup ? 'Sign in' : 'Create account'}
        </Link>
      </header>
      <main className="auth-main">
        <section className="panel auth-card">
          <h1>{isSignup ? 'Create your account' : 'Sign in to SpendWise'}</h1>
          <p>Track your spending and plan your monthly budget.</p>
          <Notice>{error}</Notice>
          <Notice tone="success">{notice}</Notice>
          <form className="form-stack" onSubmit={submit}>
            {isSignup && (
              <label className="field">
                <span>Full name</span>
                <input autoComplete="name" onChange={(event) => setName(event.target.value)} required value={name} />
              </label>
            )}
            <label className="field">
              <span>Email address</span>
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                minLength="8"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            {isSignup && (
              <label className="field">
                <span>Confirm password</span>
                <input
                  autoComplete="new-password"
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  type="password"
                  value={confirmPassword}
                />
              </label>
            )}
            {!isSignup && (
              <button
                className="button button-text forgot-password"
                onClick={() => setNotice('Password reset is not connected in this local demo.')}
                type="button"
              >
                Forgot password?
              </button>
            )}
            <button className="button button-primary auth-submit" type="submit">
              {isSignup ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <div className="auth-switch">
            {isSignup ? 'Already have an account?' : 'New to SpendWise?'}
            <Link to={isSignup ? '/signin' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</Link>
          </div>
        </section>
      </main>
    </div>
  )
}

export default AuthPage
