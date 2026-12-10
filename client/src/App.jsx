import { useState } from "react";

function OrganizationNameForm() {
  const [name, setName] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    alert("Organization: " + name);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Organization name</label>
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <button type="submit">Save</button>
    </form>
  );
}

const sampleEvents = ["Tech Meetup", "Career Fair", "Workshop"];

function EventList() {
  return (
    <ul>
      {sampleEvents.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function App() {
  return (
    <main>
      <h1>Event Platform</h1>
      <p>Manage your events in one place.</p>
      <OrganizationNameForm />
      <EventList />
    </main>
  );
}

export default App;
