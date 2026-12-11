import { useEffect, useState } from 'react'

const departments = [
  'Roads and Transport',
  'Water Supply',
  'Electricity',
  'Sanitation',
  'Public Safety',
  'Other',
]

function AdminDashboard({ csrfToken, refreshCsrfToken }) {
  const [officers, setOfficers] = useState([])
  const [complaints, setComplaints] = useState([])
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    department: '',
  })
  const [assignments, setAssignments] = useState({})
  const [loading, setLoading] = useState(true)
  const [creatingOfficer, setCreatingOfficer] = useState(false)
  const [assigningComplaintId, setAssigningComplaintId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadAdminData()
  }, [])

  async function loadAdminData() {
    setLoading(true)
    setError('')

    try {
      const [officersResponse, complaintsResponse] = await Promise.all([
        fetch('/api/admin/officers'),
        fetch('/api/admin/complaints'),
      ])

      if (!officersResponse.ok || !complaintsResponse.ok) {
        throw new Error('Could not load admin data. Please refresh the page.')
      }

      setOfficers(await officersResponse.json())
      setComplaints(await complaintsResponse.json())
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }

  async function getCsrfHeaders() {
    const token = csrfToken || await refreshCsrfToken()
    return { [token.headerName]: token.token }
  }

  async function handleCreateOfficer(event) {
    event.preventDefault()
    setCreatingOfficer(true)
    setError('')
    setMessage('')

    try {
      const csrfHeaders = await getCsrfHeaders()
      const response = await fetch('/api/admin/officers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...csrfHeaders,
        },
        body: JSON.stringify(form),
      })

      if (response.status === 409) {
        throw new Error('An account with that email already exists.')
      }
      if (!response.ok) {
        throw new Error('Could not create the officer account. Check the entered details.')
      }

      setForm({ fullName: '', email: '', password: '', department: '' })
      setMessage('Officer account created.')
      await loadAdminData()
    } catch (createError) {
      setError(createError.message)
    } finally {
      setCreatingOfficer(false)
    }
  }

  async function handleAssignComplaint(complaint) {
    const officerId = assignments[complaint.id] || complaint.assignedOfficerId

    if (!officerId) {
      setError('Choose an officer before assigning this complaint.')
      return
    }

    setAssigningComplaintId(complaint.id)
    setError('')
    setMessage('')

    try {
      const csrfHeaders = await getCsrfHeaders()
      const response = await fetch(
        `/api/admin/complaints/${complaint.id}/assign`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...csrfHeaders,
          },
          body: JSON.stringify({ officerId: Number(officerId) }),
        },
      )

      if (!response.ok) {
        throw new Error('Could not assign this complaint. The officer must belong to the matching department.')
      }

      setMessage('Complaint assigned.')
      await loadAdminData()
    } catch (assignError) {
      setError(assignError.message)
    } finally {
      setAssigningComplaintId(null)
    }
  }

  return (
    <section id="admin-dashboard">
      <h2>Admin dashboard</h2>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <h3 id="admin-officers">Create department officer</h3>
      <form onSubmit={handleCreateOfficer}>
        <label>
          Full name
          <input
            value={form.fullName}
            onChange={(event) =>
              setForm((current) => ({ ...current, fullName: event.target.value }))
            }
            maxLength={100}
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
            maxLength={150}
            required
          />
        </label>

        <label>
          Temporary password
          <input
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
            minLength={12}
            maxLength={72}
            required
          />
        </label>

        <label>
          Department
          <select
            value={form.department}
            onChange={(event) =>
              setForm((current) => ({ ...current, department: event.target.value }))
            }
            required
          >
            <option value="">Select a department</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </label>

        <button type="submit" disabled={creatingOfficer}>
          {creatingOfficer ? 'Creating...' : 'Create officer account'}
        </button>
      </form>

      <h3>Officers</h3>
      {officers.length === 0 ? (
        <p>No officers yet. Create an officer account above.</p>
      ) : (
        officers.map((officer) => (
          <p key={officer.id}>
            {officer.fullName} — {officer.department} ({officer.email})
          </p>
        ))
      )}

      <h3 id="admin-complaints">All complaints</h3>
      {loading ? (
        <p>Loading complaints...</p>
      ) : complaints.length === 0 ? (
        <p>No complaints have been submitted.</p>
      ) : (
        complaints.map((complaint) => {
          const matchingOfficers = officers.filter(
            (officer) => officer.department === complaint.category,
          )

          return (
            <article key={complaint.id}>
              <h4>{complaint.title}</h4>
              <p><strong>Citizen:</strong> {complaint.citizenName || 'Legacy complaint'}</p>
              <p><strong>Category:</strong> {complaint.category}</p>
              <p><strong>Status:</strong> {complaint.status}</p>
              <p>{complaint.description}</p>
              <p>
                <strong>Assigned officer:</strong>{' '}
                {complaint.assignedOfficerName || 'Not assigned'}
              </p>

              {matchingOfficers.length === 0 ? (
                <p>Create an officer for the {complaint.category} department to assign this complaint.</p>
              ) : (
                <>
                  <label>
                    Assign to
                    <select
                      value={
                        assignments[complaint.id]
                        ?? complaint.assignedOfficerId
                        ?? ''
                      }
                      onChange={(event) =>
                        setAssignments((current) => ({
                          ...current,
                          [complaint.id]: event.target.value,
                        }))
                      }
                    >
                      <option value="">Choose an officer</option>
                      {matchingOfficers.map((officer) => (
                        <option key={officer.id} value={officer.id}>
                          {officer.fullName}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleAssignComplaint(complaint)}
                    disabled={assigningComplaintId === complaint.id}
                  >
                    {assigningComplaintId === complaint.id
                      ? 'Assigning...'
                      : 'Assign complaint'}
                  </button>
                </>
              )}
            </article>
          )
        })
      )}
    </section>
  )
}

export default AdminDashboard