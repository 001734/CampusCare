
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import '../App.css'

function ComplaintDetails() {
  const { id } = useParams()

  const [complaint, setComplaint] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const token = localStorage.getItem('campuscareToken')

        if (!token) {
          setError('Please log in again.')
          return
        }

        const response = await fetch(
          `https://campuscare-1-9rlq.onrender.com/api/complaints/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          setError(data.message || 'Unable to load complaint details.')
          return
        }

        setComplaint(data.complaint)
        setHistory(
          (data.history || data.complaint_history || []).slice().sort(
            (a, b) => new Date(a.changed_at) - new Date(b.changed_at)
          )
        )
      } catch (err) {
        console.error('Complaint details error:', err)
        setError('Cannot connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchComplaint()
  }, [id])

  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatStatus = (status) => {
    const statuses = {
      submitted: 'Complaint Submitted',
      pending: 'Pending',
      assigned: 'Assigned to Department',
      in_progress: 'Work in Progress',
      resolved: 'Complaint Resolved',
      closed: 'Complaint Closed'
    }

    return statuses[status] || status
  }

  const getStatusClass = (status) => {
    if (status === 'resolved' || status === 'closed') return 'resolved'
    if (status === 'assigned' || status === 'in_progress') return 'progress'
    return 'pending'
  }

  if (loading) {
    return (
      <main className="dashboard-container">
        <p>Loading complaint details...</p>
      </main>
    )
  }

  if (error || !complaint) {
    return (
      <main className="dashboard-container">
        <p className="complaint-error">
          {error || 'Complaint not found.'}
        </p>
        <Link to="/my-complaints">← Back to Complaints</Link>
      </main>
    )
  }

  const department =
    complaint.department_name ||
    complaint.department ||
    'Not assigned yet'

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">CC</span>
          <span>CampusCare</span>
        </div>
        <span className="nav-label">Complaint Details</span>
      </header>

      <main className="dashboard-container">
        <div className="dashboard-heading">
          <div>
            <h1>Complaint Details</h1>
            <p>Track the progress of your complaint.</p>
          </div>

          <Link to="/my-complaints" className="new-complaint-btn">
            Back to Complaints
          </Link>
        </div>

        <section className="complaints-section">
          <h2>{complaint.title}</h2>

          <div className="details-grid">
            <p><strong>Complaint ID:</strong> {complaint.complaint_code}</p>
            <p><strong>Category:</strong> {complaint.category}</p>
            <p><strong>Location:</strong> {complaint.location}</p>
            <p><strong>Date Submitted:</strong> {formatDate(complaint.created_at)}</p>
            <p><strong>Priority:</strong> {complaint.priority}</p>
            <p><strong>Department:</strong> {department}</p>
            <p>
              <strong>Status:</strong>{' '}
              <span className={`status ${getStatusClass(complaint.status)}`}>
                {formatStatus(complaint.status)}
              </span>
            </p>
          </div>

          <div className="complaint-description">
            <h3>Description</h3>
            <p>{complaint.description}</p>
          </div>
        </section>

        <section className="complaints-section tracking-section">
          <h2>Complaint Progress</h2>

          {history.length > 0 ? (
            <div className="timeline">
              {history.map((step, index) => (
                <div className="timeline-step" key={step.history_id || index}>
                  <div className="timeline-marker completed">
                    ✓
                  </div>

                  <div>
                    <h3>{formatStatus(step.new_status)}</h3>
                    <p>{formatDate(step.changed_at)}</p>
                    {step.remarks && <p>{step.remarks}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No status history is available yet.</p>
          )}
        </section>

        <Link to="/student/dashboard" className="view-all">
          ← Back to Dashboard
        </Link>
      </main>

      <footer>
        © 2026 CampusCare | College Grievance Redressal System
      </footer>
    </div>
  )
}

export default ComplaintDetails

