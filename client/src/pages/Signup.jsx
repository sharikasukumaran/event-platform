
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/http";
import { validateSignup } from "../utils/validators";

function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    organization_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validation = validateSignup(form);
    setErrors(validation.errors);

    if (!validation.isValid) return;

    try {
      setLoading(true);

      await apiRequest("/accounts/register/", {
        method: "POST",
        body: JSON.stringify({
          username: form.username.trim(),
          organization_name: form.organization_name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      });

      setSuccess("Organization account created successfully.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Create Organization Account</h1>
        <p>Register to start managing your events.</p>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <label>Organization Name *</label>
        <input
          name="organization_name"
          value={form.organization_name}
          onChange={handleChange}
          maxLength={200}
          placeholder="Enter organization name"
        />
        {errors.organization_name && <p className="error-message">{errors.organization_name}</p>}

        <label>Username *</label>
        <input
          name="username"
          value={form.username}
          onChange={handleChange}
          maxLength={150}
          placeholder="Choose a username"
        />
        {errors.username && <p className="error-message">{errors.username}</p>}

        <label>Email *</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter email address"
        />
        {errors.email && <p className="error-message">{errors.email}</p>}

        <label>Phone</label>
        <input
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Enter phone number"
        />
        {errors.phone && <p className="error-message">{errors.phone}</p>}

        <label>Password *</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Minimum 8 characters"
        />
        {errors.password && <p className="error-message">{errors.password}</p>}

        <label>Confirm Password *</label>
        <input
          type="password"
          name="confirm_password"
          value={form.confirm_password}
          onChange={handleChange}
          placeholder="Enter password again"
        />
        {errors.confirm_password && <p className="error-message">{errors.confirm_password}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Sign Up"}
        </button>

        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;
