
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/http";

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await apiRequest("/events/events/");
        setEvents(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const totalEvents = events.length;
  const publishedEvents = events.filter(event => event.is_published).length;
  const draftEvents = totalEvents - publishedEvents;
  const upcomingEvents = events.filter(
    event => event.event_date && event.event_date >= today
  ).length;

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <span className="auth-eyebrow">WORKSPACE OVERVIEW</span>
          <h2>Dashboard</h2>
          <p>Manage your events and track your organization's activity.</p>
        </div>
        <Link to="/dashboard/events/new" className="primary-btn">
          + Create Event
        </Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <span>📅</span>
          <h2>{loading ? "..." : totalEvents}</h2>
          <p>Total Events</p>
        </div>

        <div className="dashboard-card">
          <span>🌐</span>
          <h2>{loading ? "..." : publishedEvents}</h2>
          <p>Published Events</p>
        </div>

        <div className="dashboard-card">
          <span>📝</span>
          <h2>{loading ? "..." : draftEvents}</h2>
          <p>Draft Events</p>
        </div>

        <div className="dashboard-card">
          <span>⏳</span>
          <h2>{loading ? "..." : upcomingEvents}</h2>
          <p>Upcoming Events</p>
        </div>
      </div>

      <h3 className="section-title">Quick Actions</h3>

      <div className="dashboard-grid">
        <Link to="/dashboard/events/new" className="dashboard-card action-card">
          <span>➕</span>
          <h3>Create a New Event</h3>
          <p>Set up an event and configure its details.</p>
        </Link>

        <Link to="/dashboard/events" className="dashboard-card action-card">
          <span>📋</span>
          <h3>Manage Your Events</h3>
          <p>View and update your existing events.</p>
        </Link>
      </div>

      <h3 className="section-title">Recent Events</h3>

      {loading && <p>Loading your events...</p>}

      {!loading && !error && events.length === 0 && (
        <div className="empty-state">
          <h3>No events yet</h3>
          <p>Create your first event to get started.</p>
          <Link to="/dashboard/events/new" className="primary-btn">
            Create Event
          </Link>
        </div>
      )}

      {!loading && events.length > 0 && (
        <div className="event-grid">
          {[...events]
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 3)
            .map(event => (
              <div className="event-card" key={event.id}>
                <span className={`status ${event.is_published ? "published" : "draft"}`}>
                  {event.is_published ? "Published" : "Draft"}
                </span>
                <h3>{event.name}</h3>
                <p>📅 {event.event_date}</p>
                <p>📍 {event.is_online ? "Online" : event.venue}</p>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
