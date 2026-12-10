import { useState } from 'react'
import './App.css'

const categories = [
  'Roads and Transport',
  'Water Supply',
  'Electricity',
  'Sanitation',
  'Public Safety',
  'Other',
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

  function handleChange(event) {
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
      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        throw new Error('Could not submit complaint')
      }

      const createdComplaint = await response.json()
      setSubmittedComplaint(createdComplaint)
      setTrackingNumber(createdComplaint.trackingNumber)
      setForm({ title: '', description: '', category: '' })
    } catch {
      setSubmitError('Unable to submit complaint. Check that the backend is running and try again.')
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

      const complaint = await response.json()
      setTrackedComplaint(complaint)
    } catch {
      setTrackingError('Unable to look up the complaint. Check that the backend is running and try again.')
    } finally {
      setTracking(false)
    }
  }

  return (
    <main>
      <h1>Online Complaint Management System</h1>

      <section>
        <h2>Submit a complaint</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Title
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              maxLength={120}
              required
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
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
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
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

      <section>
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
    </main>
  )
}

export default App