
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiRequest } from "../api/http";
import { validatePublicRegistration } from "../utils/validators";

const emptyForm = {
  full_name: "",
  email: "",
  phone: "",
  ticket_category: "",
  answers: {},
};

function PublicEvent() {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadEvent() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(
        `/registrations/public/events/${slug}/`
      );

      setEvent(data);

      setForm((previous) => ({
        ...previous,
        ticket_category: data.tickets?.length
          ? String(data.tickets[0].id)
          : "",
      }));
    } catch (err) {
      setError(err.message || "Unable to load this event.");
      setEvent(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvent();
  }, [slug]);

  function handleBasicChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setError("");
    setSuccess("");
  }

  function handleAnswerChange(fieldId, value) {
    const key = String(fieldId);

    setForm((previous) => ({
      ...previous,
      answers: {
        ...previous.answers,
        [key]: value,
      },
    }));

    setErrors((previous) => ({
      ...previous,
      [`field_${fieldId}`]: "",
    }));

    setError("");
    setSuccess("");
  }

  function renderField(field) {
    const fieldId = String(field.id);
    const value = form.answers[fieldId] ?? "";
    const common = {
      required: Boolean(field.is_required),
      style: styles.input,
    };

    if (field.field_type === "long_text") {
      return (
        <textarea
          {...common}
          rows="4"
          maxLength={5000}
          value={value}
          onChange={(e) =>
            handleAnswerChange(field.id, e.target.value)
          }
        />
      );
    }

    if (field.field_type === "dropdown") {
      return (
        <select
          {...common}
          value={value}
          onChange={(e) =>
            handleAnswerChange(field.id, e.target.value)
          }
        >
          <option value="">Select an option</option>

          {(field.options || []).map((option, index) => (
            <option key={index} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }

    if (field.field_type === "radio") {
      return (
        <div style={styles.options}>
          {(field.options || []).map((option, index) => (
            <label key={index}>
              <input
                type="radio"
                name={`field-${field.id}`}
                value={option}
                checked={value === option}
                onChange={() =>
                  handleAnswerChange(field.id, option)
                }
              />
              {" "}{option}
            </label>
          ))}
        </div>
      );
    }

    if (field.field_type === "checkbox") {
      const selected = Array.isArray(value) ? value : [];

      return (
        <div style={styles.options}>
          {(field.options || []).map((option, index) => (
            <label key={index}>
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={(e) => {
                  const updated = e.target.checked
                    ? [...selected, option]
                    : selected.filter((item) => item !== option);

                  handleAnswerChange(field.id, updated);
                }}
              />
              {" "}{option}
            </label>
          ))}
        </div>
      );
    }

    const inputTypes = {
      email: "email",
      phone: "tel",
      number: "number",
      date: "date",
    };

    return (
      <input
        {...common}
        type={inputTypes[field.field_type] || "text"}
        maxLength={field.field_type === "short_text" ? 500 : undefined}
        value={value}
        onChange={(e) =>
          handleAnswerChange(field.id, e.target.value)
        }
      />
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validation = validatePublicRegistration(
      form,
      event.fields || []
    );

    setErrors(validation.errors);

    if (!validation.isValid) return;

    try {
      setSubmitting(true);

      const result = await apiRequest(
        `/registrations/public/events/${slug}/register/`,
        {
          method: "POST",
          body: JSON.stringify({
            full_name: form.full_name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            ticket_category: Number(form.ticket_category),
            answers: form.answers,
          }),
        }
      );

      setSuccess(
        `Registration successful! Your registration ID is ${result.registration_id}.`
      );

      setForm({ ...emptyForm });
      setErrors({});

      await loadEvent();
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div style={styles.message}>
        Loading event...
      </div>
    );
  }

  if (!event) {
    return (
      <div style={styles.message}>
        <h2>Event Not Found</h2>
        <p>{error || "This event may not exist or may no longer be published."}</p>
        <button onClick={loadEvent}>Try Again</button>
      </div>
    );
  }

  const tickets = event.tickets || [];
  const fields = event.fields || [];
  const sections = event.sections || [];

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {event.banner && (
          <img
            src={event.banner}
            alt={event.name}
            style={styles.banner}
          />
        )}

        <header style={styles.header}>
          {event.logo && (
            <img
              src={event.logo}
              alt="Event Logo"
              style={styles.logo}
            />
          )}

          <h1>{event.name}</h1>
          <p>{event.description}</p>

          <p>
            <strong>Date:</strong> {event.date}
          </p>

          <p>
            <strong>Time:</strong> {event.start_time} - {event.end_time}
          </p>

          <p>
            <strong>Venue:</strong>{" "}
            {event.is_online ? "Online Event" : event.venue}
          </p>

          {event.category && (
            <p>
              <strong>Category:</strong> {event.category}
            </p>
          )}

          {event.contact_email && (
            <p>
              <strong>Contact:</strong> {event.contact_email}
            </p>
          )}
        </header>

        {sections.map((section) => (
          <section key={section.id} style={styles.section}>
            <h2>{section.title}</h2>

            <p style={{ whiteSpace: "pre-wrap" }}>
              {section.content}
            </p>

            {section.image && (
              <img
                src={section.image}
                alt={section.title || "Event section"}
                style={styles.sectionImage}
              />
            )}
          </section>
        ))}

        <section style={styles.section}>
          <h2>Register for this Event</h2>

          {error && (
            <p style={styles.error} role="alert">{error}</p>
          )}

          {success && (
            <p style={styles.success} role="status">{success}</p>
          )}

          {!event.registration_available ? (
            <p>Registration is currently unavailable or closed.</p>
          ) : tickets.length === 0 ? (
            <p>No ticket categories are currently available.</p>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <label style={styles.label}>
                Full Name *
              </label>
              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleBasicChange}
                maxLength={150}
                style={styles.input}
              />
              {errors.full_name && (
                <p style={styles.fieldError}>{errors.full_name}</p>
              )}

              <label style={styles.label}>
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleBasicChange}
                style={styles.input}
              />
              {errors.email && (
                <p style={styles.fieldError}>{errors.email}</p>
              )}

              <label style={styles.label}>
                Phone *
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleBasicChange}
                style={styles.input}
              />
              {errors.phone && (
                <p style={styles.fieldError}>{errors.phone}</p>
              )}

              <label style={styles.label}>
                Ticket Category *
              </label>
              <select
                name="ticket_category"
                value={form.ticket_category}
                onChange={handleBasicChange}
                style={styles.input}
              >
                <option value="">Select a ticket category</option>

                {tickets.map((ticket) => (
                  <option key={ticket.id} value={ticket.id}>
                    {ticket.name} - Free
                  </option>
                ))}
              </select>
              {errors.ticket_category && (
                <p style={styles.fieldError}>
                  {errors.ticket_category}
                </p>
              )}

              {fields.map((field) => (
                <div key={field.id}>
                  <label style={styles.label}>
                    {field.label} {field.is_required ? "*" : ""}
                  </label>

                  {renderField(field)}

                  {errors[`field_${field.id}`] && (
                    <p style={styles.fieldError}>
                      {errors[`field_${field.id}`]}
                    </p>
                  )}
                </div>
              ))}

              <button
                type="submit"
                disabled={submitting}
                style={styles.button}
              >
                {submitting
                  ? "Submitting..."
                  : "Complete Registration"}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    padding: "30px 15px",
    fontFamily: "Arial, sans-serif",
  },
  container: {
    maxWidth: "850px",
    margin: "auto",
    background: "#fff",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 3px 15px rgba(0,0,0,0.08)",
  },
  banner: {
    width: "100%",
    maxHeight: "350px",
    objectFit: "cover",
  },
  header: {
    padding: "35px",
    textAlign: "center",
    borderBottom: "1px solid #eee",
  },
  logo: {
    width: "80px",
    height: "80px",
    objectFit: "contain",
  },
  section: {
    padding: "25px 35px",
    borderBottom: "1px solid #eee",
  },
  sectionImage: {
    maxWidth: "100%",
    marginTop: "15px",
    borderRadius: "8px",
  },
  label: {
    display: "block",
    marginTop: "18px",
    marginBottom: "7px",
    fontWeight: "600",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "15px",
  },
  options: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginTop: "10px",
  },
  button: {
    width: "100%",
    padding: "14px",
    marginTop: "25px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    cursor: "pointer",
  },
  error: {
    color: "#b91c1c",
    background: "#fee2e2",
    padding: "12px",
    borderRadius: "6px",
  },
  fieldError: {
    color: "#dc2626",
    fontSize: "13px",
    marginTop: "5px",
  },
  success: {
    color: "#166534",
    background: "#dcfce7",
    padding: "12px",
    borderRadius: "6px",
  },
  message: {
    padding: "40px",
    textAlign: "center",
  },
};

export default PublicEvent;
