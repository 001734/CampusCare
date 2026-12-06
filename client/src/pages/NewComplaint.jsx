
// import { Link } from 'react-router-dom'
// import '../App.css'

// function NewComplaint() {
//   const handleSubmit = (e) => {
//     e.preventDefault()
//     alert('Complaint submitted successfully! Backend connection will be added later.')
//   }

//   return (
//     <div className="app">
//       <header className="navbar">
//         <div className="logo">
//           <span className="logo-icon">CC</span>
//           <span>CampusCare</span>
//         </div>
//         <span className="nav-label">Submit a Complaint</span>
//       </header>

//       <main className="dashboard-container">
//         <div className="dashboard-heading">
//           <div>
//             <h1>Submit New Complaint</h1>
//             <p>Tell us about the issue. We will help you get it resolved.</p>
//           </div>
//           <Link to="/student/dashboard" className="new-complaint-btn">
//             Back to Dashboard
//           </Link>
//         </div>

//         <section className="complaints-section">
//           <form className="complaint-form" onSubmit={handleSubmit}>
//             <label>Complaint Title</label>
//             <input
//               type="text"
//               placeholder="Enter a short title"
//               required
//             />

//             <label>Complaint Category</label>
//             <select required defaultValue="">
//               <option value="" disabled>Select category</option>
//               <option>Electricity</option>
//               <option>Water Supply</option>
//               <option>Cleanliness</option>
//               <option>Hostel</option>
//               <option>Classroom</option>
//               <option>Internet / Wi-Fi</option>
//               <option>Other</option>
//             </select>

//             <label>Location</label>
//             <input
//               type="text"
//               placeholder="Example: Block A, Room 102"
//               required
//             />

//             <label>Description</label>
//             <textarea
//               rows="5"
//               placeholder="Describe your complaint in detail..."
//               required
//             />

//             <label>Priority</label>
//             <select defaultValue="Medium">
//               <option>Low</option>
//               <option>Medium</option>
//               <option>High</option>
//             </select>

//             <button type="submit">Submit Complaint</button>
//           </form>
//         </section>
//       </main>

//       <footer>
//         © 2026 CampusCare | College Grievance Redressal System
//       </footer>
//     </div>
//   )
// }

// export default NewComplaint







import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../App.css'

function NewComplaint() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    location: '',
    description: '',
    priority: 'medium'
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const token = localStorage.getItem('campuscareToken')

    if (!token) {
      setError('Your session has expired. Please log in again.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'https://campuscare-1-9rlq.onrender.com/api/complaints/submit',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        setError(data.message || 'Unable to submit complaint.')
        return
      }

      alert(
        `Complaint submitted successfully! ${
          data.complaint_code
            ? `Complaint ID: ${data.complaint_code}`
            : ''
        }`
      )

      navigate('/my-complaints')
    } catch (err) {
      console.error('Complaint submission error:', err)
      setError('Cannot connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <Link to="/student/dashboard" className="logo">
          <span className="logo-icon">CC</span>
          <span>CampusCare</span>
        </Link>

        <span className="nav-label">Student Portal</span>
      </header>

      <main className="complaint-page">
        <div className="complaint-page-heading">
          <div>
            <span className="complaint-eyebrow">STUDENT SUPPORT</span>
            <h1>Submit a Complaint</h1>
            <p>
              Tell us about the issue. Your complaint will be forwarded
              for appropriate action.
            </p>
          </div>

          <Link to="/student/dashboard" className="back-dashboard-btn">
            ← Back to Dashboard
          </Link>
        </div>

        <div className="complaint-layout">
          <section className="complaint-form-card">
            <div className="form-card-heading">
              <div>
                <h2>Complaint Details</h2>
                <p>Please provide accurate information below.</p>
              </div>
              <span className="form-required">* Required</span>
            </div>

            {error && (
              <div className="complaint-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="title">Complaint Title *</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  placeholder="e.g. Electricity issue in hostel"
                  value={formData.title}
                  onChange={handleChange}
                  maxLength={150}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="category">Complaint Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a category</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Cleanliness">Cleanliness</option>
                  <option value="Hostel">Hostel</option>
                  <option value="Classroom">Classroom</option>
                  <option value="Internet / Wi-Fi">Internet / Wi-Fi</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="location">Location *</label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  placeholder="e.g. Boys Hostel, Block A, Room 102"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  rows="5"
                  placeholder="Explain the issue clearly, including relevant details..."
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="priority">Priority Level *</label>
                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  required
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="form-actions">
                <Link
                  to="/student/dashboard"
                  className="cancel-complaint-btn"
                >
                  Cancel
                </Link>

                <button type="submit" disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit Complaint →'}
                </button>
              </div>
            </form>
          </section>

          <aside className="complaint-info-card">
            <div className="info-icon">✓</div>
            <h3>Your voice matters.</h3>
            <p>
              CampusCare helps you report campus issues and follow
              their progress through a transparent process.
            </p>

            <div className="info-divider" />

            <h4>What happens next?</h4>

            <div className="complaint-step">
              <span>01</span>
              <div>
                <strong>Submission</strong>
                <p>Your complaint is recorded in the system.</p>
              </div>
            </div>

            <div className="complaint-step">
              <span>02</span>
              <div>
                <strong>Assignment</strong>
                <p>The administration assigns it to a department.</p>
              </div>
            </div>

            <div className="complaint-step">
              <span>03</span>
              <div>
                <strong>Resolution</strong>
                <p>You can track updates until the issue is resolved.</p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer>
        © 2026 CampusCare | College Grievance Redressal System
      </footer>
    </div>
  )
}

export default NewComplaint

