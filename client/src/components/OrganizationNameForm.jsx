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

export default OrganizationNameForm;
