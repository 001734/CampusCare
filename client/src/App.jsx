
// // // import "./App.css";

// // // function App() {
// // //   return (
// // //     <div className="app">
// // //       <header className="navbar">
// // //         <h2>Campus<span>Care</span></h2>
// // //         <p>Campus Grievance Management System</p>
// // //       </header>

// // //       <main className="login-container">
// // //         <div className="login-card">
// // //           <div className="logo">CC</div>

// // //           <h1>Welcome to CampusCare</h1>
// // //           <p className="subtitle">
// // //             Your voice matters. We are here to help.
// // //           </p>

// // //           <form>
// // //             <label htmlFor="email">Email Address</label>
// // //             <input
// // //               type="email"
// // //               id="email"
// // //               placeholder="Enter your college email"
// // //               required
// // //             />

// // //             <label htmlFor="password">Password</label>
// // //             <input
// // //               type="password"
// // //               id="password"
// // //               placeholder="Enter your password"
// // //               required
// // //             />

// // //             <button type="submit">Sign In</button>
// // //           </form>

// // //           <p className="register">
// // //             New student? <a href="/register">Create an account</a>
// // //           </p>
// // //         </div>
// // //       </main>

// // //       <footer>
// // //         © 2026 CampusCare | College Grievance Redressal System
// // //       </footer>
// // //     </div>
// // //   );
// // // }

// // // export default App;




// // // import './App.css'

// // // function App() {
// // //   return (
// // //     <div className="app">
// // //       <header className="navbar">
// // //         <div className="logo">
// // //           <span className="logo-icon">CC</span>
// // //           <span>CampusCare</span>
// // //         </div>

// // //         <span className="nav-label">
// // //           Campus Grievance Management System
// // //         </span>
// // //       </header>

// // //       <main className="login-container">
// // //         <div className="login-card">
// // //           <div className="card-logo">CC</div>

// // //           <h1>Welcome to CampusCare</h1>

// // //           <p className="subtitle">
// // //             Your voice matters. We are here to help.
// // //           </p>

// // //           <form>
// // //             <label>Email Address</label>
// // //             <input
// // //               type="email"
// // //               placeholder="Enter your college email"
// // //               required
// // //             />

// // //             <label>Password</label>
// // //             <input
// // //               type="password"
// // //               placeholder="Enter your password"
// // //               required
// // //             />

// // //             <button type="submit">Sign In</button>
// // //           </form>

// // //           <p className="register-text">
// // //             New student? <a href="/register">Create an account</a>
// // //           </p>
// // //         </div>
// // //       </main>

// // //       <footer>
// // //         © 2026 CampusCare | College Grievance Redressal System
// // //       </footer>
// // //     </div>
// // //   )
// // // }

// // // export default App



// // import { BrowserRouter, Routes, Route } from 'react-router-dom'
// // import Register from './pages/Register'
// // import StudentDashboard from './pages/StudentDashboard'
// // import NewComplaint from './pages/NewComplaint'
// // import MyComplaints from './pages/MyComplaints'
// // import ComplaintDetails from './pages/ComplaintDetails'
// // import DepartmentDashboard from './pages/DepartmentDashboard'
// // import AdminDashboard from './pages/AdminDashboard'
// // import './App.css'

// // function Login() {
// //   return (
// //     <div className="app">
// //       <header className="navbar">
// //         <div className="logo">
// //           <span className="logo-icon">CC</span>
// //           <span>CampusCare</span>
// //         </div>
// //         <span className="nav-label">
// //           Campus Grievance Management System
// //         </span>
// //       </header>

// //       <main className="login-container">
// //         <div className="login-card">
// //           <div className="card-logo">CC</div>
// //           <h1>Welcome to CampusCare</h1>
// //           <p className="subtitle">
// //             Your voice matters. We are here to help.
// //           </p>

// //           <form onSubmit={(e) => e.preventDefault()}>
// //             <label>Email Address</label>
// //             <input
// //               type="email"
// //               placeholder="Enter your college email"
// //               required
// //             />

// //             <label>Password</label>
// //             <input
// //               type="password"
// //               placeholder="Enter your password"
// //               required
// //             />

