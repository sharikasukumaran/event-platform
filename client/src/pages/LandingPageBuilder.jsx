
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/http";
import {
  validateLandingSection,
  validateImageFile,
} from "../utils/validators";

const emptyForm = {
  title: "",
  content: "",
  image: null,
  is_visible: true,
};

function LandingPageBuilder() {
  const { eventId } = useParams();

  const [event, setEvent] = useState(null);
  const [sections, setSections] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [eventData, sectionData] = await Promise.all([
        apiRequest(`/events/events/${eventId}/`),
        apiRequest(`/events/events/${eventId}/sections/`),
      ]);

      setEvent(eventData);
      setSections(
        Array.isArray(sectionData)
          ? sectionData
          : sectionData.results || []
      );
    } catch (err) {
      setError(err.message || "Unable to load landing page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [eventId]);

  function handleChange(e) {
    const { name, value, checked, files, type } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : type === "file"
          ? files[0] || null
          : value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setError("");
    setSuccess("");
  }

  function resetForm() {
    setForm({ ...emptyForm });
    setEditId(null);
    setErrors({});
    setSuccess("");
  }

  function editSection(section) {
    setEditId(section.id);

    setForm({
      title: section.title || "",
      content: section.content || "",
      image: null,
      is_visible: Boolean(section.is_visible),
    });

    setErrors({});
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveSection(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validation = validateLandingSection(form);
    const newErrors = { ...validation.errors };

    const imageError = validateImageFile(form.image);
    if (imageError) newErrors.image = imageError;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    try {
      setSaving(true);

      const data = new FormData();

      data.append("title", form.title.trim());
      data.append("content", form.content.trim());
      data.append("is_visible", String(form.is_visible));

      const existingSection = sections.find(
        (section) => section.id === editId
      );

      const position = editId !== null
        ? existingSection?.position ?? sections.length
        : sections.length;

      data.append("position", String(position));

      if (form.image) {
        data.append("image", form.image);
      }

      const base = `/events/events/${eventId}/sections/`;

      await apiRequest(
        editId ? `${base}${editId}/` : base,
        {
          method: editId ? "PATCH" : "POST",
          body: data,
        }
      );

      resetForm();
      setSuccess(
        editId
          ? "Section updated successfully."
          : "Section added successfully."
      );

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save section.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteSection(id) {
    if (!window.confirm("Are you sure you want to delete this section?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await apiRequest(
        `/events/events/${eventId}/sections/${id}/`,
        { method: "DELETE" }
      );

      if (editId === id) resetForm();

      setSuccess("Section deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete section.");
    }
  }

  async function moveSection(index, direction) {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= sections.length) return;

    const reordered = [...sections];

    [reordered[index], reordered[newIndex]] = [
      reordered[newIndex],
      reordered[index],
    ];

    try {
      setError("");
      setSuccess("");

      for (let i = 0; i < reordered.length; i++) {
        await apiRequest(
          `/events/events/${eventId}/sections/${reordered[i].id}/`,
          {
            method: "PATCH",
            body: JSON.stringify({ position: i }),
          }
        );
      }

      await loadData();
      setSuccess("Section order updated.");
    } catch (err) {
      setError(err.message || "Unable to reorder sections.");
      await loadData();
    }
  }

  async function togglePublish() {
    try {
      setPublishing(true);
      setError("");
      setSuccess("");

      const action = event.is_published ? "unpublish" : "publish";

      const response = await apiRequest(
        `/events/events/${eventId}/${action}/`,
        { method: "POST" }
      );

      await loadData();

      setSuccess(
        response.message ||
        (action === "publish"
          ? "Event published successfully."
          : "Event unpublished successfully.")
      );
    } catch (err) {
      setError(err.message || "Unable to change event publication status.");
    } finally {
      setPublishing(false);
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <p>Loading landing page builder...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="page-container">
        <p className="error-message">{error || "Event not found."}</p>
        <button onClick={loadData}>Try Again</button>
        <Link to="/dashboard/events">Back to Events</Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <Link to="/dashboard/events">← Back to Events</Link>
          <h1>Landing Page Builder</h1>
          <p>{event.name}</p>
        </div>

        <button
          type="button"
          onClick={togglePublish}
          disabled={publishing}
        >
          {publishing
            ? "Updating..."
            : event.is_published
            ? "Unpublish Event"
            : "Publish Event"}
        </button>
      </div>

      {error && (
        <p className="error-message" role="alert">{error}</p>
      )}

      {success && (
        <p className="success-message" role="status">{success}</p>
      )}

      {event.is_published && event.slug && (
        <div className="event-card">
          <h3>Your event is published</h3>
          <p>Public URL:</p>
          <a
            href={`/event/${event.slug}`}
            target="_blank"
            rel="noreferrer"
          >
            Open Public Event Page
          </a>
          <button
            type="button"
            onClick={() =>
              navigator.clipboard.writeText(
                `${window.location.origin}/event/${event.slug}`
              )
            }
          >
            Copy Public Link
          </button>
        </div>
      )}

      <section className="form-container">
        <h2>{editId ? "Edit Section" : "Add Landing Page Section"}</h2>

        <form onSubmit={saveSection} noValidate>
          <label>Section Title</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={200}
            placeholder="Example: About the Event"
          />
          {errors.title && (
            <p className="error-message">{errors.title}</p>
          )}

          <label>Section Content</label>
          <textarea
            name="content"
            rows="5"
            value={form.content}
            onChange={handleChange}
            placeholder="Enter section content..."
          />
          {errors.content && (
            <p className="error-message">{errors.content}</p>
          )}

          <label>Section Image</label>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
          />
          {errors.image && (
            <p className="error-message">{errors.image}</p>
          )}

          {form.image && (
            <p>Selected image: {form.image.name}</p>
          )}

          <label>
            <input
              type="checkbox"
              name="is_visible"
              checked={form.is_visible}
              onChange={handleChange}
            />
            Show this section on the public page
          </label>

          <div className="event-card-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editId
                ? "Update Section"
                : "Add Section"}
            </button>

            {editId && (
              <button type="button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <h2>Landing Page Sections ({sections.length})</h2>

        {sections.length === 0 ? (
          <div className="empty-state">
            <h3>No sections added yet</h3>
            <p>Add sections to build your event landing page.</p>
          </div>
        ) : (
          sections.map((section, index) => (
            <article className="event-card" key={section.id}>
              <div className="event-card-heading">
                <h3>
                  {index + 1}. {section.title || `Section ${index + 1}`}
                </h3>
                <span className={`status-badge ${section.is_visible ? "published" : "draft"}`}>
                  {section.is_visible ? "Visible" : "Hidden"}
                </span>
              </div>

              <p style={{ whiteSpace: "pre-wrap" }}>
                {section.content}
              </p>

              {section.image && (
                <img
                  src={section.image}
                  alt={section.title || "Section image"}
                  style={{ maxWidth: "300px", display: "block" }}
                />
              )}

              <div className="event-card-actions">
                <button type="button" onClick={() => editSection(section)}>
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => moveSection(index, -1)}
                  disabled={index === 0}
                >
                  Move Up
                </button>

                <button
                  type="button"
                  onClick={() => moveSection(index, 1)}
                  disabled={index === sections.length - 1}
                >
                  Move Down
                </button>

                <button
                  type="button"
                  onClick={() => deleteSection(section.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      <div className="event-card-actions">
        <Link
          to={`/dashboard/events/${eventId}/registration-builder`}
          className="primary-btn"
        >
          Continue to Registration Form & Tickets
        </Link>

        <Link
          to={`/dashboard/events/${eventId}/participants`}
          className="secondary-btn"
        >
          View Participants
        </Link>
      </div>
    </div>
  );
}

export default LandingPageBuilder;
