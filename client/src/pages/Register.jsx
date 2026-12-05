
import '../App.css'

function Register() {
  const handleSubmit = (event) => {
    event.preventDefault()
    alert('Registration form submitted! Backend connection is coming next.')
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">CC</span>
          <span>CampusCare</span>
        </div>

        <span className="nav-label">
          Student Registration
        </span>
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
              type="text"
              placeholder="Enter your full name"
              required
            />

            <label>Student Email</label>
            <input
              type="email"
              placeholder="Enter your college email"
              required
            />

            <label>Roll Number</label>
            <input
              type="text"
              placeholder="Enter your roll number"
              required
            />

            <label>Department</label>
            <input
              type="text"
              placeholder="e.g. Computer Science"
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Create a password"
              minLength="8"
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm your password"
              minLength="8"
              required
            />

            <button type="submit">
              Create Account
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
