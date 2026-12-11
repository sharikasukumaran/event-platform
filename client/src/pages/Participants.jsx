import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/http";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

function getList(data) {
  if (Array.isArray(data)) return data;
  return data?.results || [];
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString();
}

function Participants() {
  const { eventId } = useParams();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [search, setSearch] = useState("");
  const [ticket, setTicket] = useState("");
  const [date, setDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  async function loadParticipants(filters = {}) {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (filters.search?.trim()) {
        params.set("search", filters.search.trim());
      }
      if (filters.ticket) {
        params.set("ticket", filters.ticket);
      }
      if (filters.date) {
        params.set("date", filters.date);
      }

      const query = params.toString();
      const path = `/registrations/events/${eventId}/participants/${query ? `?${query}` : ""}`;

      const data = await apiRequest(path);
      setParticipants(getList(data));
    } catch (err) {
      setError(err.message || "Unable to load participants.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadPage() {
      try {
        const [eventData, ticketData] = await Promise.all([
          apiRequest(`/events/events/${eventId}/`),
          apiRequest(`/events/events/${eventId}/tickets/`),
        ]);

        setEvent(eventData);
        setTickets(getList(ticketData));
      } catch (err) {
        setError(err.message || "Unable to load event information.");
      }

      await loadParticipants();
    }

    loadPage();
  }, [eventId]);

  function handleFilter(event) {
    event.preventDefault();
    loadParticipants({ search, ticket, date });
  }

  function clearFilters() {
    setSearch("");
    setTicket("");
    setDate("");
    loadParticipants({});
  }

  async function downloadCSV() {
    try {
      setExporting(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      const response = await fetch(
        `${API_BASE}/registrations/events/${eventId}/participants/export/`,
        {
          method: "GET",
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.detail || "Unable to download the participant CSV."
        );
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `event-${eventId}-participants.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "CSV download failed.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <div style={styles.topBar}>
          <div>
            <Link to="/dashboard/events" style={styles.backLink}>
              ← Back to Events
            </Link>
            <h1 style={styles.heading}>Participants</h1>
            <p style={styles.subtitle}>
              {event?.name || "Event participant management"}
            </p>
          </div>

          <button
            onClick={downloadCSV}
            disabled={exporting}
            style={styles.exportButton}
          >
            {exporting ? "Preparing CSV..." : "Download CSV"}
          </button>
        </div>

        <div style={styles.summary}>
          <div>
            <span style={styles.summaryNumber}>{participants.length}</span>
            <span style={styles.summaryLabel}>Participants displayed</span>
          </div>
          <div>
            <span style={styles.summaryNumber}>{tickets.length}</span>
            <span style={styles.summaryLabel}>Ticket categories</span>
          </div>
        </div>

        <form onSubmit={handleFilter} style={styles.filters}>
          <input
            type="text"
            placeholder="Search by name, email or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.input}
          />

          <select
            value={ticket}
            onChange={(e) => setTicket(e.target.value)}
            style={styles.input}
          >
            <option value="">All ticket categories</option>
            {tickets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={styles.input}
          />

          <button type="submit" style={styles.filterButton}>
            Apply Filters
          </button>

          <button
            type="button"
            onClick={clearFilters}
            style={styles.clearButton}
          >
            Clear
          </button>
        </form>

        {error && <div style={styles.error}>{error}</div>}

        {loading ? (
          <p style={styles.message}>Loading participants...</p>
        ) : participants.length === 0 ? (
          <div style={styles.empty}>
            <h3>No participants found</h3>
            <p>Participants will appear here after registering for your event.</p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Registration ID</th>
                  <th style={styles.th}>Participant</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Phone</th>
                  <th style={styles.th}>Ticket</th>
                  <th style={styles.th}>Registered At</th>
                  <th style={styles.th}>Answers</th>
                </tr>
              </thead>

              <tbody>
                {participants.map((participant) => (
                  <tr key={participant.id}>
                    <td style={styles.td}>
                      {participant.registration_id}
                    </td>
                    <td style={styles.td}>
                      <strong>{participant.full_name}</strong>
                    </td>
                    <td style={styles.td}>{participant.email}</td>
                    <td style={styles.td}>{participant.phone || "-"}</td>
                    <td style={styles.td}>
                      {participant.ticket_name || "-"}
                    </td>
                    <td style={styles.td}>
                      {formatDate(participant.created_at)}
                    </td>
                    <td style={styles.td}>
                      <details>
                        <summary style={styles.answerLink}>View answers</summary>
                        <pre style={styles.answers}>
                          {JSON.stringify(participant.answers || {}, null, 2)}
                        </pre>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f7fb",
    padding: "30px 18px",
    fontFamily: "Arial, sans-serif",
  },
  container: {
    maxWidth: "1250px",
    margin: "0 auto",
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "25px",
  },
  backLink: {
    color: "#2563eb",
    textDecoration: "none",
    fontSize: "14px",
  },
  heading: {
    fontSize: "30px",
    margin: "12px 0 5px",
    color: "#172033",
  },
  subtitle: {
    color: "#64748b",
    margin: 0,
  },
  exportButton: {
    background: "#15803d",
    color: "white",
    border: "none",
    borderRadius: "7px",
    padding: "12px 19px",
    cursor: "pointer",
    fontWeight: "600",
  },
  summary: {
    display: "flex",
    gap: "18px",
    flexWrap: "wrap",
    marginBottom: "22px",
  },
  summaryNumber: {
    display: "block",
    fontSize: "25px",
    fontWeight: "700",
    color: "#1d4ed8",
  },
  summaryLabel: {
    color: "#64748b",
    fontSize: "13px",
  },
  filters: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    background: "white",
    padding: "18px",
    borderRadius: "10px",
    marginBottom: "20px",
  },
  input: {
    flex: "1 1 180px",
    minWidth: "150px",
    padding: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    background: "white",
  },
  filterButton: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "11px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  clearButton: {
    background: "#e5e7eb",
    color: "#374151",
    border: "none",
    padding: "11px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  tableWrapper: {
    width: "100%",
    overflowX: "auto",
    background: "white",
    borderRadius: "10px",
    border: "1px solid #e5e7eb",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "950px",
  },
  th: {
    textAlign: "left",
    padding: "14px",
    background: "#f1f5f9",
    color: "#334155",
    fontSize: "13px",
    borderBottom: "1px solid #e2e8f0",
  },
  td: {
    padding: "14px",
    fontSize: "13px",
    color: "#334155",
    borderBottom: "1px solid #e5e7eb",
    verticalAlign: "top",
  },
  answerLink: {
    color: "#2563eb",
    cursor: "pointer",
  },
  answers: {
    whiteSpace: "pre-wrap",
    maxWidth: "220px",
    fontSize: "12px",
  },
  error: {
    padding: "13px",
    color: "#b91c1c",
    background: "#fee2e2",
    borderRadius: "7px",
    marginBottom: "15px",
  },
  message: {
    padding: "30px",
    textAlign: "center",
    color: "#64748b",
  },
  empty: {
    background: "white",
    padding: "45px 20px",
    textAlign: "center",
    borderRadius: "10px",
    color: "#64748b",
  },
};

export default Participants;