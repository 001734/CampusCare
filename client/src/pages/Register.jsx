
// import '../App.css'

// function Register() {
//   const handleSubmit = (event) => {
//     event.preventDefault()
//     alert('Registration form submitted! Backend connection is coming next.')
//   }

//   return (
//     <div className="app">
//       <header className="navbar">
//         <div className="logo">
//           <span className="logo-icon">CC</span>
//           <span>CampusCare</span>
//         </div>

//         <span className="nav-label">
//           Student Registration
//         </span>
//       </header>

//       <main className="login-container">
//         <div className="login-card">
//           <h1>Create Your Account</h1>

//           <p className="subtitle">
//             Join CampusCare and make your voice heard.
//           </p>

//           <form onSubmit={handleSubmit}>
//             <label>Full Name</label>
//             <input
//               type="text"
//               placeholder="Enter your full name"
//               required
//             />

//             <label>Student Email</label>
//             <input
//               type="email"
//               placeholder="Enter your college email"
//               required
//             />

//             <label>Roll Number</label>
//             <input
//               type="text"
//               placeholder="Enter your roll number"
//               required
//             />

//             <label>Department</label>
//             <input
//               type="text"
//               placeholder="e.g. Computer Science"
//               required
//             />

//             <label>Password</label>
//             <input
//               type="password"
//               placeholder="Create a password"
//               minLength="8"
//               required
//             />

//             <label>Confirm Password</label>
//             <input
//               type="password"
//               placeholder="Confirm your password"
//               minLength="8"
//               required
//             />

//             <button type="submit">
//               Create Account
//             </button>
//           </form>

//           <p className="register-text">
//             Already registered? <a href="/">Sign In</a>
//           </p>
//         </div>
//       </main>

//       <footer>
//         © 2026 CampusCare | College Grievance Redressal System
//       </footer>
//     </div>
//   )
// }

// export default Register



@'
import { useEffect, useState } from 'react'
import '../App.css'

const API = 'https://campuscare-1-9rlq.onrender.com/api'

function Register() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    roll_number: '',
    department_id: '',
    password: '',
    confirm_password: ''
  })

  useEffect(() => {
    fetch(`${API}/departments`)
      .then(async response => {
        const data = await response.json()
        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load departments')
        }
        setDepartments(data.departments || [])
      })
      .catch(error => setMessage(error.message))
  }, [])

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (form.password !== form.confirm_password) {
      setMessage('Passwords do not match.')
      return
    }

    if (form.password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          roll_number: form.roll_number.trim(),
          department_id: Number(form.department_id),
          password: form.password
        })
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Registration failed')
      }

      setMessage('Account created successfully! Redirecting to login...')
      setTimeout(() => {
        window.location.href = '/'
      }, 1800)

    } catch (error) {
      setMessage(error.message || 'Cannot connect to backend server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">CC</span>
          <span>CampusCare</span>
        </div>
        <span className="nav-label">Student Registration</span>
      </header>

      <main className="login-container">
        <div className="login-card">
          <h1>Create Your Account</h1>
          <p className="subtitle">
            Join CampusCare and make your voice heard.
          </p>

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>
            <input
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />

            <label>Student Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />

            <label>Roll Number</label>
            <input
              name="roll_number"
              value={form.roll_number}
              onChange={handleChange}
              placeholder="Enter your roll number"
              required
            />

            <label>Department</label>
            <select
              name="department_id"
              value={form.department_id}
              onChange={handleChange}
              required
            >
              <option value="">Select your department</option>
              {departments.map(department => (
                <option
                  key={department.department_id}
                  value={department.department_id}
                >
                  {department.department_name}
                </option>
              ))}
            </select>

            <label>Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              minLength={8}
              required
            />

            <label>Confirm Password</label>
            <input
              name="confirm_password"
              type="password"
              value={form.confirm_password}
              onChange={handleChange}
              placeholder="Confirm your password"
              minLength={8}
              required
            />

            {message && (
              <p role="alert" style={{ margin: '12px 0', color: '#b45309' }}>
                {message}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="register-text">
            Already registered? <a href="/">Sign In</a>
          </p>
        </div>
      </main>

      <footer>
        © 2026 CampusCare | College Grievance Redressal System
      </footer>
    </div>
  )
}

export default Register
'@ | Set-Content ".\client\src\pages\Register.jsx" -Encoding utf8
