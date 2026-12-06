
import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../App.css'

const API = 'https://campuscare-1-9rlq.onrender.com/api'

async function readResponse(response) {
  const text = await response.text()

  try {
    return JSON.parse(text)
  } catch {
    throw new Error(
      `Invalid server response (${response.status}). Check the backend API.`
    )
  }
}

function DepartmentDashboard() {
  const navigate = useNavigate()

  const [complaints, setComplaints] = useState([])
  const [remarks, setRemarks] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const token = localStorage.getItem('campuscareToken')

  // Fetch complaints assigned to this department
  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      if (!token) {
        navigate('/')
        return
      }

      const response = await fetch(
        `${API}/complaints/department/assigned`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await readResponse(response)

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to load complaints.')
      }

      setComplaints(data.complaints || [])

    } catch (err) {
      console.error('Department dashboard error:', err)
      setError(err.message || 'Cannot connect to the server.')
    } finally {
      setLoading(false)
    }
  }, [token, navigate])

  useEffect(() => {
    fetchComplaints()
  }, [fetchComplaints])

  // Update resolution remarks
  const handleRemarksChange = (complaintId, value) => {
    setRemarks(previous => ({
      ...previous,
      [complaintId]: value
    }))
  }

  // Start work or resolve complaint
  const updateStatus = async (complaint, newStatus) => {
    const complaintId = complaint.complaint_id
    const resolutionRemarks = remarks[complaintId] || ''

    if (newStatus === 'resolved' && !resolutionRemarks.trim()) {
      alert('Please enter resolution remarks before resolving.')
      return
    }

    try {
      setUpdatingId(complaintId)

      const response = await fetch(
        `${API}/complaints/update-status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            complaint_id: complaintId,
            status: newStatus,
            remarks: resolutionRemarks,
            resolution_remarks: resolutionRemarks
          })
        }
      )

      const data = await readResponse(response)

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to update complaint.')
      }

      alert(data.message || 'Complaint status updated successfully!')

      if (newStatus === 'resolved') {
        setRemarks(previous => ({
          ...previous,
          [complaintId]: ''
        }))
      }

      await fetchComplaints()

    } catch (err) {
      console.error('Status update error:', err)
      alert(err.message || 'Cannot connect to the server.')
    } finally {
      setUpdatingId(null)
    }
  }

  // Format date
  const formatDate = (date) => {
    if (!date) return 'N/A'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return 'N/A'

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Format status
  const formatStatus = (status = '') => {
    const statuses = {
      submitted: 'Submitted',
      assigned: 'Assigned',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      closed: 'Closed',
      pending: 'Pending'
    }

    return statuses[status] || status
  }

  // Status styling
  const getStatusClass = (status) => {
    if (status === 'resolved' || status === 'closed') {
      return 'resolved'
    }

    if (status === 'assigned' || status === 'in_progress') {
      return 'progress'
    }

    return 'pending'
  }

  // Dashboard statistics
  const total = complaints.length

  const assigned = complaints.filter(
    c => c.status === 'assigned'
  ).length

  const inProgress = complaints.filter(
    c => c.status === 'in_progress'
  ).length

  const resolved = complaints.filter(
    c => c.status === 'resolved' || c.status === 'closed'
  ).length

  return (
    <div className="app">

      {/* Navigation */}
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">CC</span>
          <span>CampusCare</span>
        </div>

        <span className="nav-label">
          Department Dashboard
        </span>
      </header>

      <main className="dashboard-container">

        {/* Heading */}
        <div className="dashboard-heading">
          <div>
            <h1>Department Dashboard</h1>
            <p>
              Manage and resolve complaints assigned to your department.
            </p>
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

            <button
              className="new-complaint-btn"
              onClick={fetchComplaints}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Refresh Complaints'}
            </button>
          </div>
        </div>

        {/* Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <h3>Total Assigned</h3>
            <p>{total}</p>
          </div>

          <div className="stat-card">
            <h3>Pending Assignment</h3>
            <p>{assigned}</p>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <p>{inProgress}</p>
          </div>

          <div className="stat-card">
            <h3>Resolved</h3>
            <p>{resolved}</p>
          </div>

        </section>

        {/* Assigned Complaints */}
        <section className="complaints-section">

          <h2>Assigned Complaints</h2>

          {loading && (
            <p>Loading assigned complaints...</p>
          )}

          {error && (
            <p className="complaint-error">
              {error}
            </p>
          )}

          {!loading && !error && complaints.length === 0 && (
            <p>
              No complaints have been assigned to your department yet.
            </p>
          )}

          {!loading && !error && complaints.length > 0 && (

            <div className="complaint-table">

              <div className="complaint-row complaint-header">
                <span>Complaint ID</span>
                <span>Complaint Details</span>
                <span>Priority</span>
                <span>Status / Action</span>
              </div>

              {complaints.map(complaint => (

                <div
                  className="complaint-row"
                  key={complaint.complaint_id}
                >

                  {/* Complaint ID */}
                  <span>
                    <strong>{complaint.complaint_code}</strong>
                  </span>

                  {/* Complaint details */}
                  <span>
                    <strong>{complaint.title}</strong>
                    <br />

                    {complaint.category}
                    <br />

                    <small>{complaint.location}</small>
                    <br />

                    <small>
                      Student: {complaint.student_name}
                    </small>
                    <br />

                    <small>
                      Roll No: {complaint.roll_number || 'N/A'}
                    </small>
                    <br />

                    <small>
                      Submitted: {formatDate(complaint.created_at)}
                    </small>
                    <br />

                    <small>{complaint.description}</small>

                    {complaint.status === 'in_progress' && (
                      <div style={{ marginTop: '12px' }}>
                        <textarea
                          rows="3"
                          placeholder="Enter resolution remarks..."
                          value={remarks[complaint.complaint_id] || ''}
                          onChange={(e) =>
                            handleRemarksChange(
                              complaint.complaint_id,
                              e.target.value
                            )
                          }
                          style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '8px',
                            border: '1px solid #ccc'
                          }}
                        />
                      </div>
                    )}
                  </span>

                  {/* Priority */}
                  <span className={`status ${
                    complaint.priority === 'high'
                      ? 'pending'
                      : complaint.priority === 'medium'
                      ? 'progress'
                      : 'resolved'
                  }`}>
                    {complaint.priority?.toUpperCase()}
                  </span>

                  {/* Status and actions */}
                  <span>

                    <span className={`status ${
                      getStatusClass(complaint.status)
                    }`}>
                      {formatStatus(complaint.status)}
                    </span>

                    <div style={{ marginTop: '12px' }}>

                      {complaint.status === 'assigned' && (
                        <button
                          disabled={updatingId === complaint.complaint_id}
                          onClick={() =>
                            updateStatus(complaint, 'in_progress')
                          }
                        >
                          {updatingId === complaint.complaint_id
                            ? 'Updating...'
                            : 'Start Work'}
                        </button>
                      )}

                      {complaint.status === 'in_progress' && (
                        <button
                          disabled={updatingId === complaint.complaint_id}
                          onClick={() =>
                            updateStatus(complaint, 'resolved')
                          }
                        >
                          {updatingId === complaint.complaint_id
                            ? 'Updating...'
                            : 'Mark Resolved'}
                        </button>
                      )}

                      {complaint.status === 'resolved' && (
                        <p>Work completed</p>
                      )}

                      {complaint.status === 'closed' && (
                        <p>Complaint closed</p>
                      )}

                    </div>

                  </span>

                </div>
              ))}

            </div>
          )}

        </section>

        <Link to="/" className="view-all">
          ← Back to Login
        </Link>

      </main>

      <footer>
        © 2026 CampusCare | College Grievance Redressal System
      </footer>

    </div>
  )
}

export default DepartmentDashboard

