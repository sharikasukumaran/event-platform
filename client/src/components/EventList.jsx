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

export default EventList;