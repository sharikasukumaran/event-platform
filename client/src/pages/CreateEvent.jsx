
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiRequest } from "../api/http";
import { validateEvent, validateImageFile } from "../utils/validators";

function CreateEvent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    date: "",
    start_time: "",
    end_time: "",
    venue: "",
    is_online: false,
    contact_email: "",
    max_registrations: "",
    banner: null,
    logo: null,
  });

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked, files } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : type === "file"
          ? files[0] || null
          : value,
    }));

    setErrors((previous) => ({ ...previous, [name]: "" }));
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const validation = validateEvent(form);
    const newErrors = { ...validation.errors };

    const bannerError = validateImageFile(form.banner);
    const logoError = validateImageFile(form.logo);

    if (bannerError) newErrors.banner = bannerError;
    if (logoError) newErrors.logo = logoError;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    try {
      setLoading(true);

      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (value !== null && value !== "") {
          data.append(key, value);
        }
      });

      const event = await apiRequest("/events/events/", {
        method: "POST",
        body: data,
      });

      navigate(`/dashboard/events/${event.id}/builder`);
    } catch (err) {
      setError(err.message || "Unable to create event.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Create Event</h1>
          <p>Enter the basic information about your event.</p>
        </div>
        <Link to="/dashboard/events">Back to Events</Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <form onSubmit={handleSubmit} noValidate className="form-container">
        <label>Event Name *</label>
        <input name="name" value={form.name} onChange={handleChange} maxLength={200} />
        {errors.name && <p className="error-message">{errors.name}</p>}

        <label>Description *</label>
        <textarea name="description" value={form.description} onChange={handleChange} rows="5" />
        {errors.description && <p className="error-message">{errors.description}</p>}

        <label>Category</label>
        <input name="category" value={form.category} onChange={handleChange} maxLength={100} />

        <label>Event Date *</label>
        <input type="date" name="date" value={form.date} onChange={handleChange} />
        {errors.date && <p className="error-message">{errors.date}</p>}

        <label>Start Time *</label>
        <input type="time" name="start_time" value={form.start_time} onChange={handleChange} />
        {errors.start_time && <p className="error-message">{errors.start_time}</p>}

        <label>End Time *</label>
        <input type="time" name="end_time" value={form.end_time} onChange={handleChange} />
        {errors.end_time && <p className="error-message">{errors.end_time}</p>}

        <label>
          <input
            type="checkbox"
            name="is_online"
            checked={form.is_online}
            onChange={handleChange}
          />
          Online Event
        </label>

        {!form.is_online && (
          <>
            <label>Venue *</label>
            <input name="venue" value={form.venue} onChange={handleChange} maxLength={255} />
            {errors.venue && <p className="error-message">{errors.venue}</p>}
          </>
        )}

        <label>Contact Email</label>
        <input
          type="email"
          name="contact_email"
          value={form.contact_email}
          onChange={handleChange}
        />
        {errors.contact_email && <p className="error-message">{errors.contact_email}</p>}

        <label>Maximum Registrations</label>
        <input
          type="number"
          name="max_registrations"
          min="1"
          value={form.max_registrations}
          onChange={handleChange}
          placeholder="Leave empty for unlimited"
        />
        {errors.max_registrations && <p className="error-message">{errors.max_registrations}</p>}

        <label>Event Banner</label>
        <input
          type="file"
          name="banner"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
        />
        {errors.banner && <p className="error-message">{errors.banner}</p>}

        <label>Event Logo</label>
        <input
          type="file"
          name="logo"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
        />
        {errors.logo && <p className="error-message">{errors.logo}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Creating Event..." : "Create Event"}
        </button>
      </form>
    </div>
  );
}

export default CreateEvent;
