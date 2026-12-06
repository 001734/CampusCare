
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../App.css";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const token = localStorage.getItem("campuscareToken");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "https://campuscare-1-9rlq.onrender.com/api/notifications",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load notifications");
      }

      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      const response = await fetch(
        `https://campuscare-1-9rlq.onrender.com/api/notifications/${notificationId}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update notification");
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notification_id === notificationId
            ? { ...notification, is_read: 1 }
            : notification
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      setUpdating(true);

      const response = await fetch(
        "https://campuscare-1-9rlq.onrender.com/api/notifications/read-all",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update notifications");
      }

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          is_read: 1,
        }))
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return <div className="dashboard-container">Loading notifications...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated about your campus complaints.</p>
        </div>

        <Link to="/" className="btn-secondary">
          Logout
        </Link>
      </div>

      <div className="dashboard-card">
        <div className="notification-heading">
          <div>
            <h2>Your Notifications</h2>
            <p>{unreadCount} unread notification(s)</p>
          </div>

          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || updating}
          >
            {updating ? "Updating..." : "Mark All as Read"}
          </button>
        </div>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={fetchNotifications}>Retry</button>
          </div>
        )}

        {!error && notifications.length === 0 && (
          <p>No notifications available.</p>
        )}

        {!error &&
          notifications.map((notification) => (
            <div
              key={notification.notification_id}
              className={`notification-item ${
                notification.is_read ? "read" : "unread"
              }`}
            >
              <div>
                <strong>{notification.message}</strong>

                <p>
                  Complaint ID:{" "}
                  {notification.complaint_id
                    ? `CC-${String(notification.complaint_id).padStart(4, "0")}`
                    : "N/A"}
                </p>

                <small>{formatDate(notification.created_at)}</small>
              </div>

              {!notification.is_read && (
                <button
                  onClick={() => markAsRead(notification.notification_id)}
                >
                  Mark as Read
                </button>
              )}

              {notification.is_read === 1 && (
                <span>Read</span>
              )}
            </div>
          ))}
      </div>

      <Link to="/" className="back-link">
        Back to Login
      </Link>
    </div>
  );
}

export default Notifications;

