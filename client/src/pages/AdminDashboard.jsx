
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../App.css'

const API = 'https://campuscare-1-9rlq.onrender.com/api'

// Safely read JSON and report server errors clearly.
const readJson = async (response) => {
  const text = await response.text()

  try {
    return JSON.parse(text)
  } catch {
    throw new Error(
      `Server returned an invalid response (${response.status}). Check the backend API route.`
    )
  }
}

function AdminDashboard() {
  const navigate = useNavigate()

  const [complaints, setComplaints] = useState([])
  const [departments, setDepartments] = useState([])
  const [selectedDepartments, setSelectedDepartments] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [assigningId, setAssigningId] = useState(null)

  const token = localStorage.getItem('campuscareToken')

  // Fetch complaints and departments
  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [complaintResponse, departmentResponse] = await Promise.all([
        fetch(`${API}/complaints/admin/all`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }),
        fetch(`${API}/departments`)
      ])

      const complaintData = await readJson(complaintResponse)
      const departmentData = await readJson(departmentResponse)

      if (!complaintResponse.ok) {
        throw new Error(
          complaintData.message || 'Could not load complaints'
        )
      }

      if (!departmentResponse.ok) {
        throw new Error(
          departmentData.message || 'Could not load departments'
        )
      }

      setComplaints(complaintData.complaints || [])

      setDepartments(
        Array.isArray(departmentData)
          ? departmentData
          : departmentData.departments || []
      )

    } catch (err) {
      console.error('Admin dashboard error:', err)
      setError(err.message || 'Something went wrong while loading data.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (!token) {
      navigate('/')
      return
    }

    fetchData()
  }, [token, navigate, fetchData])

  // Assign complaint to department
  const handleAssign = async (complaintId) => {
    const departmentId = selectedDepartments[complaintId]

    if (!departmentId) {
      alert('Please select a department first.')
      return
    }

    try {
      setAssigningId(complaintId)

      const response = await fetch(`${API}/complaints/assign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          complaint_id: complaintId,
          department_id: Number(departmentId)
        })
      })

      const data = await readJson(response)

      if (!response.ok) {
        throw new Error(data.message || 'Assignment failed')
      }

      alert('Complaint assigned successfully!')

      setSelectedDepartments(previous => ({
        ...previous,
        [complaintId]: ''
      }))

      await fetchData()

    } catch (err) {
      alert(err.message)
    } finally {
      setAssigningId(null)
    }
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('campuscareToken')
    localStorage.removeItem('campuscareUser')
    navigate('/')
  }

  // Status styling
  const getStatusClass = (status) => {
    if (['resolved', 'closed'].includes(status)) return 'resolved'
    if (['in_progress', 'assigned'].includes(status)) return 'progress'
    return 'pending'
  }

  const formatStatus = (status = '') =>
    status.replaceAll('_', ' ').replace(/\b\w/g, char => char.toUpperCase())

  // Format date
  const formatDate = (date) => {
    if (!date) return '—'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return '—'

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Dashboard statistics
  const total = complaints.length

  const pending = complaints.filter(c =>
    ['submitted', 'pending'].includes(c.status)
  ).length

  const inProgress = complaints.filter(c =>
    ['assigned', 'in_progress'].includes(c.status)
  ).length

  const resolved = complaints.filter(c =>
    ['resolved', 'closed'].includes(c.status)
  ).length

  return (
    <div className="app">

      {/* Navbar */}
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">CC</span>
          <span>CampusCare</span>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '18px',
          flexWrap: 'wrap'
        }}>
          <span className="nav-label">Administrator Panel</span>

          <Link
            to="/notifications"
            className="new-complaint-btn"
          >
            Notifications
          </Link>

          <button onClick={handleLogout} className="view-all">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-container">

        {/* Heading */}
        <div className="dashboard-heading">
          <div>
            <h1>Admin Dashboard</h1>
            <p>
              Monitor complaints and manage campus grievance redressal.
            </p>
          </div>

          <button
            onClick={fetchData}
            className="view-all"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {/* Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <h3>Total Complaints</h3>
            <p>{total}</p>
          </div>

          <div className="stat-card">
            <h3>Pending</h3>
            <p>{pending}</p>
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

        {/* All Complaints */}
        <section className="complaints-section">
          <h2>All Complaints</h2>

          {loading && <p>Loading complaints...</p>}

          {error && (
            <div style={{
              color: 'red',
              padding: '12px',
              background: '#fff0f0',
              borderRadius: '8px'
            }}>
              <strong>Error:</strong> {error}
            </div>
          )}

          {!loading && !error && complaints.length === 0 && (
            <p>No complaints found.</p>
          )}

          {!loading && !error && complaints.length > 0 && (
            <div className="complaint-table">

              <div className="complaint-row complaint-header">
                <span>Complaint</span>
                <span>Student / Category</span>
                <span>Priority / Status</span>
                <span>Department / Assign</span>
              </div>

              {complaints.map((complaint) => (
                <div
                  className="complaint-row"
                  key={complaint.complaint_id}
                >

                  {/* Complaint details */}
                  <span>
                    <strong>{complaint.complaint_code}</strong>
                    <br />

                    {complaint.title}
                    <br />

                    <small>{formatDate(complaint.created_at)}</small>
                  </span>

                  {/* Student details */}
                  <span>
                    <strong>{complaint.student_name}</strong>
                    <br />

                    {complaint.roll_number}
                    <br />

                    {complaint.category}
                    <br />

                    <small>{complaint.location}</small>
                  </span>

                  {/* Priority and status */}
                  <span>
                    <strong>
                      {complaint.priority?.toUpperCase()}
                    </strong>
                    <br />

                    <span className={`status ${getStatusClass(complaint.status)}`}>
                      {formatStatus(complaint.status)}
                    </span>
                  </span>

                  {/* Department assignment */}
                  <span>
                    <strong>
                      {complaint.department_name || 'Not Assigned'}
                    </strong>

                    {!['resolved', 'closed'].includes(complaint.status) && (
                      <div style={{ marginTop: '8px' }}>

                        <select
                          value={
                            selectedDepartments[complaint.complaint_id] || ''
                          }
                          onChange={(e) =>
                            setSelectedDepartments(previous => ({
                              ...previous,
                              [complaint.complaint_id]: e.target.value
                            }))
                          }
                        >
                          <option value="">Select Department</option>

                          {departments.map((department) => (
                            <option
                              key={department.department_id}
                              value={department.department_id}
                            >
                              {department.department_name}
                            </option>
                          ))}
                        </select>

                        <button
                          onClick={() =>
                            handleAssign(complaint.complaint_id)
                          }
                          disabled={
                            assigningId === complaint.complaint_id
                          }
                          style={{ marginTop: '6px' }}
                        >
                          {assigningId === complaint.complaint_id
                            ? 'Assigning...'
                            : 'Assign'}
                        </button>

                      </div>
                    )}
                  </span>

                </div>
              ))}

            </div>
          )}
        </section>

        {/* Administration */}
        <section className="complaints-section admin-actions">
          <h2>Administration</h2>

          <div className="admin-action-links">

            <div>
              <h3>Manage Complaints</h3>
              <p>
                Review complaints and assign them to departments.
              </p>
            </div>

            <div>
              <h3>Manage Departments</h3>
              <p>
                View the departments available in CampusCare.
              </p>
            </div>

            <div>
              <h3>Manage Users</h3>
              <p>
                Monitor student and staff accounts.
              </p>
            </div>

          </div>
        </section>

      </main>

      <footer>
        © 2026 CampusCare | College Grievance Redressal System
      </footer>

    </div>
  )
}

export default AdminDashboard

