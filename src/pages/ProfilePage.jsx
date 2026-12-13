import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFinance } from '../context/useFinance.js'
import { Modal, Notice, PageHeading } from '../components/Shared.jsx'

function ProfileForm({ profile, onCancel, onSave }) {
  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Enter your full name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    onSave({ name: name.trim(), email: email.trim() })
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <label className="field">
        <span>Full name</span>
        <input onChange={(event) => setName(event.target.value)} required value={name} />
      </label>
      <label className="field">
        <span>Email address</span>
        <input onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
      </label>
      <Notice>{error}</Notice>
      <div className="form-actions">
        <button className="button button-outline" onClick={onCancel} type="button">Cancel</button>
        <button className="button button-primary" type="submit">Save</button>
      </div>
    </form>
  )
}

function ProfilePage() {
  const navigate = useNavigate()
  const { profile, currency, setCurrency, updateProfile } = useFinance()
  const [editing, setEditing] = useState(false)
  const [selectedCurrency, setSelectedCurrency] = useState(currency)
  const [notice, setNotice] = useState('')

  return (
    <>
      <PageHeading
        description="Manage your personal information and account settings."
        title="Profile & Settings"
      />
      <Notice tone="success">{notice}</Notice>
      <section className="panel profile-section">
        <div className="panel-heading">
          <h2>Personal information</h2>
          <button className="button button-outline" onClick={() => setEditing(true)} type="button">Edit profile</button>
        </div>
        <div className="profile-fields">
          <label className="field">
            <span>Full name</span>
            <input readOnly value={profile.name} />
          </label>
          <label className="field">
            <span>Email address</span>
            <input readOnly value={profile.email} />
          </label>
        </div>
      </section>

      <section className="panel profile-section account-settings">
        <h2>Account settings</h2>
        <div className="currency-setting">
          <label className="field">
            <span>Display currency</span>
            <select onChange={(event) => setSelectedCurrency(event.target.value)} value={selectedCurrency}>
              <option value="KZT">KZT — Kazakhstani tenge</option>
              <option value="USD">USD — US dollar</option>
              <option value="EUR">EUR — Euro</option>
            </select>
          </label>
          <button
            className="button button-primary"
            onClick={() => {
              setCurrency(selectedCurrency)
              setNotice('Currency preference saved.')
            }}
            type="button"
          >
            Save
          </button>
        </div>
        <p>Balances, budgets and goals are shown in {currency === 'KZT' ? 'tenge' : currency} by default.</p>
      </section>

      <section className="panel signout-section">
        <span>Sign out of your SpendWise account</span>
        <button className="button button-outline" onClick={() => navigate('/signin')} type="button">Sign out</button>
      </section>

      {editing && (
        <Modal onClose={() => setEditing(false)} title="Edit profile">
          <ProfileForm
            onCancel={() => setEditing(false)}
            onSave={(values) => {
              updateProfile(values)
              setEditing(false)
              setNotice('Profile updated.')
            }}
            profile={profile}
          />
        </Modal>
      )}
    </>
  )
}

export default ProfilePage
