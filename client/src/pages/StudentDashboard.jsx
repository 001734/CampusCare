
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

function StudentDashboard() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchComplaints = async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('campuscareToken')

      const response = await fetch(
        'https://campuscare-1-9rlq.onrender.com/api/complaints/my',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to load complaints')
      }

      setComplaints(data.complaints || [])
    } catch (err) {
      console.error('Dashboard error:', err)
      setError(err.message || 'Unable to load complaints')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComplaints()
  }, [])

  const total = complaints.length

  const pending = complaints.filter(c =>
    ['submitted', 'pending', 'assigned'].includes(
      (c.status || '').toLowerCase()
    )
  ).length

  const inProgress = complaints.filter(c =>
    (c.status || '').toLowerCase() === 'in_progress'
  ).length

  const resolved = complaints.filter(c =>
    ['resolved', 'closed'].includes(
      (c.status || '').toLowerCase()
    )
  ).length

  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatStatus = (status) => {
    if (!status) return 'Unknown'

    return status
      .replace('_', ' ')
      .replace(/\b\w/g, char => char.toUpperCase())
  }

  const getStatusClass = (status) => {
    const value = (status || '').toLowerCase()

    if (['resolved', 'closed'].includes(value)) return 'resolved'
    if (value === 'in_progress') return 'progress'

    return 'pending'
  }

  return (
    <div className="app dashboard-app">

      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">CC</span>
          <span>CampusCare</span>
        </div>

        <span className="nav-label">Student Dashboard</span>
      </header>

      <main className="dashboard-container">

        <div className="dashboard-heading">
          <div>
            <h1>Welcome, Student!</h1>
            <p>Manage your complaints and track their progress.</p>
          </div>

          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            <Link
              to="/notifications"
              className="new-complaint-btn"
            >
              Notifications
            </Link>

            <Link
              to="/new-complaint"
              className="new-complaint-btn"
            >
              + New Complaint
            </Link>
          </div>
        </div>

        <section className="stats-grid">

          <div className="stat-card">
            <h3>Total Complaints</h3>
            <p>{loading ? '...' : total}</p>
          </div>

          <div className="stat-card">
            <h3>Pending</h3>
            <p>{loading ? '...' : pending}</p>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <p>{loading ? '...' : inProgress}</p>
          </div>

          <div className="stat-card">
            <h3>Resolved</h3>
            <p>{loading ? '...' : resolved}</p>
          </div>

        </section>

        <section className="complaints-section">

          <h2>Recent Complaints</h2>

          {loading && <p>Loading complaints...</p>}

          {error && (
            <div>
              <p>{error}</p>
              <button onClick={fetchComplaints}>Retry</button>
            </div>
          )}

          {!loading && !error && complaints.length === 0 && (
            <p>No complaints submitted yet.</p>
          )}

          {!loading && !error && complaints.length > 0 && (
            <div className="complaint-table">

              <div className="complaint-row complaint-header">
                <span>Complaint ID</span>
                <span>Category</span>
                <span>Date</span>
                <span>Status</span>
              </div>

              {complaints.slice(0, 5).map(complaint => (
                <Link
                  to={`/student/complaints/${complaint.complaint_id}`}
                  className="complaint-row"
                  key={complaint.complaint_id}
                  style={{
                    textDecoration: 'none',
                    color: 'inherit'
                  }}
                >
                  <span>{complaint.complaint_code}</span>
                  <span>{complaint.category}</span>
                  <span>{formatDate(complaint.created_at)}</span>
                  <span className={`status ${getStatusClass(complaint.status)}`}>
                    {formatStatus(complaint.status)}
                  </span>
                </Link>
              ))}

            </div>
          )}

          <Link to="/my-complaints" className="view-all">
            View All Complaints →
          </Link>

        </section>

      </main>

      <footer>
        © 2026 CampusCare | College Grievance Redressal System
      </footer>

    </div>
  )
}

export default StudentDashboard

