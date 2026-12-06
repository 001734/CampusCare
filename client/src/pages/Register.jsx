
import { useEffect, useState } from 'react'
import '../App.css'

const API = 'https://campuscare-1-9rlq.onrender.com/api'

function Register() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingDepartments, setLoadingDepartments] = useState(true)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    roll_number: '',
    department_id: '',
    password: '',
    confirm_password: ''
  })

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const response = await fetch(`${API}/departments`)
        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load departments')
        }

        setDepartments(data.departments || [])
      } catch (error) {
        setMessage(error.message || 'Unable to connect to backend.')
        setMessageType('error')
      } finally {
        setLoadingDepartments(false)
      }
    }

    loadDepartments()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (form.password !== form.confirm_password) {
      setMessage('Passwords do not match.')
      setMessageType('error')
      return
    }

    if (form.password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      setMessageType('error')
      return
    }

    if (!form.department_id) {
      setMessage('Please select your department.')
      setMessageType('error')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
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
        throw new Error(data.message || 'Registration failed.')
      }

      setMessage('Account created successfully! Redirecting to login...')
      setMessageType('success')

      setTimeout(() => {
        window.location.href = '/'
      }, 1800)

    } catch (error) {
      setMessage(error.message || 'Unable to connect to backend.')
      setMessageType('error')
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
              placeholder="Enter your college email"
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
              disabled={loadingDepartments}
            >
              <option value="">
                {loadingDepartments
                  ? 'Loading departments...'
                  : 'Select your department'}
              </option>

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
              <p
                role="alert"
                style={{
                  margin: '12px 0',
                  color: messageType === 'success' ? 'green' : '#b45309'
                }}
              >
                {message}
              </p>
            )}

            <button type="submit" disabled={loading || loadingDepartments}>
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
