import { useEffect, useState } from 'react'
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
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
  })

  useEffect(() => {
    fetch('/api/complaints')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Could not load complaints')
        }
        return response.json()
      })
      .then((data) => setComplaints(data))
      .catch(() => setLoadError('Unable to load complaints. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setFormError('')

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

      const newComplaint = await response.json()
      setComplaints((currentComplaints) => [newComplaint, ...currentComplaints])
      setForm({ title: '', description: '', category: '' })
    } catch {
      setFormError('Unable to submit complaint. Check that the backend is running and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Online Complaint Management System</h1>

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

        {formError && <p role="alert">{formError}</p>}
      </form>

      <h2>Submitted complaints</h2>
      {loading && <p>Loading complaints...</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {!loading && !loadError && complaints.length === 0 && <p>No complaints yet.</p>}

      <ul>
        {complaints.map((complaint) => (
          <li key={complaint.id}>
            <h3>{complaint.title}</h3>
            <p>Tracking number: {complaint.trackingNumber}</p>
            <p>
              {complaint.category} · {complaint.status}
            </p>
            <p>{complaint.description}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App