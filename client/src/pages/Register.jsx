
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "https://campuscare-1-9rlq.onrender.com/api";

export default function Register() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    roll_number: "",
    department_id: "",
    password: "",
    confirmPassword: "",
  });

  // Load departments from the backend
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch(`${API_URL}/departments`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load departments.");
        }

        setDepartments(
          Array.isArray(data.departments) ? data.departments : []
        );
      } catch (error) {
        setMessage(
          "Could not load departments. Please refresh the page and try again."
        );
        setMessageType("error");
      } finally {
        setLoadingDepartments(false);
      }
    };

    fetchDepartments();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    const {
      full_name,
      email,
      roll_number,
      department_id,
      password,
      confirmPassword,
    } = formData;

    if (
      !full_name.trim() ||
      !email.trim() ||
      !roll_number.trim() ||
      !department_id ||
      !password ||
      !confirmPassword
    ) {
      setMessage("Please fill in all fields.");
      setMessageType("error");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: full_name.trim(),
          email: email.trim(),
          roll_number: roll_number.trim(),
          department_id: Number(department_id),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage("Registration successful! Redirecting to login...");
      setMessageType("success");

      setFormData({
        full_name: "",
        email: "",
        roll_number: "",
        department_id: "",
        password: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate("/");
      }, 1800);
    } catch (error) {
      setMessage(
        error.message === "Failed to fetch"
          ? "Cannot connect to the backend. Please try again."
          : error.message
      );
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  const styles = {
    page: {
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "30px 16px",
      background: "linear-gradient(135deg, #eef2ff, #f8fafc)",
      fontFamily: "Arial, sans-serif",
    },
    card: {
      width: "100%",
      maxWidth: "460px",
      padding: "32px",
      background: "#ffffff",
      borderRadius: "14px",
      boxShadow: "0 8px 30px rgba(0,0,0,0.09)",
    },
    heading: {
      textAlign: "center",
      color: "#1e293b",
      marginBottom: "8px",
      fontSize: "28px",
    },
    subtitle: {
      textAlign: "center",
      color: "#64748b",
      marginBottom: "26px",
      fontSize: "14px",
    },
    label: {
      display: "block",
      marginBottom: "7px",
      fontSize: "14px",
      fontWeight: "600",
      color: "#334155",
    },
    input: {
      width: "100%",
      padding: "12px",
      marginBottom: "17px",
      border: "1px solid #cbd5e1",
      borderRadius: "7px",
      fontSize: "14px",
      boxSizing: "border-box",
      background: "#fff",
      color: "#1e293b",
    },
    button: {
      width: "100%",
      padding: "13px",
      border: "none",
      borderRadius: "7px",
      background: "#2563eb",
      color: "#fff",
      fontSize: "16px",
      fontWeight: "600",
      cursor: "pointer",
      marginTop: "5px",
    },
    message: {
      padding: "11px",
      borderRadius: "7px",
      marginBottom: "16px",
      fontSize: "14px",
      background: messageType === "success" ? "#dcfce7" : "#fee2e2",
      color: messageType === "success" ? "#166534" : "#991b1b",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>CampusCare</h1>

        <p style={styles.subtitle}>
          Create your student account
        </p>

        {message && (
          <div style={styles.message} role="alert">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Full Name</label>
          <input
            style={styles.input}
            type="text"
            name="full_name"
            placeholder="Enter your full name"
            value={formData.full_name}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Email Address</label>
          <input
            style={styles.input}
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Roll Number</label>
          <input
            style={styles.input}
            type="text"
            name="roll_number"
            placeholder="Enter your roll number"
            value={formData.roll_number}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Department</label>
          <select
            style={{
              ...styles.input,
              cursor: "pointer",
            }}
            name="department_id"
            value={formData.department_id}
            onChange={handleChange}
            disabled={loadingDepartments || departments.length === 0}
            required
          >
            <option value="">
              {loadingDepartments
                ? "Loading departments..."
                : departments.length === 0
                ? "No departments available"
                : "Select your department"}
            </option>

            {departments.map((department) => (
              <option
                key={department.department_id}
                value={department.department_id}
              >
                {department.department_name}
              </option>
            ))}
          </select>

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password"
            name="password"
            placeholder="Create a password (minimum 8 characters)"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          <label style={styles.label}>Confirm Password</label>
          <input
            style={styles.input}
            type="password"
            name="confirmPassword"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            minLength={8}
            required
          />

          <button
            style={{
              ...styles.button,
              opacity: submitting ? 0.7 : 1,
            }}
            type="submit"
            disabled={submitting || loadingDepartments || departments.length === 0}
          >
            {submitting ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: "22px",
            fontSize: "14px",
            color: "#64748b",
          }}
        >
          Already have an account?{" "}
          <Link
            to="/"
            style={{
              color: "#2563eb",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
