import { useState } from "react";
import { apiRequest } from "../api/http";

function RegisterEvent() {
  const [slug, setSlug] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    setMessage("");
    try {
      const data = await apiRequest(`/public/events/${slug}/register/`, {
        method: "POST",
        body: JSON.stringify({ full_name: fullName, email }),
      });
      setMessage(`Registered! Confirmation ID: ${data.registration_id || "Success"}`);
      setFullName("");
      setEmail("");
    } catch (err) {
      setMessage("Error: " + err.message);
    }
  }

  return (
    <div>
      <h2>Register for an Event</h2>
      <form onSubmit={handleRegister}>
        <input
          placeholder="Event Slug (e.g. tech-meetup)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
        />
        <input
          placeholder="Your Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Your Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button type="submit">Register</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default RegisterEvent;
