
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/http";
import {
  validateRegistrationField,
  validateTicketCategory,
} from "../utils/validators";

const emptyField = {
  label: "",
  field_type: "short_text",
  is_required: false,
  options: "",
};

const emptyTicket = {
  name: "",
  description: "",
  quantity: "",
  registration_start: "",
  registration_end: "",
};

function getList(data) {
  if (Array.isArray(data)) return data;
  return data?.results || [];
}

function toLocalDateTime(value) {
  if (!value) return "";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
}

function RegistrationFormBuilder() {
  const { eventId } = useParams();

  const [fields, setFields] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [fieldForm, setFieldForm] = useState({ ...emptyField });
  const [ticketForm, setTicketForm] = useState({ ...emptyTicket });

  const [editingField, setEditingField] = useState(null);
  const [editingTicket, setEditingTicket] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [ticketErrors, setTicketErrors] = useState({});

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingField, setSavingField] = useState(false);
  const [savingTicket, setSavingTicket] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [fieldData, ticketData] = await Promise.all([
        apiRequest(`/events/events/${eventId}/fields/`),
        apiRequest(`/events/events/${eventId}/tickets/`),
      ]);

      setFields(getList(fieldData));
      setTickets(getList(ticketData));
    } catch (err) {
      setError(err.message || "Unable to load registration builder.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [eventId]);

  function handleFieldChange(e) {
    const { name, value, checked, type } = e.target;

    setFieldForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
      options: name === "options" ? "" : previous.options,
    }));

    setError("");
    setSuccess("");
  }

  function handleTicketChange(e) {
    const { name, value } = e.target;

    setTicketForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setTicketErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setError("");
    setSuccess("");
  }

  function resetFieldForm() {
    setFieldForm({ ...emptyField });
    setEditingField(null);
    setFieldErrors({});
  }

  function resetTicketForm() {
    setTicketForm({ ...emptyTicket });
    setEditingTicket(null);
    setTicketErrors({});
  }

  function editField(field) {
    setEditingField(field.id);

    setFieldForm({
      label: field.label || "",
      field_type: field.field_type || "short_text",
      is_required: Boolean(field.is_required),
      options: Array.isArray(field.options)
        ? field.options.join("\n")
        : "",
    });

    setFieldErrors({});
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editTicket(ticket) {
    setEditingTicket(ticket.id);

    setTicketForm({
      name: ticket.name || "",
      description: ticket.description || "",
      quantity: String(ticket.quantity ?? ""),
      registration_start: toLocalDateTime(ticket.registration_start),
      registration_end: toLocalDateTime(ticket.registration_end),
    });

    setTicketErrors({});
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveField(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validation = validateRegistrationField(fieldForm);
    setFieldErrors(validation.errors);

    if (!validation.isValid) return;

    const isChoiceField = ["dropdown", "radio", "checkbox"].includes(
      fieldForm.field_type
    );

    const options = isChoiceField
      ? fieldForm.options
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    const currentField = fields.find(
      (field) => field.id === editingField
    );

    const payload = {
      label: fieldForm.label.trim(),
      field_type: fieldForm.field_type,
      is_required: fieldForm.is_required,
      options,
      position: editingField !== null
        ? currentField?.position ?? fields.length
        : fields.length,
    };

    try {
      setSavingField(true);

      const base = `/events/events/${eventId}/fields/`;

      await apiRequest(
        editingField !== null
          ? `${base}${editingField}/`
          : base,
        {
          method: editingField !== null ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        }
      );

      resetFieldForm();
      setSuccess(
        editingField !== null
          ? "Registration field updated successfully."
          : "Registration field added successfully."
      );

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save registration field.");
    } finally {
      setSavingField(false);
    }
  }

  async function saveTicket(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validation = validateTicketCategory(ticketForm);
    setTicketErrors(validation.errors);

    if (!validation.isValid) return;

    let registrationStart = null;
    let registrationEnd = null;

    try {
      registrationStart = ticketForm.registration_start
        ? new Date(ticketForm.registration_start).toISOString()
        : null;

      registrationEnd = ticketForm.registration_end
        ? new Date(ticketForm.registration_end).toISOString()
        : null;
    } catch {
      setTicketErrors({
        registration_start: "Enter valid registration dates.",
      });
      return;
    }

    const payload = {
      name: ticketForm.name.trim(),
      description: ticketForm.description.trim(),
      quantity: Number(ticketForm.quantity),
      registration_start: registrationStart,
      registration_end: registrationEnd,
    };

    try {
      setSavingTicket(true);

      const base = `/events/events/${eventId}/tickets/`;

      await apiRequest(
        editingTicket !== null
          ? `${base}${editingTicket}/`
          : base,
        {
          method: editingTicket !== null ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        }
      );

      resetTicketForm();
      setSuccess(
        editingTicket !== null
          ? "Ticket category updated successfully."
          : "Free ticket category added successfully."
      );

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save ticket category.");
    } finally {
      setSavingTicket(false);
    }
  }

  async function deleteField(id) {
    if (!window.confirm("Are you sure you want to delete this registration field?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await apiRequest(
        `/events/events/${eventId}/fields/${id}/`,
        { method: "DELETE" }
      );

      if (editingField === id) resetFieldForm();

      setSuccess("Registration field deleted.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete registration field.");
    }
  }

  async function deleteTicket(id) {
    if (!window.confirm("Are you sure you want to delete this ticket category?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await apiRequest(
        `/events/events/${eventId}/tickets/${id}/`,
        { method: "DELETE" }
      );

      if (editingTicket === id) resetTicketForm();

      setSuccess("Ticket category deleted.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete ticket category.");
    }
  }

  async function moveField(index, direction) {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= fields.length) return;

    const reordered = [...fields];

    [reordered[index], reordered[newIndex]] = [
      reordered[newIndex],
      reordered[index],
    ];

    try {
      setError("");

      for (let i = 0; i < reordered.length; i++) {
        await apiRequest(
          `/events/events/${eventId}/fields/${reordered[i].id}/`,
          {
            method: "PATCH",
            body: JSON.stringify({ position: i }),
          }
        );
      }

      await loadData();
      setSuccess("Registration field order updated.");
    } catch (err) {
      setError(err.message || "Unable to reorder registration fields.");
      await loadData();
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <p>Loading registration form and tickets...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <Link to="/dashboard/events">← Back to Events</Link>
          <h1>Registration Form & Ticket Builder</h1>
          <p>Create custom participant fields and free ticket categories.</p>
        </div>
      </div>

      {error && (
        <p className="error-message" role="alert">{error}</p>
      )}

      {success && (
        <p className="success-message" role="status">{success}</p>
      )}

      <section className="form-container">
        <h2>{editingField !== null ? "Edit Registration Field" : "Add Registration Field"}</h2>

        <form onSubmit={saveField} noValidate>
          <label>Field Label *</label>
          <input
            type="text"
            name="label"
            value={fieldForm.label}
            onChange={handleFieldChange}
            maxLength={200}
            placeholder="Example: College Name"
          />
          {fieldErrors.label && (
            <p className="error-message">{fieldErrors.label}</p>
          )}

          <label>Field Type *</label>
          <select
            name="field_type"
            value={fieldForm.field_type}
            onChange={handleFieldChange}
          >
            <option value="short_text">Short Text</option>
            <option value="long_text">Long Text</option>
            <option value="email">Email</option>
            <option value="phone">Phone</option>
            <option value="number">Number</option>
            <option value="dropdown">Dropdown</option>
            <option value="radio">Radio</option>
            <option value="checkbox">Checkbox</option>
            <option value="date">Date</option>
          </select>
          {fieldErrors.field_type && (
            <p className="error-message">{fieldErrors.field_type}</p>
          )}

          {["dropdown", "radio", "checkbox"].includes(fieldForm.field_type) && (
            <>
              <label>Options (one per line) *</label>
              <textarea
                name="options"
                value={fieldForm.options}
                onChange={handleFieldChange}
                rows="4"
                placeholder={"General\nVIP\nStudent"}
              />
              {fieldErrors.options && (
                <p className="error-message">{fieldErrors.options}</p>
              )}
            </>
          )}

          <label>
            <input
              type="checkbox"
              name="is_required"
              checked={fieldForm.is_required}
              onChange={handleFieldChange}
            />
            Mandatory field
          </label>

          <div className="event-card-actions">
            <button type="submit" disabled={savingField}>
              {savingField
                ? "Saving..."
                : editingField !== null
                ? "Update Field"
                : "Add Field"}
            </button>

            {editingField !== null && (
              <button type="button" onClick={resetFieldForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <h2>Registration Fields ({fields.length})</h2>

        {fields.length === 0 ? (
          <div className="empty-state">
            <p>No registration fields added yet.</p>
          </div>
        ) : (
          fields.map((field, index) => (
            <article className="event-card" key={field.id}>
              <h3>{index + 1}. {field.label}</h3>
              <p>Type: {field.field_type}</p>
              <p>{field.is_required ? "Mandatory" : "Optional"}</p>

              {Array.isArray(field.options) && field.options.length > 0 && (
                <p>Options: {field.options.join(", ")}</p>
              )}

              <div className="event-card-actions">
                <button onClick={() => editField(field)}>Edit</button>
                <button
                  onClick={() => moveField(index, -1)}
                  disabled={index === 0}
                >
                  Move Up
                </button>
                <button
                  onClick={() => moveField(index, 1)}
                  disabled={index === fields.length - 1}
                >
                  Move Down
                </button>
                <button onClick={() => deleteField(field.id)}>Delete</button>
              </div>
            </article>
          ))
        )}
      </section>

      <section className="form-container">
        <h2>{editingTicket !== null ? "Edit Ticket Category" : "Add Free Ticket Category"}</h2>

        <form onSubmit={saveTicket} noValidate>
          <label>Ticket Category Name *</label>
          <input
            type="text"
            name="name"
            value={ticketForm.name}
            onChange={handleTicketChange}
            maxLength={100}
            placeholder="Example: General Admission"
          />
          {ticketErrors.name && (
            <p className="error-message">{ticketErrors.name}</p>
          )}

          <label>Description</label>
          <textarea
            name="description"
            value={ticketForm.description}
            onChange={handleTicketChange}
            rows="3"
          />

          <label>Quantity *</label>
          <input
            type="number"
            name="quantity"
            min="1"
            step="1"
            value={ticketForm.quantity}
            onChange={handleTicketChange}
          />
          {ticketErrors.quantity && (
            <p className="error-message">{ticketErrors.quantity}</p>
          )}

          <label>Registration Starts</label>
          <input
            type="datetime-local"
            name="registration_start"
            value={ticketForm.registration_start}
            onChange={handleTicketChange}
          />
          {ticketErrors.registration_start && (
            <p className="error-message">{ticketErrors.registration_start}</p>
          )}

          <label>Registration Ends</label>
          <input
            type="datetime-local"
            name="registration_end"
            value={ticketForm.registration_end}
            onChange={handleTicketChange}
          />
          {ticketErrors.registration_end && (
            <p className="error-message">{ticketErrors.registration_end}</p>
          )}

          <div className="event-card-actions">
            <button type="submit" disabled={savingTicket}>
              {savingTicket
                ? "Saving..."
                : editingTicket !== null
                ? "Update Ticket"
                : "Add Free Ticket"}
            </button>

            {editingTicket !== null && (
              <button type="button" onClick={resetTicketForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <h2>Ticket Categories ({tickets.length})</h2>

        {tickets.length === 0 ? (
          <div className="empty-state">
            <p>No ticket categories added yet.</p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <article className="event-card" key={ticket.id}>
              <h3>{ticket.name}</h3>
              <p>{ticket.description || "No description provided."}</p>
              <p>Quantity: {ticket.quantity}</p>
              <p>Sold: {ticket.sold_count ?? "-"}</p>
              <p>Price: Free</p>

              {ticket.registration_start && (
                <p>Registration starts: {new Date(ticket.registration_start).toLocaleString()}</p>
              )}

              {ticket.registration_end && (
                <p>Registration ends: {new Date(ticket.registration_end).toLocaleString()}</p>
              )}

              <div className="event-card-actions">
                <button onClick={() => editTicket(ticket)}>Edit</button>
                <button onClick={() => deleteTicket(ticket.id)}>Delete</button>
              </div>
            </article>
          ))
        )}
      </section>

      <div className="event-card-actions">
        <Link to={`/dashboard/events/${eventId}/builder`} className="secondary-btn">
          Back to Landing Page Builder
        </Link>

        <Link to={`/dashboard/events/${eventId}/participants`} className="primary-btn">
          View Participants
        </Link>
      </div>
    </div>
  );
}

export default RegistrationFormBuilder;
