
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/http";

function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchEvents() {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/events/events/");
      setEvents(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  if (loading) {
    return <div className="page-container"><p>Loading events...</p></div>;
  }

  if (error) {
    return (
      <div className="page-container">
        <p className="error-message">{error}</p>
        <button onClick={fetchEvents}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Events</h1>
          <p>Manage events, landing pages, tickets and registrations.</p>
        </div>
        <Link to="/dashboard/events/new" className="primary-btn">
          + Create Event
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="empty-state">
          <h3>No events created yet</h3>
          <p>Create your first event to get started.</p>
          <Link to="/dashboard/events/new" className="primary-btn">
            Create Your First Event
          </Link>
        </div>
      ) : (
        <div className="event-grid">
          {events.map((event) => (
            <div className="event-card" key={event.id}>
              {event.banner && (
                <img
                  src={event.banner}
                  alt={event.name}
                  className="event-banner"
                />
              )}

              <div className="event-card-content">
                <div className="event-card-heading">
                  <h3>{event.name}</h3>
                  <span className={`status-badge ${event.is_published ? "published" : "draft"}`}>
                    {event.is_published ? "Published" : "Draft"}
                  </span>
                </div>

                <p className="event-description">
                  {event.description || "No description added."}
                </p>

                <div className="event-details">
                  <p><strong>Date:</strong> {event.date || "Not specified"}</p>
                  <p><strong>Category:</strong> {event.category || "Not specified"}</p>
                  <p>
                    <strong>Venue:</strong>{" "}
                    {event.is_online ? "Online Event" : event.venue || "Not specified"}
                  </p>
                  <p>
                    <strong>Registrations:</strong>{" "}
                    {event.registration_count ?? 0} / {event.max_registrations ?? "Unlimited"}
                  </p>
                </div>

                <div className="event-card-actions">
                  <Link
                    to={`/dashboard/events/${event.id}/builder`}
                    className="primary-btn"
                  >
                    Build Landing Page
                  </Link>

                  <Link
                    to={`/dashboard/events/${event.id}/registration-builder`}
                    className="secondary-btn"
                  >
                    Registration Form & Tickets
                  </Link>

                  <Link
                    to={`/dashboard/events/${event.id}/participants`}
                    className="secondary-btn"
                  >
                    Participants
                  </Link>

                  {event.is_published && event.slug && (
                    <Link
                      to={`/event/${event.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="secondary-btn"
                    >
                      View Public Page
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EventList;