// //             <button type="submit">Sign In</button>
// //           </form>

// //           <p className="register-text">
// //             New student? <a href="/register">Create an account</a>
// //           </p>
// //         </div>
// //       </main>

// //       <footer>
// //         © 2026 CampusCare | College Grievance Redressal System
// //       </footer>
// //     </div>
// //   )
// // }

// // function App() {
// //   return (
// //     <BrowserRouter>
// //       <Routes>
// //         <Route path="/" element={<Login />} />
// //         <Route path="/register" element={<Register />} />
// //         <Route path="/student/dashboard" element={<StudentDashboard />} />
// //         <Route path="/new-complaint" element={<NewComplaint />} />
// //         <Route path="/my-complaints" element={<MyComplaints />} />
// //         <Route path="/student/complaints/:id" element={<ComplaintDetails />} />
// //         <Route path="/department/dashboard"element={<DepartmentDashboard />} />
// //         <Route path="/admin/dashboard" element={<AdminDashboard />} />
        

// //       </Routes>
// //     </BrowserRouter>
// //   )
// // }

// // export default App

// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { useState } from "react";
// import "./App.css";

// function Login() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleLogin = async (e) => {
//     e.preventDefault();

//     if (!email || !password) {
//       alert("Please enter email and password.");
//       return;
//     }

//     try {
//       setLoading(true);

//       const response = await fetch("https://campuscare-1-9rlq.onrender.com/api/auth/login", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ email, password }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         alert(data.message || "Login failed.");
//         return;
//       }

//       localStorage.setItem("campuscareToken", data.token);
//       localStorage.setItem("campuscareUser", JSON.stringify(data.user));

//       if (data.user.role === "admin") {
//         window.location.href = "/admin/dashboard";
//       } else if (data.user.role === "department") {
//         window.location.href = "/department/dashboard";
//       } else {
//         window.location.href = "/student/dashboard";
//       }
//     } catch (error) {
//       console.error("Login error:", error);
//       alert("Cannot connect to server. Make sure the backend is running.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="login-container">
//       <div className="login-card">
//         <h1>CampusCare</h1>
//         <p>Campus Grievance Management System</p>

//         <h2>Welcome to CampusCare</h2>
//         <p>Your voice matters. We are here to help.</p>

//         <form onSubmit={handleLogin}>
//           <label>Email Address</label>
//           <input
//             type="email"
//             placeholder="Enter your email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//           />

//           <label>Password</label>
//           <input
//             type="password"
//             placeholder="Enter your password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />

//           <button type="submit" disabled={loading}>
//             {loading ? "Signing In..." : "Sign In"}
//           </button>
//         </form>

//         <p>
//           New student? <a href="/register">Create an account</a>
//         </p>
//       </div>
//     </div>
//   );
// }

// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<Login />} />
//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;



import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import "./App.css";

import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import NewComplaint from "./pages/NewComplaint";
import MyComplaints from "./pages/MyComplaints";
import ComplaintDetails from "./pages/ComplaintDetails";
import DepartmentDashboard from "./pages/DepartmentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Notifications from "./pages/Notifications";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("https://campuscare-1-9rlq.onrender.com/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || "Login failed");
        return;
      }

      localStorage.setItem("campuscareToken", data.token);
      localStorage.setItem("campuscareUser", JSON.stringify(data.user));

      const role = data.user?.role;

      if (role === "admin") {
        window.location.href = "/admin/dashboard";
      } else if (role === "department") {
        window.location.href = "/department/dashboard";
      } else if (role === "student") {
        window.location.href = "/student/dashboard";
      } else {
        alert("User role not found in login response.");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Cannot connect to backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>CampusCare</h1>
        <p>Campus Grievance Management System</p>
        <h2>Welcome to CampusCare</h2>
        <p>Your voice matters. We are here to help.</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p>
          New student? <a href="/register">Create an account</a>
        </p>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/new-complaint" element={<NewComplaint />} />
        <Route path="/my-complaints" element={<MyComplaints />} />
        <Route path="/student/complaints/:id" element={<ComplaintDetails />} />
        <Route path="/department/dashboard" element={<DepartmentDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/notifications" element={<Notifications />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

