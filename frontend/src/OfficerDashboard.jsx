import { useEffect, useState } from 'react'

const availableStatuses = ['IN_PROGRESS', 'RESOLVED', 'REJECTED']

function OfficerDashboard({ csrfToken, refreshCsrfToken }) {
  const [complaints, setComplaints] = useState([])
  const [selectedStatuses, setSelectedStatuses] = useState({})
  const [loading, setLoading] = useState(true)
  const [updatingComplaintId, setUpdatingComplaintId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadAssignedComplaints()
  }, [])

  async function loadAssignedComplaints() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/officer/complaints')
      if (!response.ok) {
        throw new Error('Could not load assigned complaints. Refresh and try again.')
      }

      setComplaints(await response.json())
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdateStatus(complaint) {
    const status = selectedStatuses[complaint.id]

    if (!status) {
      setError('Choose a status before updating the complaint.')
      return
    }

    setUpdatingComplaintId(complaint.id)
    setError('')
    setMessage('')

    try {
      const token = csrfToken || await refreshCsrfToken()
      const response = await fetch(
        `/api/officer/complaints/${complaint.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            [token.headerName]: token.token,
          },
          body: JSON.stringify({ status }),
        },
      )

      if (!response.ok) {
        throw new Error('Could not update the complaint status.')
      }

      setMessage('Complaint status updated.')
      setSelectedStatuses((current) => {
        const updated = { ...current }
        delete updated[complaint.id]
        return updated
      })
      await loadAssignedComplaints()
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setUpdatingComplaintId(null)
    }
  }

  return (
    <section id="officer-queue">
      <h2>Officer dashboard</h2>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <h3>Assigned complaints</h3>

      {loading ? (
        <p>Loading assigned complaints...</p>
      ) : complaints.length === 0 ? (
        <p>No complaints are assigned to you yet.</p>
      ) : (
        complaints.map((complaint) => (
          <article key={complaint.id}>
            <h4>{complaint.title}</h4>
            <p><strong>Category:</strong> {complaint.category}</p>
            <p><strong>Current status:</strong> {complaint.status}</p>
            <p><strong>Tracking number:</strong> {complaint.trackingNumber}</p>
            <p>{complaint.description}</p>

            <label>
              Update status
              <select
                value={selectedStatuses[complaint.id] || ''}
                onChange={(event) =>
                  setSelectedStatuses((current) => ({
                    ...current,
                    [complaint.id]: event.target.value,
                  }))
                }
              >
                <option value="">Choose a status</option>
                {availableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => handleUpdateStatus(complaint)}
              disabled={updatingComplaintId === complaint.id}
            >
              {updatingComplaintId === complaint.id
                ? 'Updating...'
                : 'Update complaint'}
            </button>
          </article>
        ))
      )}
    </section>
  )
}

export default OfficerDashboard