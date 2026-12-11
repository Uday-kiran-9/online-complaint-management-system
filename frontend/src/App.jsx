import { useEffect, useState } from 'react'
import './App.css'
import AdminDashboard from './AdminDashboard'
import OfficerDashboard from './OfficerDashboard'
import PortalShell from './PortalShell'

const categories = [
  'Roads and Transport',
  'Water Supply',
  'Electricity',
  'Sanitation',
  'Public Safety',
  'Other',
]

const publicNavigation = [
  { href: '#account', label: 'Sign in or register' },
  { href: '#track-complaint', label: 'Track a complaint' },
]

const citizenNavigation = [
  { href: '#citizen-dashboard', label: 'Dashboard' },
  { href: '#submit-complaint', label: 'Submit complaint' },
  { href: '#my-complaints', label: 'My complaints' },
  { href: '#track-complaint', label: 'Track complaint' },
]

const adminNavigation = [
  { href: '#admin-overview', label: 'Overview' },
  { href: '#admin-officers', label: 'Officers' },
  { href: '#admin-complaints', label: 'Complaints' },
]

const officerNavigation = [
  { href: '#officer-queue', label: 'Assigned complaints' },
]

function App() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submittedComplaint, setSubmittedComplaint] = useState(null)

  const [trackingNumber, setTrackingNumber] = useState('')
  const [tracking, setTracking] = useState(false)
  const [trackingError, setTrackingError] = useState('')
  const [trackedComplaint, setTrackedComplaint] = useState(null)

  const [myComplaints, setMyComplaints] = useState([])
  const [loadingMyComplaints, setLoadingMyComplaints] = useState(false)
  const [myComplaintsError, setMyComplaintsError] = useState('')

  const [accountMode, setAccountMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [csrfToken, setCsrfToken] = useState(null)
  const [account, setAccount] = useState(null)
  const [authBusy, setAuthBusy] = useState(false)
  const [authMessage, setAuthMessage] = useState('')

  useEffect(() => {
    async function loadSession() {
      try {
        const csrfResponse = await fetch('/api/auth/csrf')
        if (csrfResponse.ok) {
          setCsrfToken(await csrfResponse.json())
        }

        const accountResponse = await fetch('/api/auth/me')
        if (accountResponse.ok) {
          setAccount(await accountResponse.json())
        }
      } catch {
        setAuthMessage('Unable to check login status. Check that the backend is running.')
      }
    }

    loadSession()
  }, [])

  async function refreshCsrfToken() {
    const response = await fetch('/api/auth/csrf')
    if (!response.ok) {
      throw new Error('Could not get security token')
    }

    const token = await response.json()
    setCsrfToken(token)
    return token
  }

  function handleComplaintChange(event) {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setSubmitError('')
    setSubmittedComplaint(null)

    try {
      const token = csrfToken || await refreshCsrfToken()

      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          [token.headerName]: token.token,
        },
        body: JSON.stringify(form),
      })

      if (response.status === 401) {
        throw new Error('Please sign in before submitting a complaint.')
      }
      if (!response.ok) {
        throw new Error('Could not submit complaint')
      }

      const createdComplaint = await response.json()
      setSubmittedComplaint(createdComplaint)
      setTrackingNumber(createdComplaint.trackingNumber)
      setForm({ title: '', description: '', category: '' })
      setMyComplaintsError('')
    } catch (error) {
      setSubmitError(
        error.message === 'Please sign in before submitting a complaint.'
          ? error.message
          : 'Unable to submit complaint. Check that the backend is running and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleTrack(event) {
    event.preventDefault()
    setTracking(true)
    setTrackingError('')
    setTrackedComplaint(null)

    try {
      const code = encodeURIComponent(trackingNumber.trim())
      const response = await fetch(`/api/complaints/track/${code}`)

      if (response.status === 404) {
        setTrackingError('No complaint found. Check the tracking number and try again.')
        return
      }

      if (!response.ok) {
        throw new Error('Could not look up complaint')
      }

      setTrackedComplaint(await response.json())
    } catch {
      setTrackingError('Unable to look up the complaint. Check that the backend is running and try again.')
    } finally {
      setTracking(false)
    }
  }

  async function handleLoadMyComplaints() {
    setLoadingMyComplaints(true)
    setMyComplaintsError('')

    try {
      const response = await fetch('/api/complaints/mine')

      if (response.status === 401) {
        throw new Error('Your sign-in session has ended. Please sign in again.')
      }
      if (!response.ok) {
        throw new Error('Unable to load your complaints.')
      }

      setMyComplaints(await response.json())
    } catch (error) {
      setMyComplaintsError(error.message)
    } finally {
      setLoadingMyComplaints(false)
    }
  }

  async function handleLogin(event) {
    event.preventDefault()
    setAuthBusy(true)
    setAuthMessage('')

    try {
      const token = csrfToken || await refreshCsrfToken()
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          [token.headerName]: token.token,
        },
        body: new URLSearchParams(loginForm),
      })

      if (!response.ok) {
        setAuthMessage('Login failed. Check your email and password, then try again.')
        return
      }

      await refreshCsrfToken()

      const accountResponse = await fetch('/api/auth/me')
      if (!accountResponse.ok) {
        throw new Error('Could not load account')
      }

      setAccount(await accountResponse.json())
      setLoginForm({ email: '', password: '' })
      setMyComplaints([])
      setAuthMessage('You are signed in.')
    } catch {
      setAuthMessage('Unable to sign in. Check that the backend is running and try again.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleRegister(event) {
    event.preventDefault()
    setAuthBusy(true)
    setAuthMessage('')

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: loginForm.email.trim(),
          password: loginForm.password,
        }),
      })

      if (response.status === 409) {
        setAuthMessage('An account with that email already exists. Try signing in instead.')
        return
      }

      if (!response.ok) {
        setAuthMessage('Registration failed. Check the details and make sure your password has at least 12 characters.')
        return
      }

      setLoginForm((current) => ({ ...current, password: '' }))
      setFullName('')
      setAccountMode('login')
      setAuthMessage('Account created. Sign in with your email and password.')
    } catch {
      setAuthMessage('Unable to create your account. Check that the backend is running and try again.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleLogout() {
    setAuthBusy(true)
    setAuthMessage('')

    try {
      const token = csrfToken || await refreshCsrfToken()
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { [token.headerName]: token.token },
      })

      if (!response.ok) {
        throw new Error('Logout failed')
      }

      setAccount(null)
      setMyComplaints([])
      await refreshCsrfToken()
      setAuthMessage('You are signed out.')
    } catch {
      setAuthMessage('Unable to sign out. Please try again.')
    } finally {
      setAuthBusy(false)
    }
  }

  if (account?.role === 'ADMIN') {
    return (
      <PortalShell
        account={account}
        navigation={adminNavigation}
        onLogout={handleLogout}
        authBusy={authBusy}
      >
        <div id="admin-overview">
          <AdminDashboard
            csrfToken={csrfToken}
            refreshCsrfToken={refreshCsrfToken}
          />
        </div>
      </PortalShell>
    )
  }

  if (account?.role === 'OFFICER') {
    return (
      <PortalShell
        account={account}
        navigation={officerNavigation}
        onLogout={handleLogout}
        authBusy={authBusy}
      >
        <OfficerDashboard
          csrfToken={csrfToken}
          refreshCsrfToken={refreshCsrfToken}
        />
      </PortalShell>
    )
  }

  if (account?.role === 'CITIZEN') {
    return (
      <PortalShell
        account={account}
        navigation={citizenNavigation}
        onLogout={handleLogout}
        authBusy={authBusy}
      >
        <section id="citizen-dashboard">
          <h2>Citizen dashboard</h2>
          <p>Welcome, {account.fullName}. Submit a complaint or review its progress below.</p>
        </section>

        <section id="my-complaints">
          <h2>My complaints</h2>
          <button
            type="button"
            onClick={handleLoadMyComplaints}
            disabled={loadingMyComplaints}
          >
            {loadingMyComplaints ? 'Loading...' : 'Refresh my complaints'}
          </button>

          {myComplaintsError && <p role="alert">{myComplaintsError}</p>}

          {myComplaints.length === 0 && !myComplaintsError && (
            <p>Your complaints will appear here when you load them.</p>
          )}

          {myComplaints.map((complaint) => (
            <article key={complaint.id}>
              <h3>{complaint.title}</h3>
              <p><strong>Status:</strong> {complaint.status}</p>
              <p><strong>Category:</strong> {complaint.category}</p>
              <p><strong>Tracking number:</strong> {complaint.trackingNumber}</p>
              <p>{complaint.description}</p>
            </article>
          ))}
        </section>

        <section id="submit-complaint">
          <h2>Submit a complaint</h2>
          <form onSubmit={handleSubmit}>
            <label>
              Title
              <input
                name="title"
                value={form.title}
                onChange={handleComplaintChange}
                maxLength={120}
                required
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleComplaintChange}
                maxLength={5000}
                rows={5}
                required
              />
            </label>

            <label>
              Category
              <select
                name="category"
                value={form.category}
                onChange={handleComplaintChange}
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <button type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit complaint'}
            </button>

            {submitError && <p role="alert">{submitError}</p>}
          </form>

          {submittedComplaint && (
            <p role="status">
              Complaint submitted. Save your tracking number:{' '}
              <strong>{submittedComplaint.trackingNumber}</strong>
            </p>
          )}
        </section>

        <section id="track-complaint">
          <h2>Track a complaint</h2>
          <form onSubmit={handleTrack}>
            <label>
              Tracking number
              <input
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                required
              />
            </label>

            <button type="submit" disabled={tracking}>
              {tracking ? 'Searching...' : 'Track complaint'}
            </button>
          </form>

          {trackingError && <p role="alert">{trackingError}</p>}

          {trackedComplaint && (
            <article>
              <h3>{trackedComplaint.title}</h3>
              <p><strong>Status:</strong> {trackedComplaint.status}</p>
              <p><strong>Category:</strong> {trackedComplaint.category}</p>
              <p>{trackedComplaint.description}</p>
            </article>
          )}
        </section>
      </PortalShell>
    )
  }

  return (
    <PortalShell account={null} navigation={publicNavigation}>
      <section id="account">
        <h2>{accountMode === 'login' ? 'Sign in to your account' : 'Create a citizen account'}</h2>

        <form onSubmit={accountMode === 'login' ? handleLogin : handleRegister}>
          {accountMode === 'register' && (
            <label>
              Full name
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                maxLength={100}
                required
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={loginForm.email}
              onChange={(event) =>
                setLoginForm((current) => ({ ...current, email: event.target.value }))
              }
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={loginForm.password}
              onChange={(event) =>
                setLoginForm((current) => ({ ...current, password: event.target.value }))
              }
              minLength={accountMode === 'register' ? 12 : undefined}
              maxLength={72}
              required
            />
          </label>

          <button type="submit" disabled={authBusy}>
            {authBusy
              ? 'Please wait...'
              : accountMode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        <p>
          {accountMode === 'login' ? 'New citizen?' : 'Already have an account?'}{' '}
          <button
            type="button"
            onClick={() => {
              setAccountMode(accountMode === 'login' ? 'register' : 'login')
              setAuthMessage('')
            }}
          >
            {accountMode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>

        {authMessage && <p role="status">{authMessage}</p>}
      </section>

      <section id="track-complaint">
        <h2>Track a complaint</h2>
        <p>Enter the tracking number you received when submitting the complaint.</p>
        <form onSubmit={handleTrack}>
          <label>
            Tracking number
            <input
              value={trackingNumber}
              onChange={(event) => setTrackingNumber(event.target.value)}
              required
            />
          </label>

          <button type="submit" disabled={tracking}>
            {tracking ? 'Searching...' : 'Track complaint'}
          </button>
        </form>

        {trackingError && <p role="alert">{trackingError}</p>}

        {trackedComplaint && (
          <article>
            <h3>{trackedComplaint.title}</h3>
            <p><strong>Status:</strong> {trackedComplaint.status}</p>
            <p><strong>Category:</strong> {trackedComplaint.category}</p>
            <p>{trackedComplaint.description}</p>
          </article>
        )}
      </section>
    </PortalShell>
  )
}

export default App