
// import { Link } from 'react-router-dom'
// import '../App.css'

// function MyComplaints() {
//   const complaints = [
//     {
//       id: 'CC-0001',
//       title: 'Electricity issue in hostel',
//       category: 'Electricity',
//       date: '02 Dec 2026',
//       status: 'Pending'
//     },
//     {
//       id: 'CC-0002',
//       title: 'Water supply problem',
//       category: 'Water Supply',
//       date: '01 Dec 2026',
//       status: 'In Progress'
//     },
//     {
//       id: 'CC-0003',
//       title: 'Classroom cleanliness',
//       category: 'Cleanliness',
//       date: '28 Nov 2026',
//       status: 'Resolved'
//     },
//     {
//       id: 'CC-0004',
//       title: 'Wi-Fi connectivity issue',
//       category: 'Internet / Wi-Fi',
//       date: '25 Nov 2026',
//       status: 'Pending'
//     }
//   ]

//   return (
//     <div className="app">
//       <header className="navbar">
//         <div className="logo">
//           <span className="logo-icon">CC</span>
//           <span>CampusCare</span>
//         </div>
//         <span className="nav-label">My Complaints</span>
//       </header>

//       <main className="dashboard-container">
//         <div className="dashboard-heading">
//           <div>
//             <h1>My Complaints</h1>
//             <p>View and track all your submitted complaints.</p>
//           </div>

//           <Link to="/new-complaint" className="new-complaint-btn">
//             + New Complaint
//           </Link>
//         </div>

//         <section className="complaints-section">
//           <h2>Complaint History</h2>

//           <div className="complaint-table">
//             <div className="complaint-row complaint-header">
//               <span>Complaint ID</span>
//               <span>Title / Category</span>
//               <span>Date</span>
//               <span>Status</span>
//             </div>

//             {complaints.map((complaint) => (
//               <div className="complaint-row" key={complaint.id}>
//                 <span><Link
//                     to={`/student/complaints/${complaint.id}`}
//                    className="complaint-link"
// >
//                  {complaint.id}
//                     </Link><span>
//                   <strong>{complaint.title}</strong>
//                   <br />
//                   {complaint.category}
//                 </span>
//                 <span>{complaint.date}</span>
//                 <span className={`status ${
//                   complaint.status === 'Pending'
//                     ? 'pending'
//                     : complaint.status === 'In Progress'
//                     ? 'progress'
//                     : 'resolved'
//                 }`}>
//                   {complaint.status}
//                 </span>
//               </div>
//             ))}
//           </div>

//           <Link to="/student/dashboard" className="view-all">
//             ← Back to Dashboard
//           </Link>
//         </section>
//       </main>

//       <footer>
//         © 2026 CampusCare | College Grievance Redressal System
//       </footer>
//     </div>
//   )
// }

// export default MyComplaints

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

function MyComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('campuscareToken')

        if (!token) {
          setError('Please log in again to view your complaints.')
          return
        }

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
          setError(data.message || 'Unable to load complaints.')
          return
        }

        setComplaints(data.complaints || [])
      } catch (err) {
        console.error('Fetch complaints error:', err)
        setError('Cannot connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchComplaints()
  }, [])

  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatStatus = (status) => {
    const statuses = {
      submitted: 'Submitted',
      pending: 'Pending',
      assigned: 'Assigned',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      closed: 'Closed'
    }

    return statuses[status] || status
  }

  const getStatusClass = (status) => {
    if (status === 'resolved' || status === 'closed') return 'resolved'
    if (status === 'in_progress' || status === 'assigned') return 'progress'
    return 'pending'
  }

  return (
    <div className="app">

      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">CC</span>
          <span>CampusCare</span>
        </div>
        <span className="nav-label">My Complaints</span>
      </header>

      <main className="dashboard-container">

        <div className="dashboard-heading">
          <div>
            <h1>My Complaints</h1>
            <p>View and track all your submitted complaints.</p>
          </div>

          <Link to="/new-complaint" className="new-complaint-btn">
            + New Complaint
          </Link>
        </div>

        <section className="complaints-section">

          <h2>Complaint History</h2>

          {loading && <p>Loading your complaints...</p>}

          {error && <p className="complaint-error">{error}</p>}

          {!loading && !error && complaints.length === 0 && (
            <p>You have not submitted any complaints yet.</p>
          )}

          {!loading && !error && complaints.length > 0 && (
            <div className="complaint-table">

              <div className="complaint-row complaint-header">
                <span>Complaint ID</span>
                <span>Title / Category</span>
                <span>Date</span>
                <span>Status</span>
              </div>

              {complaints.map((complaint) => (
                <div
                  className="complaint-row"
                  key={complaint.complaint_id}
                >

                  <span>
                    <Link
                      to={`/student/complaints/${complaint.complaint_id}`}
                      className="complaint-link"
                    >
                      {complaint.complaint_code}
                    </Link>
                  </span>

                  <span>
                    <strong>{complaint.title}</strong>
                    <br />
                    {complaint.category}
                  </span>

                  <span>{formatDate(complaint.created_at)}</span>

                  <span
                    className={`status ${getStatusClass(complaint.status)}`}
                  >
                    {formatStatus(complaint.status)}
                  </span>

                </div>
              ))}

            </div>
          )}

          <Link to="/student/dashboard" className="view-all">
            ← Back to Dashboard
          </Link>

        </section>
      </main>

      <footer>
        © 2026 CampusCare | College Grievance Redressal System
      </footer>

    </div>
  )
}

export default MyComplaints

